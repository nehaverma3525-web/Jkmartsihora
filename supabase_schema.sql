/*
  JK Mart — Supabase schema (single-tenant grocery store, no auth)

  Tables:
  - categories: id, name, image_url, sort_order, created_at
  - products: id, category_id (FK -> categories, ON DELETE SET NULL), name, brand,
    description, image_url, expiry_date, stock_qty, is_active,
    variants JSONB: [{ weight, mrp, price, stock }], created_at
  - store_settings: singleton row (id = 1): store_name, tagline, logo_url, announcement,
    banners JSONB [{ title, subtitle, image_url, badge }], phone, whatsapp, address,
    city, pin, open_hours, upi_id, upi_qr_url, delivery_charge,
    free_delivery_threshold, gst_percent, admin_password
  - coupons: id, code (unique), type ('percent' | 'flat'), value, min_order, active, created_at
  - orders: id, order_code, customer_name, phone, address, landmark, items JSONB
    [{ product_id, name, brand, weight, price, mrp, qty }],
    total_mrp, discount, subtotal, coupon_code, coupon_discount, delivery_charge,
    gst_amount, gst_percent, total_amount, payment_mode ('COD' | 'UPI' | 'WhatsApp'),
    upi_txn_id, status ('Pending Verification' | 'Confirmed' | 'Out for Delivery' | 'Delivered' | 'Cancelled'), created_at

  Storage:
  - Public bucket `store-images` with read/write policies for anon + authenticated.
    Uploaded product, category, logo and banner photos live here.

  Security:
  - RLS enabled on all tables. Single-tenant app: customers browse and order
    without accounts, so policies allow anon + authenticated with USING (true).
  - Grants: SELECT, INSERT, UPDATE, DELETE on all 5 tables to anon, authenticated.

  Run this in the Supabase SQL editor (or via `supabase db push`) if setting up
  a fresh project outside the Bolt environment.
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
  tagline text NOT NULL DEFAULT '',
  logo_url text NOT NULL DEFAULT '',
  announcement text NOT NULL DEFAULT '',
  banners jsonb NOT NULL DEFAULT '[]'::jsonb,
  phone text NOT NULL DEFAULT '',
  whatsapp text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  pin text NOT NULL DEFAULT '',
  open_hours text NOT NULL DEFAULT '',
  upi_id text NOT NULL DEFAULT '',
  upi_qr_url text NOT NULL DEFAULT '',
  delivery_charge numeric NOT NULL DEFAULT 30,
  free_delivery_threshold numeric NOT NULL DEFAULT 499,
  gst_percent numeric NOT NULL DEFAULT 0,
  admin_password text NOT NULL DEFAULT 'admin123',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  type text NOT NULL DEFAULT 'percent' CHECK (type IN ('percent', 'flat')),
  value numeric NOT NULL DEFAULT 0,
  min_order numeric NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code text NOT NULL,
  customer_name text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  landmark text NOT NULL DEFAULT '',
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_mrp numeric NOT NULL DEFAULT 0,
  discount numeric NOT NULL DEFAULT 0,
  subtotal numeric NOT NULL DEFAULT 0,
  coupon_code text NOT NULL DEFAULT '',
  coupon_discount numeric NOT NULL DEFAULT 0,
  delivery_charge numeric NOT NULL DEFAULT 0,
  gst_amount numeric NOT NULL DEFAULT 0,
  gst_percent numeric NOT NULL DEFAULT 0,
  total_amount numeric NOT NULL DEFAULT 0,
  payment_mode text NOT NULL DEFAULT 'COD',
  upi_txn_id text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Pending Verification',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON categories TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON products TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON store_settings TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON coupons TO anon, authenticated;

DROP POLICY IF EXISTS "categories_select" ON categories;
CREATE POLICY "categories_select" ON categories FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "categories_insert" ON categories;
CREATE POLICY "categories_insert" ON categories FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "categories_update" ON categories;
CREATE POLICY "categories_update" ON categories FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "categories_delete" ON categories;
CREATE POLICY "categories_delete" ON categories FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "products_select" ON products;
CREATE POLICY "products_select" ON products FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "products_insert" ON products;
CREATE POLICY "products_insert" ON products FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "products_update" ON products;
CREATE POLICY "products_update" ON products FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "products_delete" ON products;
CREATE POLICY "products_delete" ON products FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "settings_select" ON store_settings;
CREATE POLICY "settings_select" ON store_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "settings_insert" ON store_settings;
CREATE POLICY "settings_insert" ON store_settings FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "settings_update" ON store_settings;
CREATE POLICY "settings_update" ON store_settings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "orders_select" ON orders;
CREATE POLICY "orders_select" ON orders FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "orders_insert" ON orders;
CREATE POLICY "orders_insert" ON orders FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "orders_update" ON orders;
CREATE POLICY "orders_update" ON orders FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "orders_delete" ON orders;
CREATE POLICY "orders_delete" ON orders FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "coupons_select" ON coupons;
CREATE POLICY "coupons_select" ON coupons FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "coupons_insert" ON coupons;
CREATE POLICY "coupons_insert" ON coupons FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "coupons_update" ON coupons;
CREATE POLICY "coupons_update" ON coupons FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "coupons_delete" ON coupons;
CREATE POLICY "coupons_delete" ON coupons FOR DELETE TO anon, authenticated USING (true);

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

-- Demo seed data (safe to skip if tables already have data)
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

INSERT INTO store_settings (id, store_name, phone, whatsapp, address, delivery_charge, free_delivery_threshold, admin_password)
VALUES (1, 'JK Mart', '+91 98765 43210', '919876543210', 'Shop No. 12, Main Market Road, Indore, MP - 452001', 30, 499, 'admin123')
ON CONFLICT (id) DO NOTHING;

INSERT INTO coupons (code, type, value, min_order, active) VALUES
  ('JK10', 'percent', 10, 299, true),
  ('SAVE50', 'flat', 50, 499, true)
ON CONFLICT (code) DO NOTHING;
