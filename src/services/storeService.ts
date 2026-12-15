import { supabase } from '@/lib/supabase';

export interface Variant {
  weight: string;
  mrp: number;
  price: number;
  stock: number;
}

export interface Category {
  id: string;
  name: string;
  image_url: string;
  sort_order: number;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  brand: string;
  description: string;
  image_url: string;
  expiry_date: string | null;
  stock_qty: number;
  is_active: boolean;
  variants: Variant[];
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'flat';
  value: number;
  min_order: number;
  active: boolean;
}

export type OrderStatus = 'Pending Verification' | 'Confirmed' | 'Out for Delivery' | 'Delivered' | 'Cancelled';

export const ORDER_STATUSES: OrderStatus[] = ['Pending Verification', 'Confirmed', 'Out for Delivery', 'Delivered', 'Cancelled'];
export const STATUS_FLOW: OrderStatus[] = ['Pending Verification', 'Confirmed', 'Out for Delivery', 'Delivered'];

export interface OrderItem {
  product_id: string;
  name: string;
  brand: string;
  weight: string;
  price: number;
  mrp: number;
  qty: number;
}

export interface Order {
  id: string;
  order_code: string;
  customer_name: string;
  phone: string;
  address: string;
  landmark: string;
  items: OrderItem[];
  total_mrp: number;
  discount: number;
  subtotal: number;
  coupon_code: string;
  coupon_discount: number;
  delivery_charge: number;
  gst_amount: number;
  gst_percent: number;
  total_amount: number;
  payment_mode: 'COD' | 'UPI' | 'WhatsApp';
  upi_txn_id: string;
  status: OrderStatus;
  created_at: string;
}

export interface Banner {
  title: string;
  subtitle: string;
  image_url: string;
  badge: string;
}

export interface StoreSettings {
  store_name: string;
  tagline: string;
  logo_url: string;
  announcement: string;
  banners: Banner[];
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  pin: string;
  open_hours: string;
  upi_id: string;
  upi_qr_url: string;
  delivery_charge: number;
  free_delivery_threshold: number;
  gst_percent: number;
  admin_password: string;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  store_name: 'JK Mart Sehore',
  tagline: 'Your Everyday Grocery & Daily Needs Store in Sehore',
  logo_url: '',
  announcement: 'Free Home Delivery in Sehore on orders above ₹499!',
  banners: [
    { title: 'Daily Grocery, Delivered Fresh in Sehore', subtitle: 'Save up to 25% on atta, rice, oil, snacks & more', image_url: 'https://images.pexels.com/photos/868110/pexels-photo-868110.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', badge: 'Best Prices' },
    { title: 'Full Stock of Daily Essentials', subtitle: 'From fresh dairy to home care — one stop shop', image_url: 'https://images.pexels.com/photos/11831458/pexels-photo-11831458.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', badge: 'Fresh Stock Daily' },
  ],
  phone: '+91 99773 87746',
  whatsapp: '919977387746',
  address: 'Main Market Road, Sehore, MP - 466001',
  city: 'Sehore',
  pin: '466001',
  open_hours: 'Open Daily: 8:00 AM - 10:30 PM',
  upi_id: 'jkmartsehore@upi',
  upi_qr_url: '',
  delivery_charge: 30,
  free_delivery_threshold: 499,
  gst_percent: 0,
  admin_password: 'admin123',
};

export const SAMPLE_COUPONS: Coupon[] = [
  { id: 'c-jk10', code: 'JK10', type: 'percent', value: 10, min_order: 299, active: true },
  { id: 'c-save50', code: 'SAVE50', type: 'flat', value: 50, min_order: 499, active: true },
];

// ---------- localStorage fallback layer ----------

const LS_PREFIX = 'jkm_sehore_';

function lsGet<T>(key: string, fallback: T): T | null {
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return null;
  }
}

function lsSet(key: string, value: unknown): void {
  try {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
  } catch {
    // storage unavailable/full — ignore
  }
}

let supabaseDisabled = false;

function useSupabase(): boolean {
  return !supabaseDisabled;
}

function handleFailure(context: string, err: unknown): void {
  // Network/schema failures flip the app to localStorage mode so it keeps working
  supabaseDisabled = true;
  console.warn(`${context}: falling back to localStorage (${err instanceof Error ? err.message : 'unknown'})`);
}

function lsId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function seedLocalIfNeeded(): void {
  if (lsGet('seeded', false)) return;
  const catNames = ['Atta, Rice & Dal', 'Cooking Oil & Ghee', 'Spices & Masala', 'Dairy & Bakery', 'Snacks & Namkeen', 'Beverages', 'Personal Care', 'Home Care & Cleaning'];
  const cats: Category[] = catNames.map((name, i) => ({ id: `cat-${i + 1}`, name, image_url: '', sort_order: i + 1 }));
  lsSet('categories', cats);
  lsSet('coupons', SAMPLE_COUPONS);
  lsSet('settings', DEFAULT_SETTINGS);
  lsSet('products', []);
  lsSet('orders', []);
  lsSet('seeded', true);
}

// ---------- data service ----------

export const storeService = {
  async getCategories(): Promise<Category[]> {
    if (useSupabase()) {
      const { data, error } = await supabase.from('categories').select('*').order('sort_order');
      if (error) handleFailure('getCategories', error);
      else return data ?? [];
    }
    seedLocalIfNeeded();
    return lsGet('categories', [] as Category[]) ?? [];
  },

  async saveCategory(c: Partial<Category> & { name: string }): Promise<void> {
    if (useSupabase()) {
      const { error } = c.id
        ? await supabase.from('categories').update({ name: c.name, image_url: c.image_url ?? '', sort_order: c.sort_order ?? 0 }).eq('id', c.id)
        : await supabase.from('categories').insert({ name: c.name, image_url: c.image_url ?? '', sort_order: c.sort_order ?? 0 });
      if (error) handleFailure('saveCategory', error);
      else return;
    }
    seedLocalIfNeeded();
    const cats = lsGet('categories', [] as Category[]) ?? [];
    if (c.id) {
      const idx = cats.findIndex((x) => x.id === c.id);
      if (idx >= 0) cats[idx] = { ...cats[idx], name: c.name, image_url: c.image_url ?? '', sort_order: c.sort_order ?? 0 };
    } else {
      cats.push({ id: lsId(), name: c.name, image_url: c.image_url ?? '', sort_order: c.sort_order ?? cats.length + 1 });
    }
    lsSet('categories', cats);
  },

  async deleteCategory(id: string): Promise<void> {
    if (useSupabase()) {
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) handleFailure('deleteCategory', error);
      else return;
    }
    const cats = (lsGet('categories', [] as Category[]) ?? []).filter((c) => c.id !== id);
    lsSet('categories', cats);
  },

  async getProducts(): Promise<Product[]> {
    if (useSupabase()) {
      const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
      if (error) handleFailure('getProducts', error);
      else return data ?? [];
    }
    seedLocalIfNeeded();
    return lsGet('products', [] as Product[]) ?? [];
  },

  async saveProduct(p: Partial<Product> & { name: string }): Promise<void> {
    const payload = {
      name: p.name,
      brand: p.brand ?? '',
      description: p.description ?? '',
      category_id: p.category_id || null,
      image_url: p.image_url ?? '',
      expiry_date: p.expiry_date || null,
      stock_qty: p.stock_qty ?? 0,
      is_active: p.is_active ?? true,
      variants: p.variants ?? [],
    };
    if (useSupabase()) {
      const { error } = p.id
        ? await supabase.from('products').update(payload).eq('id', p.id)
        : await supabase.from('products').insert(payload);
      if (error) handleFailure('saveProduct', error);
      else return;
    }
    const products = lsGet('products', [] as Product[]) ?? [];
    if (p.id) {
      const idx = products.findIndex((x) => x.id === p.id);
      if (idx >= 0) products[idx] = { ...products[idx], ...payload };
    } else {
      products.unshift({ id: lsId(), created_at: new Date().toISOString(), ...payload } as Product);
    }
    lsSet('products', products);
  },

  async deleteProduct(id: string): Promise<void> {
    if (useSupabase()) {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) handleFailure('deleteProduct', error);
      else return;
    }
    lsSet('products', (lsGet('products', [] as Product[]) ?? []).filter((p) => p.id !== id));
  },

  async bulkSaveProducts(items: Array<Partial<Product> & { name: string }>): Promise<void> {
    if (items.length === 0) return;
    if (useSupabase()) {
      const payload = items.map((p) => ({
        name: p.name,
        brand: p.brand ?? '',
        description: p.description ?? '',
        category_id: p.category_id || null,
        image_url: p.image_url ?? '',
        expiry_date: p.expiry_date || null,
        stock_qty: p.stock_qty ?? 0,
        is_active: p.is_active ?? true,
        variants: p.variants ?? [],
      }));
      const { error } = await supabase.from('products').insert(payload);
      if (error) handleFailure('bulkSaveProducts', error);
      else return;
    }
    const products = lsGet('products', [] as Product[]) ?? [];
    const now = new Date().toISOString();
    for (const p of items) {
      products.unshift({ id: lsId(), created_at: now, ...p } as Product);
    }
    lsSet('products', products);
  },

  async getCoupons(): Promise<Coupon[]> {
    if (useSupabase()) {
      const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
      if (error) handleFailure('getCoupons', error);
      else return data ?? [];
    }
    seedLocalIfNeeded();
    return lsGet('coupons', SAMPLE_COUPONS) ?? [];
  },

  async saveCoupon(c: Partial<Coupon> & { code: string }): Promise<void> {
    const payload = { code: c.code.toUpperCase().trim(), type: c.type ?? 'percent', value: c.value ?? 0, min_order: c.min_order ?? 0, active: c.active ?? true };
    if (useSupabase()) {
      const { error } = c.id
        ? await supabase.from('coupons').update(payload).eq('id', c.id)
        : await supabase.from('coupons').insert(payload);
      if (error) handleFailure('saveCoupon', error);
      else return;
    }
    const coupons = lsGet('coupons', [] as Coupon[]) ?? [];
    if (c.id) {
      const idx = coupons.findIndex((x) => x.id === c.id);
      if (idx >= 0) coupons[idx] = { ...coupons[idx], ...payload };
    } else {
      coupons.push({ id: lsId(), ...payload });
    }
    lsSet('coupons', coupons);
  },

  async deleteCoupon(id: string): Promise<void> {
    if (useSupabase()) {
      const { error } = await supabase.from('coupons').delete().eq('id', id);
      if (error) handleFailure('deleteCoupon', error);
      else return;
    }
    lsSet('coupons', (lsGet('coupons', [] as Coupon[]) ?? []).filter((c) => c.id !== id));
  },

  async getSettings(): Promise<StoreSettings> {
    if (useSupabase()) {
      const { data, error } = await supabase.from('store_settings').select('*').eq('id', 1).maybeSingle();
      if (error) handleFailure('getSettings', error);
      else {
        if (!data) {
          const { error: insErr } = await supabase.from('store_settings').insert({ id: 1, ...DEFAULT_SETTINGS });
          if (insErr) handleFailure('initSettings', insErr);
          return DEFAULT_SETTINGS;
        }
        return { ...DEFAULT_SETTINGS, ...data, banners: (Array.isArray(data.banners) && data.banners.length ? data.banners : DEFAULT_SETTINGS.banners) as Banner[] };
      }
    }
    seedLocalIfNeeded();
    return { ...DEFAULT_SETTINGS, ...(lsGet('settings', DEFAULT_SETTINGS) ?? {}) };
  },

  async saveSettings(s: StoreSettings): Promise<void> {
    if (useSupabase()) {
      const { error } = await supabase.from('store_settings').update(s).eq('id', 1);
      if (error) handleFailure('saveSettings', error);
      else return;
    }
    lsSet('settings', s);
  },

  async getOrders(): Promise<Order[]> {
    if (useSupabase()) {
      const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (error) handleFailure('getOrders', error);
      else return data ?? [];
    }
    seedLocalIfNeeded();
    return lsGet('orders', [] as Order[]) ?? [];
  },

  async placeOrder(o: Omit<Order, 'id' | 'created_at'>): Promise<Order> {
    if (useSupabase()) {
      const { data, error } = await supabase.from('orders').insert(o).select().single();
      if (error) handleFailure('placeOrder', error);
      else return data;
    }
    const order: Order = { ...o, id: lsId(), created_at: new Date().toISOString() };
    const orders = lsGet('orders', [] as Order[]) ?? [];
    orders.unshift(order);
    lsSet('orders', orders);
    return order;
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
    if (useSupabase()) {
      const { error } = await supabase.from('orders').update({ status }).eq('id', id);
      if (error) handleFailure('updateOrderStatus', error);
      else return;
    }
    const orders = lsGet('orders', [] as Order[]) ?? [];
    const idx = orders.findIndex((o) => o.id === id);
    if (idx >= 0) {
      orders[idx].status = status;
      lsSet('orders', orders);
    }
  },
};

// ---------- billing ----------

export interface CartLine {
  productId: string;
  weight: string;
  qty: number;
}

export interface Bill {
  subtotal: number;
  couponDiscount: number;
  deliveryCharge: number;
  gstAmount: number;
  total: number;
  totalMrp: number;
  savings: number;
}

export function computeBill(subtotal: number, coupon: Coupon | null, settings: StoreSettings): Bill {
  const totalMrp = 0; // computed by caller where variants are known
  let couponDiscount = 0;
  if (coupon && subtotal >= coupon.min_order) {
    couponDiscount = coupon.type === 'percent' ? Math.round((subtotal * coupon.value) / 100) : Math.min(coupon.value, subtotal);
  }
  const afterCoupon = subtotal - couponDiscount;
  const deliveryCharge = afterCoupon <= 0 || afterCoupon >= settings.free_delivery_threshold ? 0 : settings.delivery_charge;
  const gstAmount = Math.round((afterCoupon * settings.gst_percent) / 100);
  return { subtotal, couponDiscount, deliveryCharge, gstAmount, total: afterCoupon + deliveryCharge + gstAmount, totalMrp, savings: couponDiscount };
}

// ---------- catalog helpers ----------

export function variantStatus(v: Variant): 'In Stock' | 'Low Stock' | 'Out of Stock' {
  if (v.stock <= 0) return 'Out of Stock';
  if (v.stock <= 10) return 'Low Stock';
  return 'In Stock';
}

export function discountPercent(v: Variant): number {
  return v.mrp > v.price ? Math.round(((v.mrp - v.price) / v.mrp) * 100) : 0;
}

export function formatINR(n: number): string {
  return `₹${Number(n).toLocaleString('en-IN')}`;
}

export function orderStepIndex(status: string): number {
  return STATUS_FLOW.indexOf(status as OrderStatus);
}

// ---------- WhatsApp message builders ----------

export function buildVerificationMessage(order: Order, settings: StoreSettings): string {
  const itemLines = order.items
    .map((it) => `• ${it.name} (${it.weight}) × ${it.qty} — ${formatINR(it.price * it.qty)}`)
    .join('\n');
  const payment =
    order.payment_mode === 'UPI'
      ? `UPI${order.upi_txn_id ? ` (Txn/UTR: ${order.upi_txn_id})` : ''}`
      : order.payment_mode === 'COD'
        ? 'Cash on Delivery'
        : 'Direct WhatsApp Order';
  const parts = [
    `*Order Verification — ${settings.store_name}*`,
    ``,
    `Order ID: *${order.order_code}*`,
    `Payment: ${payment}`,
    ``,
    `*Customer:*`,
    `${order.customer_name} (${order.phone})`,
    `${order.address}${order.landmark ? `, Landmark: ${order.landmark}` : ''}`,
    ``,
    `*Items:*`,
    itemLines,
    ``,
    `Subtotal: ${formatINR(order.subtotal)}`,
    ...(order.coupon_code ? [`Coupon ${order.coupon_code}: -${formatINR(order.coupon_discount)}`] : []),
    `Delivery: ${order.delivery_charge === 0 ? 'FREE' : formatINR(order.delivery_charge)}`,
    ...(order.gst_amount > 0 ? [`GST/Handling: ${formatINR(order.gst_amount)}`] : []),
    `*Grand Total: ${formatINR(order.total_amount)}*`,
    ``,
    `Please confirm this order. Thank you!`,
  ];
  return parts.join('\n');
}

export function openWhatsApp(whatsapp: string, message: string): void {
  const digits = whatsapp.replace(/\D/g, '');
  window.open(`https://wa.me/${digits}?text=${encodeURIComponent(message)}`, '_blank');
}

export function buildUpiUri(upiId: string, amount: number, storeName: string): string {
  const params = new URLSearchParams({ pa: upiId, pn: storeName, am: amount.toFixed(2), cu: 'INR', tn: `${storeName} Order Payment` });
  return `upi://pay?${params.toString()}`;
}
