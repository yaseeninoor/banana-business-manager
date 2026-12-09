-- JYK SHOP setup: Tamil product catalogue and customer-linked invoices
ALTER TABLE sales ADD COLUMN customer_id TEXT;
CREATE INDEX IF NOT EXISTS idx_sales_customer_date ON sales(customer_id, created_at);
CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at);
DELETE FROM products WHERE id IN ('seed-banana','seed-apple','seed-orange','seed-mango','seed-grapes');
INSERT OR IGNORE INTO products(id,name,category,unit,purchase_cost,retail_price,wholesale_price,stock_qty,reorder_level) VALUES
('jyk-vaalai-palam','வாழைப்பழம்','வாழைப் பொருட்கள்','கிலோ',0,0,0,0,0),
('jyk-poovan','பூவன்','வாழைப் பொருட்கள்','கிலோ',0,0,0,0,0),
('jyk-sevvazhai','செவ்வாழை','வாழைப் பொருட்கள்','கிலோ',0,0,0,0,0),
('jyk-pacha-ladam','பச்சை லடம்','வாழைப் பொருட்கள்','கிலோ',0,0,0,0,0),
('jyk-pacha-palam','பச்சை பழம்','வாழைப் பொருட்கள்','கிலோ',0,0,0,0,0),
('jyk-karpooravalli','கற்பூரவள்ளி','வாழைப் பொருட்கள்','கிலோ',0,0,0,0,0),
('jyk-rasthali','ரஸ்தாளி','வாழைப் பொருட்கள்','கிலோ',0,0,0,0,0),
('jyk-vaalaikai','வாழைக்காய்','வாழைப் பொருட்கள்','கிலோ',0,0,0,0,0),
('jyk-vaalai-ilai','வாழை இலை','வாழைப் பொருட்கள்','எண்ணிக்கை',0,0,0,0,0),
('jyk-thandu','வாழைத்தண்டு','வாழைப் பொருட்கள்','எண்ணிக்கை',0,0,0,0,0),
('jyk-vaalaipoo','வாழைப்பூ','வாழைப் பொருட்கள்','எண்ணிக்கை',0,0,0,0,0);
