CREATE TABLE IF NOT EXISTS purchases (
 id TEXT PRIMARY KEY,
 purchase_no TEXT NOT NULL UNIQUE,
 supplier_name TEXT NOT NULL DEFAULT '',
 total_amount REAL NOT NULL DEFAULT 0,
 paid_amount REAL NOT NULL DEFAULT 0,
 balance_amount REAL NOT NULL DEFAULT 0,
 created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS purchase_items (
 id TEXT PRIMARY KEY,
 purchase_id TEXT NOT NULL REFERENCES purchases(id),
 product_id TEXT NOT NULL REFERENCES products(id),
 quantity REAL NOT NULL,
 unit_cost REAL NOT NULL,
 line_total REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_purchases_created_at ON purchases(created_at);
CREATE INDEX IF NOT EXISTS idx_purchase_items_purchase_id ON purchase_items(purchase_id);
