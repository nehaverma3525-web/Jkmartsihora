/*
# JK Mart Sehore expansion: coupons, UPI/GST settings, verification flow, more products

1. New Tables
- `coupons` — promo codes (id, code unique, type 'percent'|'flat', value, min_order, active, created_at)

2. Modified Tables
- `store_settings`: added columns — tagline, announcement, upi_id, upi_qr_url, gst_percent,
  open_hours, city, pin. All text/numeric with safe defaults, no data loss.
- `orders`: added columns — landmark, upi_txn_id, coupon_code, coupon_discount, subtotal, gst_amount.
  `status` gains a new allowed value 'Pending Verification' (text column, no constraint change).

3. Data Seeding
- Seed 2 active coupons: JK10 (10% off above ₹299), SAVE50 (₹50 flat off above ₹499).
- Seed 8 additional realistic products (Aashirvaad Atta, Tata Tea Gold, Maggi, Dettol,
  Amul Ghee, Real Juice, Tide, Dettol Soap) across existing categories.

4. Security
- Enable RLS on `coupons` (idempotent DO block).
- Grant SELECT, INSERT, UPDATE, DELETE on coupons to anon, authenticated.
- 4 separate policies on coupons, TO anon, authenticated (single-tenant public app).
- Extend existing grants: new store_settings/orders columns are covered by table-level grants already.
*/

CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  type text NOT NULL DEFAULT 'percent' CHECK (type IN ('percent', 'flat')),
  value numeric NOT NULL DEFAULT 0,
  min_order numeric NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON coupons TO anon, authenticated;

DROP POLICY IF EXISTS "coupons_select" ON coupons;
CREATE POLICY "coupons_select" ON coupons FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "coupons_insert" ON coupons;
CREATE POLICY "coupons_insert" ON coupons FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "coupons_update" ON coupons;
CREATE POLICY "coupons_update" ON coupons FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "coupons_delete" ON coupons;
CREATE POLICY "coupons_delete" ON coupons FOR DELETE TO anon, authenticated USING (true);

-- Additive settings columns (idempotent)
ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS tagline text NOT NULL DEFAULT 'Your Everyday Grocery & Daily Needs Store in Sehore';
ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS announcement text NOT NULL DEFAULT 'Free Home Delivery in Sehore on orders above ₹499!';
ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS upi_id text NOT NULL DEFAULT 'jkmartsehore@upi';
ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS upi_qr_url text NOT NULL DEFAULT '';
ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS gst_percent numeric NOT NULL DEFAULT 0;
ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS open_hours text NOT NULL DEFAULT 'Open Daily: 8:00 AM - 10:30 PM';
ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS city text NOT NULL DEFAULT 'Sehore';
ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS pin text NOT NULL DEFAULT '466001';

-- Additive order columns (idempotent)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS landmark text NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS upi_txn_id text NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_code text NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_discount numeric NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal numeric NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS gst_amount numeric NOT NULL DEFAULT 0;

UPDATE store_settings SET
  tagline = 'Your Everyday Grocery & Daily Needs Store in Sehore',
  announcement = 'Free Home Delivery in Sehore on orders above ₹499!',
  upi_id = 'jkmartsehore@upi',
  open_hours = 'Open Daily: 8:00 AM - 10:30 PM',
  city = 'Sehore',
  pin = '466001',
  whatsapp = '919977387746',
  phone = '+91 99773 87746',
  address = 'Main Market Road, Sehore, MP - 466001'
WHERE id = 1;

-- Seed coupons
INSERT INTO coupons (code, type, value, min_order, active) VALUES
  ('JK10', 'percent', 10, 299, true),
  ('SAVE50', 'flat', 50, 499, true)
ON CONFLICT (code) DO NOTHING;

-- Seed 8 more products (ids fixed for idempotency)
INSERT INTO products (id, category_id, name, brand, description, image_url, expiry_date, stock_qty, is_active, variants) VALUES
  ('22222222-2222-2222-2222-222222222225', '11111111-1111-1111-1111-111111111101', 'Aashirvaad Select Atta', 'Aashirvaad', '100% sharbati wheat atta, select ingredients for extra soft rotis.', 'https://images.pexels.com/photos/7233292/pexels-photo-7233292.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-04-10', 45, true, '[{"weight":"5 kg","mrp":365,"price":315,"stock":45},{"weight":"1 kg","mrp":78,"price":66,"stock":85}]'),
  ('22222222-2222-2222-2222-222222222226', '11111111-1111-1111-1111-111111111106', 'Tata Tea Gold', 'Tata Tea', 'Blend of 15% delicate long leaves and fine Assam tea for rich aroma.', 'https://images.pexels.com/photos/38958418/pexels-photo-38958418.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-08-20', 60, true, '[{"weight":"500 g","mrp":330,"price":272,"stock":60},{"weight":"250 g","mrp":170,"price":142,"stock":95}]'),
  ('22222222-2222-2222-2222-222222222227', '11111111-1111-1111-1111-111111111105', 'Maggi 2-Minute Noodles', 'Maggi', 'India''s favourite instant masala noodles, ready in 2 minutes.', 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-05-30', 140, true, '[{"weight":"12-pack (70g each)","mrp":168,"price":144,"stock":140},{"weight":"4-pack (70g each)","mrp":56,"price":48,"stock":160}]'),
  ('22222222-2222-2222-2222-222222222228', '11111111-1111-1111-1111-111111111108', 'Dettol Antiseptic Liquid', 'Dettol', 'Kills 99.9% germs — first aid, household and personal disinfectant.', 'https://images.pexels.com/photos/28576625/pexels-photo-28576625.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2028-06-15', 50, true, '[{"weight":"550 ml","mrp":285,"price":235,"stock":50},{"weight":"250 ml","mrp":145,"price":120,"stock":75}]'),
  ('22222222-2222-2222-2222-222222222229', '11111111-1111-1111-1111-111111111102', 'Amul Pure Ghee', 'Amul', 'Rich aromatic ghee made from fresh cream, granular texture.', 'https://images.pexels.com/photos/8469437/pexels-photo-8469437.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-09-01', 30, true, '[{"weight":"1 L","mrp":675,"price":595,"stock":30},{"weight":"500 ml","mrp":350,"price":315,"stock":55}]'),
  ('22222222-2222-2222-2222-222222222230', '11111111-1111-1111-1111-111111111106', 'Real Mixed Fruit Juice', 'Real', 'Blend of 6 fruits with the goodness of no added preservatives.', 'https://images.pexels.com/photos/12690445/pexels-photo-12690445.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2027-05-24', 70, true, '[{"weight":"1 L","mrp":120,"price":99,"stock":70},{"weight":"500 ml","mrp":62,"price":52,"stock":90}]'),
  ('22222222-2222-2222-2222-222222222231', '11111111-1111-1111-1111-111111111108', 'Tide Plus Detergent Powder', 'Tide', 'Whiter, brighter wash with the power of extra cleaning agents.', 'https://images.pexels.com/photos/5591581/pexels-photo-5591581.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2029-05-20', 60, true, '[{"weight":"2 kg","mrp":360,"price":299,"stock":60},{"weight":"1 kg","mrp":190,"price":159,"stock":85}]'),
  ('22222222-2222-2222-2222-222222222232', '11111111-1111-1111-1111-111111111107', 'Dettol Original Soap', 'Dettol', 'Everyday protection soap with Dettol''s trusted germ-kill formula.', 'https://images.pexels.com/photos/9475427/pexels-photo-9475427.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', '2028-11-10', 120, true, '[{"weight":"4 x 125 g","mrp":220,"price":176,"stock":120},{"weight":"125 g","mrp":58,"price":48,"stock":150}]')
ON CONFLICT (id) DO NOTHING;