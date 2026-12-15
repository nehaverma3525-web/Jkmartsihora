import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import TrustBadges from '@/components/TrustBadges';
import CategoryGrid from '@/components/CategoryGrid';
import DealsStrip from '@/components/DealsStrip';
import Testimonials from '@/components/Testimonials';
import TrackOrderSection from '@/components/TrackOrderSection';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import ProductModal from '@/components/ProductModal';
import CartDrawer from '@/components/CartDrawer';
import Checkout from '@/components/Checkout';
import OrderVerificationModal from '@/components/OrderVerificationModal';
import type { CartLine, Category, Coupon, Order, Product, StoreSettings, Variant } from '@/services/storeService';
import { storeService, buildVerificationMessage, openWhatsApp } from '@/services/storeService';
import AdminLogin from '@/admin/AdminLogin';
import AdminDashboard from '@/admin/AdminDashboard';
import { ChevronDown, Loader2 } from 'lucide-react';
import { DEFAULT_SETTINGS } from '@/services/storeService';

type SortKey = 'popularity' | 'price-low' | 'price-high' | 'discount' | 'name';

function isAdminRoute(): boolean {
  return window.location.pathname === '/admin' || new URLSearchParams(window.location.search).get('admin') === 'true';
}

export default function App() {
  const [adminRoute] = useState(isAdminRoute);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [view, setView] = useState<'shop' | 'checkout'>('shop');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>('popularity');
  const [visibleCount, setVisibleCount] = useState(16);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [adminAuthed, setAdminAuthed] = useState(() => sessionStorage.getItem('jk_admin_authed') === '1');

  const refresh = useCallback(async () => {
    const [c, p, s, o, cp] = await Promise.all([
      storeService.getCategories(),
      storeService.getProducts(),
      storeService.getSettings(),
      storeService.getOrders(),
      storeService.getCoupons(),
    ]);
    setCategories(c);
    setProducts(p);
    setSettings(s);
    setOrders(o);
    setCoupons(cp);
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoaded(true));
  }, [refresh]);

  // Persist cart across reloads
  useEffect(() => {
    try {
      const raw = localStorage.getItem('jkm_sehore_cart');
      if (raw) setCart(JSON.parse(raw));
    } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    try { localStorage.setItem('jkm_sehore_cart', JSON.stringify(cart)); } catch { /* ignore */ }
  }, [cart]);

  const visibleProducts = useMemo(
    () => products.filter((p) => p.is_active && p.variants.length > 0),
    [products],
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = visibleProducts.filter(
      (p) =>
        (!selectedCategory || p.category_id === selectedCategory) &&
        (!q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)),
    );
    const firstPrice = (p: Product) => p.variants[0]?.price ?? 0;
    const bestDiscount = (p: Product) => Math.max(...p.variants.map((v) => (v.mrp > v.price ? ((v.mrp - v.price) / v.mrp) * 100 : 0)), 0);
    switch (sortBy) {
      case 'price-low': return [...list].sort((a, b) => firstPrice(a) - firstPrice(b));
      case 'price-high': return [...list].sort((a, b) => firstPrice(b) - firstPrice(a));
      case 'discount': return [...list].sort((a, b) => bestDiscount(b) - bestDiscount(a));
      case 'name': return [...list].sort((a, b) => a.name.localeCompare(b.name));
      default: return list;
    }
  }, [visibleProducts, selectedCategory, searchQuery, sortBy]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of visibleProducts) {
      if (p.category_id) counts[p.category_id] = (counts[p.category_id] ?? 0) + 1;
    }
    return counts;
  }, [visibleProducts]);

  const lineKey = (productId: string, weight: string) => `${productId}__${weight}`;
  const cartCount = cart.reduce((s, l) => s + l.qty, 0);
  const qtyInCart = (productId: string, weight: string) =>
    cart.find((l) => l.productId === productId && l.weight === weight)?.qty ?? 0;

  const setLineQty = (productId: string, weight: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) return prev.filter((l) => lineKey(l.productId, l.weight) !== lineKey(productId, weight));
      return prev.some((l) => lineKey(l.productId, l.weight) === lineKey(productId, weight))
        ? prev.map((l) => (lineKey(l.productId, l.weight) === lineKey(productId, weight) ? { ...l, qty } : l))
        : [...prev, { productId, weight, qty }];
    });
  };

  const addToCart = (p: Product, v: Variant, qty: number) => setLineQty(p.id, v.weight, qty);

  const quickAdd = (p: Product) => {
    // First variant with stock, else first variant
    const v = p.variants.find((vv) => vv.stock > 0) ?? p.variants[0];
    if (v) addToCart(p, v, qtyInCart(p.id, v.weight) + 1);
  };

  const isDeal = (p: Product) => {
    const v = p.variants[0];
    if (!v) return false;
    return v.mrp > v.price && ((v.mrp - v.price) / v.mrp) * 100 >= 15;
  };

  const navigate = (section: 'home' | 'categories' | 'deals' | 'track' | 'contact') => {
    setView('shop');
    if (section === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setTimeout(() => document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' }), 50);
    }
  };

  const findOrder = useCallback(async (query: string): Promise<Order | undefined> => {
    const all = await storeService.getOrders();
    const q = query.trim();
    if (/^\d{10}$/.test(q)) return all.find((o) => o.phone.replace(/\D/g, '').endsWith(q));
    return all.find((o) => o.order_code.toLowerCase() === q.toLowerCase() || o.order_code.toLowerCase().includes(q.toLowerCase()));
  }, []);

  const handlePlace = async (order: Omit<Order, 'id' | 'created_at'>): Promise<Order> => {
    const placed = await storeService.placeOrder(order);
    setCart([]);
    setCartOpen(false);
    refresh();
    return placed;
  };

  const handlePlaced = (order: Order) => {
    setPlacedOrder(order);
    setView('shop');
    setTimeout(() => {
      if (settings.whatsapp) openWhatsApp(settings.whatsapp, buildVerificationMessage(order, settings));
    }, 350);
  };

  // ADMIN ROUTE
  if (adminRoute) {
    if (!adminAuthed) {
      return <AdminLogin settings={settings} onLogin={() => { sessionStorage.setItem('jk_admin_authed', '1'); setAdminAuthed(true); }} onBack={() => { window.location.href = '/'; }} />;
    }
    return (
      <AdminDashboard
        onExit={() => { window.location.href = '/'; }}
        categories={categories}
        products={products}
        settings={settings}
        orders={orders}
        coupons={coupons}
        onDataChanged={refresh}
      />
    );
  }

  // STORE
  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        settings={settings}
        categories={categories}
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
        onOpenCart={() => setCartOpen(true)}
        onNavigate={navigate}
      />

      {view === 'checkout' ? (
        <Checkout
          lines={cart}
          products={products}
          coupons={coupons}
          settings={settings}
          couponCode={appliedCoupon?.code ?? null}
          onBack={() => setView('shop')}
          onPlace={handlePlace}
          onPlaced={handlePlaced}
        />
      ) : (
        <>
          <HeroSection
            settings={settings}
            featured={visibleProducts.filter(isDeal).slice(0, 6)}
            onViewProduct={setDetailProduct}
            onShopNow={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
          />
          <TrustBadges settings={settings} />

          <div id="categories">
            <CategoryGrid categories={categories} selected={selectedCategory} onSelect={setSelectedCategory} counts={categoryCounts} />
          </div>

          <DealsStrip products={visibleProducts} onViewProduct={setDetailProduct} onQuickAdd={quickAdd} isDeal={isDeal} qtyInCart={qtyOfFirstVariant} />

          <div id="catalog" className="max-w-7xl mx-auto px-4 pt-10 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="font-bold text-xl text-slate-900">
                {selectedCategory ? categories.find((c) => c.id === selectedCategory)?.name ?? 'Products' : 'All Products'}
                <span className="text-sm font-normal text-slate-400 ml-2">{filtered.length} items</span>
              </h2>
              <div className="flex items-center gap-2">
                <label className="text-sm text-slate-500 hidden sm:block">Sort by</label>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortKey)}
                    className="appearance-none h-10 pl-4 pr-9 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="popularity">Popularity</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="discount">Discount</option>
                    <option value="name">Name A-Z</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-20 text-slate-400">
                <p className="font-medium">No products found{searchQuery ? ` for "${searchQuery}"` : ''}.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {filtered.slice(0, visibleCount).map((p) => (
                  <ProductCard key={p.id} product={p} onOpenDetails={setDetailProduct} onAdd={addToCart} qtyInCart={qtyInCart} />
                ))}
              </div>
            )}

            {visibleCount < filtered.length && (
              <div className="text-center mt-7">
                <button
                  onClick={() => setVisibleCount((n) => n + 16)}
                  className="h-11 px-8 rounded-xl border-2 border-emerald-600 text-emerald-700 font-bold text-sm hover:bg-emerald-50 active:scale-95 transition-all"
                >
                  Load More Products ({filtered.length - visibleCount} left)
                </button>
              </div>
            )}
          </div>

          <Testimonials settings={settings} />
          <TrackOrderSection settings={settings} findOrder={findOrder} />
          <ContactSection settings={settings} />
        </>
      )}

      <Footer settings={settings} categories={categories} onNavigate={navigate} onSelectCategory={(id) => { setSelectedCategory(id); setView('shop'); setTimeout(() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }), 50); }} />

      {detailProduct && (
        <ProductModal
          product={detailProduct}
          onClose={() => setDetailProduct(null)}
          onAdd={addToCart}
          qtyInCart={qtyInCart}
        />
      )}

      <CartDrawer
        open={cartOpen}
        lines={cart}
        settings={settings}
        coupons={coupons}
        products={products}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={setAppliedCoupon}
        onClose={() => setCartOpen(false)}
        onQty={(productId, weight, delta) => setLineQty(productId, weight, (cart.find((l) => l.productId === productId && l.weight === weight)?.qty ?? 0) + delta)}
        onRemove={(productId, weight) => setLineQty(productId, weight, 0)}
        onCheckout={() => { setCartOpen(false); setView('checkout'); window.scrollTo({ top: 0 }); }}
      />

      {placedOrder && (
        <OrderVerificationModal
          order={placedOrder}
          settings={settings}
          onTrack={() => { setPlacedOrder(null); navigate('track'); }}
          onClose={() => setPlacedOrder(null)}
        />
      )}

      {!loaded && (
        <div className="fixed inset-0 z-[70] bg-white flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
        </div>
      )}
    </div>
  );

  function qtyOfFirstVariant(p: Product) {
    const v = p.variants[0];
    return v ? qtyInCart(p.id, v.weight) : 0;
  }
}
