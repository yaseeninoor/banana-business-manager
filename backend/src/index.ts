export interface Env { DB: D1Database; APP_ORIGIN?: string }
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const clean=(v:unknown)=>String(v??"").trim();
const n=(v:unknown)=>Number.isFinite(Number(v))?Number(v):0;
const uid=()=>crypto.randomUUID();
export default { async fetch(request:Request,env:Env):Promise<Response>{
 const url=new URL(request.url),origin=request.headers.get("Origin"),allowed=env.APP_ORIGIN||"*";
 const cors={"Access-Control-Allow-Origin":allowed,"Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type,Authorization","Vary":"Origin"};
 if(request.method==="OPTIONS")return new Response(null,{headers:cors});
 const send=(data:unknown,status=200)=>{const r=reply(data,status),h=new Headers(r.headers);Object.entries(cors).forEach(([k,v])=>h.set(k,v));return new Response(r.body,{status:r.status,headers:h})};
 if(origin&&allowed!=="*"&&origin!==allowed)return send({error:"Origin not allowed"},403);
 try{
  const path=url.pathname;
  if(path==="/api/health")return send({ok:true,service:"jyk-shop-api",currency:"INR"});
  if(path==="/api/products"&&request.method==="GET")return send((await env.DB.prepare("SELECT * FROM products ORDER BY name").all()).results);
  if(path==="/api/products"&&request.method==="POST"){const b:any=await request.json();if(!clean(b.name))return send({error:"பொருள் பெயர் அவசியம்"},400);const id=uid();await env.DB.prepare("INSERT INTO products(id,name,category,unit,purchase_cost,retail_price,wholesale_price,stock_qty,reorder_level) VALUES(?,?,?,?,?,?,?,?,?)").bind(id,clean(b.name),clean(b.category)||"வாழைப் பொருட்கள்",clean(b.unit)||"கிலோ",n(b.purchase_cost),n(b.retail_price),n(b.wholesale_price),n(b.stock_qty),n(b.reorder_level)).run();return send({id,ok:true},201);}
  if(path==="/api/customers"&&request.method==="GET")return send((await env.DB.prepare("SELECT * FROM customers ORDER BY name").all()).results);
  if(path==="/api/customers"&&request.method==="POST"){const b:any=await request.json();if(!clean(b.name))return send({error:"வாடிக்கையாளர் பெயர் அவசியம்"},400);const id=uid();await env.DB.prepare("INSERT INTO customers(id,name,phone,address,customer_type,credit_limit,balance) VALUES(?,?,?,?,?,?,?)").bind(id,clean(b.name),clean(b.phone),clean(b.address),"retail",n(b.credit_limit),0).run();return send({id,ok:true},201);}
  if(path==="/api/sales"&&request.method==="GET")return send((await env.DB.prepare("SELECT s.*,c.phone AS customer_phone FROM sales s LEFT JOIN customers c ON c.id=s.customer_id ORDER BY s.created_at DESC LIMIT 500").all()).results);
  if(path==="/api/sales"&&request.method==="POST"){
   const b:any=await request.json(),items=Array.isArray(b.items)?b.items:[];
   if(!items.length)return send({error:"குறைந்தது ஒரு பொருளாவது தேர்வு செய்யவும்"},400);
   const customerId=clean(b.customer_id),customer=customerId?await env.DB.prepare("SELECT * FROM customers WHERE id=?").bind(customerId).first<any>():null;
   if(customerId&&!customer)return send({error:"வாடிக்கையாளர் கிடைக்கவில்லை"},404);
   const saleId=uid(),invoice="JYK-"+new Date().toISOString().slice(0,10).replace(/-/g,"")+"-"+Date.now().toString().slice(-6),ts=new Date().toISOString();
   let total=0;const prepared:any[]=[];
   for(const item of items){const p:any=await env.DB.prepare("SELECT * FROM products WHERE id=?").bind(clean(item.product_id)).first();const q=n(item.quantity),price=n(item.unit_price);if(!p||q<=0||price<0)return send({error:"பொருள் / அளவு / விலையைச் சரிபார்க்கவும்"},400);const line=q*price;total+=line;prepared.push({p,q,price,line});}
   const paid=Math.min(total,Math.max(0,n(b.paid_amount))),balance=total-paid;
   const statements:D1PreparedStatement[]=[env.DB.prepare("INSERT INTO sales(id,invoice_no,customer_name,total_amount,paid_amount,balance_amount,created_at,customer_id) VALUES(?,?,?,?,?,?,?,?)").bind(saleId,invoice,customer?.name||clean(b.customer_name)||"நேரடி வாடிக்கையாளர்",total,paid,balance,ts,customerId||null)];
   for(const x of prepared)statements.push(env.DB.prepare("INSERT INTO sale_items(id,sale_id,product_id,quantity,unit_price,line_total) VALUES(?,?,?,?,?,?)").bind(uid(),saleId,x.p.id,x.q,x.price,x.line));
   if(customerId&&balance>0)statements.push(env.DB.prepare("UPDATE customers SET balance=balance+? WHERE id=?").bind(balance,customerId));
   await env.DB.batch(statements);
   return send({id:saleId,invoice_no:invoice,customer_name:customer?.name||clean(b.customer_name)||"நேரடி வாடிக்கையாளர்",customer_phone:customer?.phone||"",created_at:ts,total_amount:total,paid_amount:paid,balance_amount:balance,items:prepared.map(x=>({name:x.p.name,unit:x.p.unit,quantity:x.q,unit_price:x.price,line_total:x.line}))},201);
  }
  if(path==="/api/sales/detail"&&request.method==="GET"){const id=clean(url.searchParams.get("id"));const sale=await env.DB.prepare("SELECT * FROM sales WHERE id=?").bind(id).first();if(!sale)return send({error:"Invoice கிடைக்கவில்லை"},404);const items=(await env.DB.prepare("SELECT si.*,p.name,p.unit FROM sale_items si JOIN products p ON p.id=si.product_id WHERE si.sale_id=?").bind(id).all()).results;return send({sale,items});}
  if(path==="/api/purchases"&&request.method==="GET")return send((await env.DB.prepare("SELECT * FROM purchases ORDER BY created_at DESC LIMIT 500").all()).results);
  if(path==="/api/purchases"&&request.method==="POST"){const b:any=await request.json(),items=Array.isArray(b.items)?b.items:[];if(!items.length)return send({error:"கொள்முதல் பொருள் அவசியம்"},400);const id=uid(),no="PUR-"+Date.now(),ts=new Date().toISOString();let total=0;const stmts:D1PreparedStatement[]=[];for(const x of items){const p:any=await env.DB.prepare("SELECT * FROM products WHERE id=?").bind(clean(x.product_id)).first();const q=n(x.quantity),cost=n(x.unit_cost);if(!p||q<=0||cost<0)return send({error:"தவறான கொள்முதல் விவரம்"},400);total+=q*cost;stmts.push(env.DB.prepare("UPDATE products SET stock_qty=stock_qty+?,purchase_cost=? WHERE id=?").bind(q,cost,p.id));stmts.push(env.DB.prepare("INSERT INTO purchase_items(id,purchase_id,product_id,quantity,unit_cost,line_total) VALUES(?,?,?,?,?,?)").bind(uid(),id,p.id,q,cost,q*cost));}const paid=Math.min(total,Math.max(0,n(b.paid_amount)));stmts.unshift(env.DB.prepare("INSERT INTO purchases(id,purchase_no,supplier_name,total_amount,paid_amount,balance_amount,created_at) VALUES(?,?,?,?,?,?,?)").bind(id,no,clean(b.supplier_name),total,paid,total-paid,ts));await env.DB.batch(stmts);return send({id,purchase_no:no,total_amount:total},201);}
  if(path==="/api/reports/monthly"&&request.method==="GET"){const month=clean(url.searchParams.get("month"))||new Date().toISOString().slice(0,7),cid=clean(url.searchParams.get("customer_id"));const where=cid?" AND s.customer_id=?":"";const args:any[]=[month+"-01",month+"-01",...(cid?[cid]:[])];const summary=await env.DB.prepare("SELECT COUNT(*) invoice_count,COALESCE(SUM(s.total_amount),0) total_amount,COALESCE(SUM(s.paid_amount),0) paid_amount,COALESCE(SUM(s.balance_amount),0) balance_amount FROM sales s WHERE strftime('%Y-%m',s.created_at)=strftime('%Y-%m',?)"+where).bind(...(cid?[month+"-01",cid]:[month+"-01"])).first();const rows=await env.DB.prepare("SELECT s.id,s.invoice_no,s.customer_name,s.total_amount,s.paid_amount,s.balance_amount,s.created_at,si.quantity,si.unit_price,si.line_total,p.name AS product_name,p.unit FROM sales s JOIN sale_items si ON si.sale_id=s.id JOIN products p ON p.id=si.product_id WHERE strftime('%Y-%m',s.created_at)=strftime('%Y-%m',?)"+(cid?" AND s.customer_id=?":"")+" ORDER BY s.created_at DESC").bind(...(cid?[month+"-01",cid]:[month+"-01"])).all();return send({month,summary,items:rows.results});}
  if(path==="/api/dashboard"){const [sales,products,customers]=await Promise.all([env.DB.prepare("SELECT COALESCE(SUM(total_amount),0) total,COALESCE(SUM(balance_amount),0) dues FROM sales WHERE date(created_at)=date('now','localtime')").first(),env.DB.prepare("SELECT COUNT(*) count,COALESCE(SUM(stock_qty*purchase_cost),0) stock_value FROM products").first(),env.DB.prepare("SELECT COUNT(*) count FROM customers").first()]);return send({sales,products,customers});}
  return send({error:"Not found"},404);
 }catch(e){return send({error:"Server error",detail:e instanceof Error?e.message:"Unknown error"},500)}
}};
