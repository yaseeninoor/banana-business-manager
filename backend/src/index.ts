export interface Env { DB: D1Database; APP_ORIGIN?: string }
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const clean = (v: unknown) => String(v ?? "").trim();
const n = (v: unknown) => Number.isFinite(Number(v)) ? Number(v) : 0;
const uid = () => crypto.randomUUID();
export default {
 async fetch(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const origin = request.headers.get("Origin");
  const allowed = env.APP_ORIGIN || "*";
  const cors = { "Access-Control-Allow-Origin": allowed, "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization", "Vary": "Origin" };
  if (request.method === "OPTIONS") return new Response(null, { headers: cors });
  const send = (data: unknown, status = 200) => { const r = reply(data,status); const h = new Headers(r.headers); Object.entries(cors).forEach(([k,v])=>h.set(k,v)); return new Response(r.body,{status:r.status,headers:h}); };
  if (origin && allowed !== "*" && origin !== allowed) return send({error:"Origin not allowed"},403);
  try {
   const path=url.pathname;
   if(path==="/api/health") return send({ok:true,service:"banana-business-manager-api",currency:"INR"});
   if(path==="/api/products" && request.method==="GET") return send((await env.DB.prepare("SELECT * FROM products ORDER BY name").all()).results);
   if(path==="/api/products" && request.method==="POST"){const b:any=await request.json();if(!clean(b.name))return send({error:"Product name required"},400);const id=uid();await env.DB.prepare("INSERT INTO products(id,name,category,unit,purchase_cost,retail_price,wholesale_price,stock_qty,reorder_level) VALUES(?,?,?,?,?,?,?,?,?)").bind(id,clean(b.name),clean(b.category)||"Fruit",clean(b.unit)||"kg",n(b.purchase_cost),n(b.retail_price),n(b.wholesale_price),n(b.stock_qty),n(b.reorder_level)).run();return send({id,ok:true},201);}
   if(path==="/api/customers" && request.method==="GET") return send((await env.DB.prepare("SELECT * FROM customers ORDER BY name").all()).results);
   if(path==="/api/customers" && request.method==="POST"){const b:any=await request.json();if(!clean(b.name))return send({error:"Customer name required"},400);const id=uid();await env.DB.prepare("INSERT INTO customers(id,name,phone,address,customer_type,credit_limit,balance) VALUES(?,?,?,?,?,?,?)").bind(id,clean(b.name),clean(b.phone),clean(b.address),b.customer_type==="wholesale"?"wholesale":"retail",n(b.credit_limit),n(b.opening_balance)).run();return send({id,ok:true},201);}
   if(path==="/api/sales" && request.method==="GET") return send((await env.DB.prepare("SELECT * FROM sales ORDER BY created_at DESC LIMIT 500").all()).results);
   if(path==="/api/sales" && request.method==="POST"){const b:any=await request.json();const items=Array.isArray(b.items)?b.items:[];if(!items.length)return send({error:"At least one item required"},400);const saleId=uid(),invoice="BBM-"+Date.now(),ts=new Date().toISOString();let total=0;const statements:D1PreparedStatement[]=[];for(const item of items){const p:any=await env.DB.prepare("SELECT * FROM products WHERE id=?").bind(item.product_id).first();const q=n(item.quantity);if(!p||q<=0||n(p.stock_qty)<q)return send({error:"Invalid item or insufficient stock"},400);const price=n(item.unit_price)||n(p.retail_price);total+=q*price;statements.push(env.DB.prepare("UPDATE products SET stock_qty=stock_qty-? WHERE id=?").bind(q,p.id));statements.push(env.DB.prepare("INSERT INTO sale_items(id,sale_id,product_id,quantity,unit_price,line_total) VALUES(?,?,?,?,?,?)").bind(uid(),saleId,p.id,q,price,q*price));}const paid=Math.min(total,Math.max(0,n(b.paid_amount)));statements.unshift(env.DB.prepare("INSERT INTO sales(id,invoice_no,customer_name,total_amount,paid_amount,balance_amount,created_at) VALUES(?,?,?,?,?,?,?)").bind(saleId,invoice,clean(b.customer_name)||"Walk-in",total,paid,total-paid,ts));await env.DB.batch(statements);return send({id:saleId,invoice_no:invoice,total_amount:total,paid_amount:paid,balance_amount:total-paid},201);}
   if(path==="/api/purchases" && request.method==="GET") return send((await env.DB.prepare("SELECT * FROM purchases ORDER BY created_at DESC LIMIT 500").all()).results);
   if(path==="/api/purchases" && request.method==="POST"){
    const b:any=await request.json();const items=Array.isArray(b.items)?b.items:[];
    if(!items.length)return send({error:"At least one purchase item required"},400);
    const purchaseId=uid(),purchaseNo="PUR-"+Date.now(),ts=new Date().toISOString();let total=0;const statements:D1PreparedStatement[]=[];
    for(const item of items){const p:any=await env.DB.prepare("SELECT * FROM products WHERE id=?").bind(clean(item.product_id)).first();const q=n(item.quantity),cost=n(item.unit_cost);if(!p||q<=0||cost<0)return send({error:"Invalid product, quantity or cost"},400);total+=q*cost;statements.push(env.DB.prepare("UPDATE products SET stock_qty=stock_qty+?,purchase_cost=? WHERE id=?").bind(q,cost,p.id));statements.push(env.DB.prepare("INSERT INTO purchase_items(id,purchase_id,product_id,quantity,unit_cost,line_total) VALUES(?,?,?,?,?,?)").bind(uid(),purchaseId,p.id,q,cost,q*cost));}
    const paid=Math.min(total,Math.max(0,n(b.paid_amount)));
    statements.unshift(env.DB.prepare("INSERT INTO purchases(id,purchase_no,supplier_name,total_amount,paid_amount,balance_amount,created_at) VALUES(?,?,?,?,?,?,?)").bind(purchaseId,purchaseNo,clean(b.supplier_name),total,paid,total-paid,ts));
    await env.DB.batch(statements);return send({id:purchaseId,purchase_no:purchaseNo,total_amount:total,paid_amount:paid,balance_amount:total-paid},201);
   }
   if(path==="/api/dashboard") {const [sales,products,customers]=await Promise.all([env.DB.prepare("SELECT COALESCE(SUM(total_amount),0) total,COALESCE(SUM(balance_amount),0) dues FROM sales WHERE date(created_at)=date('now','localtime')").first(),env.DB.prepare("SELECT COUNT(*) count,COALESCE(SUM(stock_qty*purchase_cost),0) stock_value FROM products").first(),env.DB.prepare("SELECT COUNT(*) count FROM customers").first()]);return send({sales,products,customers});}
   return send({error:"Not found"},404);
  } catch(e) { return send({error:"Server error",detail:e instanceof Error?e.message:"Unknown error"},500); }
 }
};
