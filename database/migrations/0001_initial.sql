CREATE TABLE IF NOT EXISTS products (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL DEFAULT 'Fruit', unit TEXT NOT NULL DEFAULT 'kg',
 purchase_cost REAL NOT NULL DEFAULT 0, retail_price REAL NOT NULL DEFAULT 0, wholesale_price REAL NOT NULL DEFAULT 0,
 stock_qty REAL NOT NULL DEFAULT 0, reorder_level REAL NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS customers (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT, address TEXT, customer_type TEXT NOT NULL DEFAULT 'retail',
 credit_limit REAL NOT NULL DEFAULT 0, balance REAL NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS sales (
 id TEXT PRIMARY KEY, invoice_no TEXT NOT NULL UNIQUE, customer_name TEXT NOT NULL, total_amount REAL NOT NULL,
 paid_amount REAL NOT NULL DEFAULT 0, balance_amount REAL NOT NULL DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sale_items (
 id TEXT PRIMARY KEY, sale_id TEXT NOT NULL REFERENCES sales(id), product_id TEXT NOT NULL REFERENCES products(id),
 quantity REAL NOT NULL, unit_price REAL NOT NULL, line_total REAL NOT NULL
);
INSERT OR IGNORE INTO products(id,name,category,unit,purchase_cost,retail_price,wholesale_price,stock_qty,reorder_level) VALUES
 ('seed-banana','Banana','Fruit','kg',35,50,45,0,10),
 ('seed-apple','Apple','Fruit','kg',120,160,150,0,5),
 ('seed-orange','Orange','Fruit','kg',55,80,72,0,5),
 ('seed-mango','Mango','Fruit','kg',70,100,90,0,5),
 ('seed-grapes','Grapes','Fruit','kg',80,120,110,0,5);
