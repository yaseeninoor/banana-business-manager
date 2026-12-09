export type Product = { id:string; name:string; category:string; unit:string; cost:number; price:number; stock:number; reorder:number }
export type Customer = { id:string; name:string; phone:string; address:string; balance:number }
export type Sale = { id:string; date:string; customerId:string; customerName:string; total:number; paid:number; profit:number; items:{productId:string;name:string;qty:number;price:number;cost:number}[] }
export type Purchase = { id:string; date:string; supplier:string; productId:string; productName:string; qty:number; unitCost:number; total:number }
export type Expense = { id:string; date:string; category:string; note:string; amount:number }
export type Store = { products:Product[]; customers:Customer[]; sales:Sale[]; purchases:Purchase[]; expenses:Expense[] }
