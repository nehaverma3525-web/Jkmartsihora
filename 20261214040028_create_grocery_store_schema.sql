/*
# Create grocery store schema (single-tenant, no auth)

1. New Tables
- `categories` — product categories (id, name, image_url, sort_order, created_at)
- `products` — grocery products (id, category_id, name, brand, description, image_url, expiry_date, stock_qty, is_active, variants JSONB, created_at)
- `store_settings` — singleton row of editable store config (store_name, logo_url, banners JSONB, phone, whatsapp, address, delivery_charge, free_delivery_threshold, admin_password)
- `orders` — customer orders (id, order_code, customer_name, phone, address, items JSONB, total_mrp, discount, delivery_charge, total_amount, payment_mode, status, created_at)

2. Data Seeding
- Seed 8 realistic Indian grocery categories and 20 products with weight variants (MRP, price, stock, expiry).

3. Security
- Enable RLS on all 4 tables.
- Grant SELECT/INSERT/UPDATE/DELETE to anon + authenticated (single-tenant app, intentionally public: customers browse and place orders without accounts; the admin panel is a hidden route, not a Supabase-auth app).
- 4 separate policies per verb, TO anon, authenticated.
- Create public storage bucket `store-images` with read/write policies for anon + authenticated (photo uploads from admin).
*/

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  image_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  name text NOT NULL,
  brand text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  expiry_date date,
  stock_qty integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  variants jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS store_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  store_name text NOT NULL DEFAULT 'JK Mart',
  logo_url text NOT NULL DEFAULT '',
  banners jsonb NOT NULL DEFAULT '[]'::jsonb,
  phone text NOT NULL DEFAULT '',
  whatsapp text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  delivery_charge numeric NOT NULL DEFAULT 30,
  free_delivery_threshold numeric NOT NULL DEFAULT 499,
  admin_password text NOT NULL DEFAULT 'admin123',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text NOT NULL,
  customer_name text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_mrp numeric NOT NULL DEFAULT 0,
  discount numeric NOT NULL DEFAULT 0,
  delivery_charge numeric NOT NULL DEFAULT 0,
  total_amount numeric NOT NULL DEFAULT 0,
  payment_mode text NOT NULL DEFAULT 'COD',
  status text NOT NULL DEFAULT 'Pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);

-- RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON categories TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON products TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON store_settings TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO anon, authenticated;

-- Categories policies
DROP POLICY IF EXISTS "categories_select" ON categories;
CREATE POLICY "categories_select" ON categories FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "categories_insert" ON categories;
CREATE POLICY "categories_insert" ON categories FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "categories_update" ON categories;
CREATE POLICY "categories_update" ON categories FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "categories_delete" ON categories;
CREATE POLICY "categories_delete" ON categories FOR DELETE TO anon, authenticated USING (true);

-- Products policies
DROP POLICY IF EXISTS "products_select" ON products;
CREATE POLICY "products_select" ON products FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "products_insert" ON products;
CREATE POLICY "products_insert" ON products FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "products_update" ON products;
CREATE POLICY "products_update" ON products FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "products_delete" ON products;
CREATE POLICY "products_delete" ON products FOR DELETE TO anon, authenticated USING (true);

-- Store settings policies
DROP POLICY IF EXISTS "settings_select" ON store_settings;
CREATE POLICY "settings_select" ON store_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "settings_insert" ON store_settings;
CREATE POLICY "settings_insert" ON store_settings FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "settings_update" ON store_settings;
CREATE POLICY "settings_update" ON store_settings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- Orders policies
DROP POLICY IF EXISTS "orders_select" ON orders;
CREATE POLICY "orders_select" ON orders FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "orders_insert" ON orders;
CREATE POLICY "orders_insert" ON orders FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "orders_update" ON orders;
CREATE POLICY "orders_update" ON orders FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- Storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('store-images', 'store-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "store_images_read" ON storage.objects;
CREATE POLICY "store_images_read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'store-images');
DROP POLICY IF EXISTS "store_images_write" ON storage.objects;
CREATE POLICY "store_images_write" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'store-images');
DROP POLICY IF EXISTS "store_images_update" ON storage.objects;
CREATE POLICY "store_images_update" ON storage.objects FOR UPDATE TO anon, authenticated USING (bucket_id = 'store-images');
DROP POLICY IF EXISTS "store_images_delete" ON storage.objects;
CREATE POLICY "store_images_delete" ON storage.objects FOR DELETE TO anon, authenticated USING (bucket_id = 'store-images');

-- Seed categories (explicit stable names; reference by name)
INSERT INTO categories (id, name, image_url, sort_order) VALUES
  ('11111111-1111-1111-1111-111111111101', 'Atta, Rice & Dal', 'https://images.pexels.com/photos/8108052/pexels-photo-8108052.jpeg?auto=compress&cs=tinysrgb&h=400&w=400', 1),
  ('11111111-1111-1111-1111-111111111102', 'Cooking Oil & Ghee', 'https://images.pexels.com/photos/31275834/pexels-photo-31275834.jpeg?auto=compress&cs=tinysrgb&h=400&w=400', 2),
  ('11111111-1111-1111-1111-111111111103', 'Spices & Masala', 'https://images.pexels.com/photos/31280796/pexels-photo-31280796.jpeg?auto=compress&cs=tinysrgb&h=400&w=400', 3),
  ('11111111-1111-1111-1111-111111111104', 'Dairy & Bakery', 'https://images.pexels.com/photos/5946755/pexels-photo-5946755.jpeg?auto=compress&cs=tinysrgb&h=400&w=400', 4),
  ('11111111-1111-1111-1111-111111111105', 'Snacks & Namkeen', 'https://images.pexels.com/photos/9557672/pexels-photo-9557672.jpeg?auto=compress&cs=tinysrgb&h=400&w=400', 5),
  ('11111111-1111-1111-1111-111111111106', 'Beverages', 'https://images.pexels.com/photos/33104714/pexels-photo-33104714.jpeg?auto=compress&cs=tinysrgb&h=400&w=400', 6),
  ('11111111-1111-1111-1111-111111111107', 'Personal Care', 'https://images.pexels.com/photos/7440056/pexels-photo-7440056.jpeg?auto=compress&cs=tinysrgb&h=400&w=400', 7),
  ('11111111-1111-1111-1111-111111111108', 'Home Care & Cleaning', 'https://images.pexels.com/photos/13768941/pexels-photo-13768941.jpeg?auto=compress&cs=tinysrgb&h=400&w=400', 8)
ON CONFLICT (id) DO NOTHING;

-- Seed products with weight variants
INSERT INTO products (id, category_id, name, brand, description, image_url, expiry_date, stock_qty, is_active, variants) VALUES
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101', 'Fortune Chakki Fresh Atta', 'Fortune', 'Whole wheat atta, stone-ground for soft rotis. 100% wheat, no maida.', 'https://images.pexels.com/photos/11292843/pexels-photo-11292843.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-03-15', 50, true, '[{"weight":"5 kg","mrp":320,"price":279,"stock":50},{"weight":"1 kg","mrp":70,"price":59,"stock":80}]'),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111101', 'India Gate Classic Basmati Rice', 'India Gate', 'Aged long-grain basmati with rich aroma. Perfect for biryani and pulao.', 'https://images.pexels.com/photos/8108052/pexels-photo-8108052.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-09-14', 40, true, '[{"weight":"5 kg","mrp":850,"price":689,"stock":40},{"weight":"1 kg","mrp":185,"price":149,"stock":70}]'),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111101', 'Tata Toor Dal Premium', 'Tata Sampann', 'Unpolished toor dal, high protein. Clean and uniformly graded.', 'https://images.pexels.com/photos/7245609/pexels-photo-7245609.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-06-10', 60, true, '[{"weight":"1 kg","mrp":180,"price":152,"stock":60},{"weight":"500 g","mrp":92,"price":78,"stock":90}]'),
  ('22222222-2222-2222-2222-222222222204', '11111111-1111-1111-1111-111111111102', 'Fortune Sunlite Refined Oil', 'Fortune', 'Light, healthy refined sunflower oil, rich in Vitamin E.', 'https://images.pexels.com/photos/31275834/pexels-photo-31275834.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-10-04', 45, true, '[{"weight":"1 L","mrp":165,"price":138,"stock":45},{"weight":"5 L","mrp":790,"price":665,"stock":20}]'),
  ('22222222-2222-2222-2222-222222222205', '11111111-1111-1111-1111-111111111102', 'Dhara Kachi Ghani Mustard Oil', 'Dhara', 'Strong aroma kachi ghani mustard oil, ideal for Indian cooking.', 'https://images.pexels.com/photos/8469437/pexels-photo-8469437.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-10-01', 35, true, '[{"weight":"1 L","mrp":210,"price":178,"stock":35},{"weight":"500 ml","mrp":110,"price":92,"stock":60}]'),
  ('22222222-2222-2222-2222-222222222206', '11111111-1111-1111-1111-111111111103', 'Everest Turmeric Powder', 'Everest', 'Pure haldi powder with high curcumin content and golden colour.', 'https://images.pexels.com/photos/31280796/pexels-photo-31280796.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-10-24', 100, true, '[{"weight":"200 g","mrp":65,"price":52,"stock":100},{"weight":"500 g","mrp":145,"price":118,"stock":65}]'),
  ('22222222-2222-2222-2222-222222222207', '11111111-1111-1111-1111-111111111103', 'MDH Garam Masala', 'MDH', 'Signature blend of 12 aromatic spices for rich flavour.', 'https://images.pexels.com/photos/32144900/pexels-photo-32144900.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-10-27', 80, true, '[{"weight":"100 g","mrp":92,"price":78,"stock":80},{"weight":"250 g","mrp":215,"price":182,"stock":45}]'),
  ('22222222-2222-2222-2222-222222222208', '11111111-1111-1111-1111-111111111104', 'Amul Taaza Toned Milk', 'Amul', 'Fresh toned milk, pasteurised. Daily household staple.', 'https://images.pexels.com/photos/5946755/pexels-photo-5946755.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2026-12-20', 120, true, '[{"weight":"1 L","mrp":54,"price":54,"stock":120},{"weight":"500 ml","mrp":27,"price":27,"stock":150}]'),
  ('22222222-2222-2222-2222-222222222209', '11111111-1111-1111-1111-111111111104', 'Amul Butter Pasteurised', 'Amul', 'Creamy salted butter made from fresh cream.', 'https://images.pexels.com/photos/1383908/pexels-photo-1383908.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-02-11', 55, true, '[{"weight":"500 g","mrp":285,"price":275,"stock":55},{"weight":"100 g","mrp":58,"price":56,"stock":110}]'),
  ('22222222-2222-2222-2222-222222222210', '11111111-1111-1111-1111-111111111104', 'Britannia Brown Bread', 'Britannia', 'Soft whole wheat brown bread, baked fresh daily.', 'https://images.pexels.com/photos/28354523/pexels-photo-28354523.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2026-12-17', 30, true, '[{"weight":"400 g","mrp":50,"price":45,"stock":30}]'),
  ('22222222-2222-2222-2222-222222222211', '11111111-1111-1111-1111-111111111104', 'Farm Fresh Brown Eggs', 'Suguna', 'Protein-rich farm brown eggs, tray of 12.', 'https://images.pexels.com/photos/10111498/pexels-photo-10111498.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2026-12-25', 40, true, '[{"weight":"12 pcs","mrp":132,"price":108,"stock":40},{"weight":"6 pcs","mrp":66,"price":56,"stock":70}]'),
  ('22222222-2222-2222-2222-222222222212', '11111111-1111-1111-1111-111111111105', 'Haldiram Aloo Bhujia', 'Haldiram''s', 'Crispy potato bhujia with Indian spices. Irresistible tea-time snack.', 'https://images.pexels.com/photos/9557672/pexels-photo-9557672.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-01-17', 90, true, '[{"weight":"400 g","mrp":90,"price":72,"stock":90},{"weight":"200 g","mrp":50,"price":41,"stock":120}]'),
  ('22222222-2222-2222-2222-222222222213', '11111111-1111-1111-1111-111111111105', 'Parle-G Original Biscuits', 'Parle', 'The legendary glucose biscuit. Energy in every bite.', 'https://images.pexels.com/photos/15290322/pexels-photo-15290322.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-02-09', 150, true, '[{"weight":"800 g Family Pack","mrp":120,"price":95,"stock":150},{"weight":"250 g","mrp":30,"price":28,"stock":200}]'),
  ('22222222-2222-2222-2222-222222222214', '11111111-1111-1111-1111-111111111105', 'Lays Classic Salted Chips', 'Lays', 'Crispy potato chips with classic salted flavour.', 'https://images.pexels.com/photos/36673642/pexels-photo-36673642.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-01-19', 110, true, '[{"weight":"52 g","mrp":20,"price":18,"stock":110},{"weight":"90 g","mrp":35,"price":30,"stock":85}]'),
  ('22222222-2222-2222-2222-222222222215', '11111111-1111-1111-1111-111111111105', 'Butter Cookies Value Pack', 'Unibic', 'Rich butter cookies baked with real butter.', 'https://images.pexels.com/photos/33756112/pexels-photo-33756112.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-03-11', 45, true, '[{"weight":"450 g","mrp":180,"price":145,"stock":45}]'),
  ('22222222-2222-2222-2222-222222222216', '11111111-1111-1111-1111-111111111106', 'Tata Premium Assam Tea', 'Tata Tea', 'Strong Assam CTC tea leaves for a refreshing cup.', 'https://images.pexels.com/photos/33104714/pexels-photo-33104714.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-09-07', 75, true, '[{"weight":"500 g","mrp":280,"price":225,"stock":75},{"weight":"250 g","mrp":145,"price":118,"stock":95}]'),
  ('22222222-2222-2222-2222-222222222217', '11111111-1111-1111-1111-111111111106', 'Nescafe Classic Instant Coffee', 'Nescafe', '100% pure instant coffee, medium roast and freeze-dried.', 'https://images.pexels.com/photos/4705119/pexels-photo-4705119.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-10-11', 50, true, '[{"weight":"200 g","mrp":310,"price":255,"stock":50},{"weight":"50 g","mrp":95,"price":82,"stock":100}]'),
  ('22222222-2222-2222-2222-222222222218', '11111111-1111-1111-1111-111111111107', 'Dove Cream Beauty Bathing Bar', 'Dove', 'Moisturising bathing bar with 1/4 moisturising cream.', 'https://images.pexels.com/photos/6690863/pexels-photo-6690863.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2028-07-31', 85, true, '[{"weight":"4 x 100 g","mrp":220,"price":165,"stock":85},{"weight":"100 g","mrp":60,"price":48,"stock":140}]'),
  ('22222222-2222-2222-2222-222222222219', '11111111-1111-1111-1111-111111111107', 'Head & Shoulders Anti-Dandruff Shampoo', 'Head & Shoulders', 'Clinically proven dandruff protection with cool menthol.', 'https://images.pexels.com/photos/7440056/pexels-photo-7440056.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2028-08-11', 60, true, '[{"weight":"650 ml","mrp":349,"price":279,"stock":60},{"weight":"340 ml","mrp":225,"price":182,"stock":80}]'),
  ('22222222-2222-2222-2222-222222222220', '11111111-1111-1111-1111-111111111107', 'Colgate Strong Teeth Toothpaste', 'Colgate', 'Calcium boost for strong teeth. India''s No.1 toothpaste.', 'https://images.pexels.com/photos/216729/pexels-photo-216729.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2028-10-09', 95, true, '[{"weight":"150 g","mrp":110,"price":89,"stock":95},{"weight":"300 g","mrp":205,"price":168,"stock":60}]'),
  ('22222222-2222-2222-2222-222222222221', '11111111-1111-1111-1111-111111111108', 'Surf Excel Easy Wash Detergent', 'Surf Excel', 'Powerful stain removal in buckets of water.', 'https://images.pexels.com/photos/13768941/pexels-photo-13768941.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2029-08-31', 55, true, '[{"weight":"2 kg","mrp":320,"price":265,"stock":55},{"weight":"1 kg","mrp":165,"price":139,"stock":80}]'),
  ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111108', 'Vim Dishwash Liquid Gel Lemon', 'Vim', 'Cuts through grease with real lemon power.', 'https://images.pexels.com/photos/4440564/pexels-photo-4440564.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2028-10-01', 70, true, '[{"weight":"750 ml","mrp":199,"price":155,"stock":70},{"weight":"1.8 L","mrp":420,"price":339,"stock":40}]'),
  ('22222222-2222-2222-2222-222222222223', '11111111-1111-1111-1111-111111111108', 'Lizol Floor Cleaner Citrus', 'Lizol', 'Kills 99.9% germs with a fresh citrus fragrance.', 'https://images.pexels.com/photos/28576621/pexels-photo-28576621.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2028-08-17', 0, true, '[{"weight":"1 L","mrp":245,"price":189,"stock":0}]'),
  ('22222222-2222-2222-2222-222222222224', '11111111-1111-1111-1111-111111111106', 'Real Fruit Power Mixed Juice', 'Real', 'Blend of 6 fruits, no added preservatives.', 'https://images.pexels.com/photos/26791665/pexels-photo-26791665.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-05-24', 65, true, '[{"weight":"1 L","mrp":120,"price":99,"stock":65},{"weight":"500 ml","mrp":62,"price":52,"stock":90}]')
ON CONFLICT (id) DO NOTHING;

-- Seed settings singleton
INSERT INTO store_settings (id, store_name, logo_url, banners, phone, whatsapp, address, delivery_charge, free_delivery_threshold, admin_password)
VALUES (1, 'JK Mart', '', '[]'::jsonb, '+91 98765 43210', '919876543210', 'Shop No. 12, Main Market Road, Indore, MP - 452001', 30, 499, 'admin123')
ON CONFLICT (id) DO NOTHING;