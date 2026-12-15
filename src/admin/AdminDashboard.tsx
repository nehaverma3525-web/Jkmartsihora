import { useState } from 'react';
import type { Category, Product, StoreSettings, Order, OrderStatus, Variant, Coupon } from '@/services/storeService';
import { storeService, formatINR, ORDER_STATUSES, openWhatsApp, buildVerificationMessage } from '@/services/storeService';
import ImageUploadField from '../components/ImageUploadField';
import BulkProducts from '../components/BulkProducts';
import CouponsTab from '../components/CouponsTab';
import ProductImage from '@/components/ProductImage';
import {
  LayoutDashboard, Package, Tags, ShoppingCart, Settings, LogOut, Plus, Pencil, Trash2, X,
  FileSpreadsheet, Ticket, BadgeCheck, MessageCircle,
} from 'lucide-react';

interface Props {
  onExit: () => void;
  categories: Category[];
  products: Product[];
  settings: StoreSettings;
  orders: Order[];
  coupons: Coupon[];
  onDataChanged: () => void;
}

type Tab = 'overview' | 'products' | 'bulk' | 'categories' | 'coupons' | 'orders' | 'settings';
const inputCls = 'w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600';

export default function AdminDashboard({ onExit, categories, products, settings, orders, coupons, onDataChanged }: Props) {
  const [tab, setTab] = useState<Tab>('overview');
  const [productEdit, setProductEdit] = useState<Partial<Product> | null>(null);
  const [catEdit, setCatEdit] = useState<Partial<Category> | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);

  const statusCount = (s: OrderStatus) => orders.filter((o) => o.status === s).length;
  const totalSales = orders.filter((o) => o.status !== 'Cancelled').reduce((sum, o) => sum + Number(o.total_amount), 0);
  const outOfStock = products.filter((p) => p.variants.every((v) => v.stock <= 0)).length;

  const run = async (fn: () => Promise<unknown>) => {
    setSaving(true);
    try {
      await fn();
      onDataChanged();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  const saveProduct = async (p: Partial<Product>) => {
    const name = p.name?.trim();
    if (!name) return window.alert('Product name is required.');
    await run(async () => {
      await storeService.saveProduct({ ...p, name });
      setProductEdit(null);
    });
  };

  const tabs: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'bulk', label: 'Bulk Import/Export', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <Tags className="w-4 h-4" /> },
    { id: 'coupons', label: 'Coupons', icon: <Ticket className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'settings', label: 'Store Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 bg-slate-900 text-white shrink-0">
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-white/10">
          <span className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center font-bold">JK</span>
          <div>
            <p className="font-bold text-sm leading-tight">{settings.store_name}</p>
            <p className="text-[11px] text-white/50">Admin Panel</p>
          </div>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setProductEdit(null); setCatEdit(null); }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                tab === t.id ? 'bg-emerald-600 text-white' : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </nav>
        <button onClick={onExit} className="flex items-center gap-3 px-6 py-4 text-sm text-white/60 hover:text-white border-t border-white/10 transition">
          <LogOut className="w-4 h-4" /> View Storefront
        </button>
      </aside>

      <div className="flex-1 min-w-0">
        {/* Mobile tabs */}
        <div className="lg:hidden bg-slate-900 flex overflow-x-auto no-scrollbar">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setProductEdit(null); setCatEdit(null); }}
              className={`flex items-center gap-1.5 px-4 py-3 text-xs font-medium whitespace-nowrap border-b-2 ${
                tab === t.id ? 'border-emerald-500 text-white' : 'border-transparent text-white/50'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <main className="p-4 sm:p-6 max-w-6xl">
          {saving && <p className="text-xs text-emerald-700 font-semibold mb-3">Saving...</p>}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div>
              <h1 className="font-bold text-2xl text-slate-900 mb-4">Overview Dashboard</h1>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { label: 'Total Orders', value: orders.length, cls: 'bg-slate-900 text-white' },
                  { label: 'Pending Verification', value: statusCount('Pending Verification'), cls: 'bg-amber-500 text-white' },
                  { label: 'Confirmed', value: statusCount('Confirmed'), cls: 'bg-blue-600 text-white' },
                  { label: 'Out for Delivery', value: statusCount('Out for Delivery'), cls: 'bg-indigo-600 text-white' },
                  { label: 'Delivered', value: statusCount('Delivered'), cls: 'bg-emerald-600 text-white' },
                  { label: 'Cancelled', value: statusCount('Cancelled'), cls: 'bg-red-600 text-white' },
                  { label: 'Total Sales', value: formatINR(totalSales), cls: 'bg-emerald-900 text-white' },
                  { label: 'Total Products', value: products.length, cls: 'bg-white text-slate-900' },
                  { label: 'Out of Stock', value: outOfStock, cls: outOfStock ? 'bg-red-100 text-red-700' : 'bg-white text-slate-900' },
                ].map((c) => (
                  <div key={c.label} className={`rounded-xl p-4 shadow-sm ${c.cls}`}>
                    <p className="text-xs opacity-70 font-medium">{c.label}</p>
                    <p className="text-2xl font-bold mt-1">{c.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <div>
              {productEdit ? (
                <ProductForm
                  draft={productEdit}
                  categories={categories}
                  onChange={setProductEdit}
                  onSave={() => saveProduct(productEdit)}
                  onCancel={() => setProductEdit(null)}
                />
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h1 className="font-bold text-2xl text-slate-900">Products</h1>
                    <button
                      onClick={() => setProductEdit({ name: '', brand: '', description: '', image_url: '', expiry_date: '', stock_qty: 0, is_active: true, variants: [{ weight: '1 kg', mrp: 100, price: 85, stock: 50 }], category_id: categories[0]?.id ?? null })}
                      className="h-10 px-4 rounded-lg bg-emerald-600 text-white text-sm font-bold flex items-center gap-1.5 hover:bg-emerald-700 transition"
                    >
                      <Plus className="w-4 h-4" /> Add Product
                    </button>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm min-w-[720px]">
                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                          <tr>
                            <th className="text-left px-4 py-3 font-semibold">Product</th>
                            <th className="text-left px-4 py-3 font-semibold">Variants</th>
                            <th className="text-left px-4 py-3 font-semibold">Expiry</th>
                            <th className="text-left px-4 py-3 font-semibold">Active</th>
                            <th className="text-right px-4 py-3 font-semibold">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {products.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-11 h-11 rounded-lg overflow-hidden bg-slate-50 shrink-0">
                                    <ProductImage src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                                  </div>
                                  <div>
                                    <p className="font-semibold text-slate-900">{p.name}</p>
                                    <p className="text-xs text-slate-400">{p.brand} · {categories.find((c) => c.id === p.category_id)?.name ?? 'Uncategorised'}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-600">
                                {p.variants.map((v) => `${v.weight}: ${formatINR(v.price)}`).join(' · ') || '—'}
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-600">{p.expiry_date ?? '—'}</td>
                              <td className="px-4 py-3">
                                <button
                                  onClick={() => run(() => storeService.saveProduct({ ...p, is_active: !p.is_active }))}
                                  className={`relative w-11 h-6 rounded-full transition-colors ${p.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`}
                                  aria-label="Toggle active"
                                >
                                  <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${p.is_active ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
                                </button>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-end gap-1">
                                  <button onClick={() => setProductEdit(p)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-emerald-700 hover:bg-emerald-50" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
                                  <button
                                    onClick={() => { if (window.confirm(`Delete "${p.name}"?`)) run(() => storeService.deleteProduct(p.id)); }}
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50"
                                    aria-label="Delete"
                                  ><Trash2 className="w-4 h-4" /></button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* CATEGORIES */}
          {tab === 'categories' && (
            <div>
              {catEdit ? (
                <div className="max-w-lg bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-lg text-slate-900">{catEdit.id ? 'Edit Category' : 'New Category'}</h2>
                    <button onClick={() => setCatEdit(null)} className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500" aria-label="Cancel"><X className="w-4 h-4" /></button>
                  </div>
                  <input
                    value={catEdit.name ?? ''}
                    onChange={(e) => setCatEdit({ ...catEdit, name: e.target.value })}
                    placeholder="Category name"
                    className={inputCls}
                  />
                  <ImageUploadField label="Category Thumbnail" value={catEdit.image_url ?? ''} onChange={(url) => setCatEdit({ ...catEdit, image_url: url })} />
                  <div className="flex gap-3">
                    <button
                      onClick={() => run(async () => {
                        if (!catEdit.name?.trim()) return window.alert('Category name is required.');
                        await storeService.saveCategory({ ...catEdit, name: catEdit.name.trim() });
                        setCatEdit(null);
                      })}
                      className="h-10 px-6 rounded-lg bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition"
                    >
                      Save Category
                    </button>
                    <button onClick={() => setCatEdit(null)} className="h-10 px-6 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition">Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h1 className="font-bold text-2xl text-slate-900">Categories</h1>
                    <button
                      onClick={() => setCatEdit({ name: '', image_url: '', sort_order: categories.length + 1 })}
                      className="h-10 px-4 rounded-lg bg-emerald-600 text-white text-sm font-bold flex items-center gap-1.5 hover:bg-emerald-700 transition"
                    >
                      <Plus className="w-4 h-4" /> Add Category
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {categories.map((c) => (
                      <div key={c.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden group">
                        <div className="aspect-video bg-slate-50">
                          <ProductImage src={c.image_url} alt={c.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="p-3 flex items-center justify-between">
                          <p className="text-sm font-semibold text-slate-900 truncate">{c.name}</p>
                          <div className="flex gap-1 shrink-0">
                            <button onClick={() => setCatEdit(c)} className="w-7 h-7 rounded flex items-center justify-center text-slate-400 hover:text-emerald-700 hover:bg-emerald-50" aria-label="Edit"><Pencil className="w-3.5 h-3.5" /></button>
                            <button
                              onClick={() => { if (window.confirm(`Delete category "${c.name}"? Products will become uncategorised.`)) run(() => storeService.deleteCategory(c.id)); }}
                              className="w-7 h-7 rounded flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50"
                              aria-label="Delete"
                            ><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* BULK */}
          {tab === 'bulk' && <BulkProducts products={products} categories={categories} onDataChanged={onDataChanged} />}

          {/* COUPONS */}
          {tab === 'coupons' && (
            <CouponsTab
              coupons={coupons}
              run={run}
              saveCoupon={(c) => storeService.saveCoupon(c)}
              deleteCoupon={(id) => storeService.deleteCoupon(id)}
            />
          )}

          {/* ORDERS */}
          {tab === 'orders' && (
            <div>
              <h1 className="font-bold text-2xl text-slate-900 mb-4">Orders</h1>
              {orders.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-400">No orders yet.</div>
              ) : (
                <div className="space-y-3">
                  {orders.map((o) => (
                    <div key={o.id} className="bg-white rounded-xl border border-slate-200 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-mono font-bold text-sm text-slate-900">{o.order_code}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {o.customer_name} · {o.phone} · {new Date(o.created_at).toLocaleString('en-IN')}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5 max-w-md truncate">{o.address}</p>
                        </div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-bold text-slate-900">{formatINR(Number(o.total_amount))}</span>
                          {o.status === 'Pending Verification' && (
                            <button
                              onClick={() => run(() => storeService.updateOrderStatus(o.id, 'Confirmed'))}
                              className="h-9 px-3.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-700 active:scale-95 transition"
                            >
                              <BadgeCheck className="w-4 h-4" /> Confirm Order
                            </button>
                          )}
                          <button
                            onClick={() => openWhatsApp(o.phone.startsWith('91') ? o.phone : `91${o.phone}`, buildVerificationMessage(o, settings))}
                            className="h-9 px-3.5 rounded-lg border border-green-500 text-green-600 text-xs font-bold flex items-center gap-1.5 hover:bg-green-50 active:scale-95 transition"
                          >
                            <MessageCircle className="w-4 h-4" /> Notify on WhatsApp
                          </button>
                          <select
                            value={o.status}
                            onChange={(e) => run(() => storeService.updateOrderStatus(o.id, e.target.value as OrderStatus))}
                            className="h-9 px-3 rounded-lg border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                          >
                            {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                          </select>
                        </div>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {o.items.map((it, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-medium">
                            {it.name} ({it.weight}) × {it.qty}
                          </span>
                        ))}
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[11px] font-bold">{o.payment_mode}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && (
            <div className="max-w-2xl space-y-4">
              <h1 className="font-bold text-2xl text-slate-900">Store Settings</h1>
              <div className="bg-white rounded-xl border border-slate-200 p-5 grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <ImageUploadField label="Store Logo" value={settingsDraft.logo_url} onChange={(url) => setSettingsDraft({ ...settingsDraft, logo_url: url })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Store Name</label>
                  <input value={settingsDraft.store_name} onChange={(e) => setSettingsDraft({ ...settingsDraft, store_name: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tagline</label>
                  <input value={settingsDraft.tagline} onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline: e.target.value })} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Announcement (top strip)</label>
                  <input value={settingsDraft.announcement} onChange={(e) => setSettingsDraft({ ...settingsDraft, announcement: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp (digits with country code)</label>
                  <input value={settingsDraft.whatsapp} onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsapp: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Phone</label>
                  <input value={settingsDraft.phone} onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
                  <input value={settingsDraft.city} onChange={(e) => setSettingsDraft({ ...settingsDraft, city: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">PIN Code</label>
                  <input value={settingsDraft.pin} onChange={(e) => setSettingsDraft({ ...settingsDraft, pin: e.target.value })} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Open Hours</label>
                  <input value={settingsDraft.open_hours} onChange={(e) => setSettingsDraft({ ...settingsDraft, open_hours: e.target.value })} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Store Address</label>
                  <textarea value={settingsDraft.address} onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })} rows={2} className={`${inputCls} h-auto py-2 resize-none`} />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 grid sm:grid-cols-2 gap-4">
                <h2 className="font-bold text-slate-900 sm:col-span-2">Payments & Checkout</h2>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">UPI ID</label>
                  <input value={settingsDraft.upi_id} onChange={(e) => setSettingsDraft({ ...settingsDraft, upi_id: e.target.value })} className={`${inputCls} font-mono`} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">GST / Handling (%)</label>
                  <input type="number" value={settingsDraft.gst_percent} onChange={(e) => setSettingsDraft({ ...settingsDraft, gst_percent: Number(e.target.value) })} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <ImageUploadField label="UPI QR Code Image" value={settingsDraft.upi_qr_url} onChange={(url) => setSettingsDraft({ ...settingsDraft, upi_qr_url: url })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Delivery Charge (₹)</label>
                  <input type="number" value={settingsDraft.delivery_charge} onChange={(e) => setSettingsDraft({ ...settingsDraft, delivery_charge: Number(e.target.value) })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Free Delivery Above (₹)</label>
                  <input type="number" value={settingsDraft.free_delivery_threshold} onChange={(e) => setSettingsDraft({ ...settingsDraft, free_delivery_threshold: Number(e.target.value) })} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Admin Password</label>
                  <input value={settingsDraft.admin_password} onChange={(e) => setSettingsDraft({ ...settingsDraft, admin_password: e.target.value })} className={inputCls} />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-bold text-slate-900">Hero Banners</h2>
                  <button
                    onClick={() => setSettingsDraft({
                      ...settingsDraft,
                      banners: [...settingsDraft.banners, { title: '', subtitle: '', image_url: '', badge: '' }],
                    })}
                    className="h-9 px-3.5 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-slate-800 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Banner
                  </button>
                </div>
                <div className="space-y-4">
                  {settingsDraft.banners.map((b, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 p-4 space-y-3 relative">
                      <button
                        onClick={() => setSettingsDraft({ ...settingsDraft, banners: settingsDraft.banners.filter((_, j) => j !== i) })}
                        className="absolute top-3 right-3 w-7 h-7 rounded-full hover:bg-red-50 flex items-center justify-center text-slate-400 hover:text-red-600"
                        aria-label="Remove banner"
                      ><X className="w-4 h-4" /></button>
                      <div className="grid sm:grid-cols-3 gap-3">
                        <input value={b.badge} onChange={(e) => setSettingsDraft({ ...settingsDraft, banners: settingsDraft.banners.map((x, j) => j === i ? { ...x, badge: e.target.value } : x) })} placeholder="Badge (e.g. Best Prices)" className={inputCls} />
                        <input value={b.title} onChange={(e) => setSettingsDraft({ ...settingsDraft, banners: settingsDraft.banners.map((x, j) => j === i ? { ...x, title: e.target.value } : x) })} placeholder="Banner Title" className={inputCls} />
                        <input value={b.subtitle} onChange={(e) => setSettingsDraft({ ...settingsDraft, banners: settingsDraft.banners.map((x, j) => j === i ? { ...x, subtitle: e.target.value } : x) })} placeholder="Banner Subtitle" className={inputCls} />
                      </div>
                      <ImageUploadField label="Banner Image" value={b.image_url} onChange={(url) => setSettingsDraft({ ...settingsDraft, banners: settingsDraft.banners.map((x, j) => j === i ? { ...x, image_url: url } : x) })} />
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => run(() => storeService.saveSettings(settingsDraft))}
                className="h-11 px-8 rounded-lg bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 active:scale-95 transition"
              >
                Save All Settings
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function ProductForm({
  draft, categories, onChange, onSave, onCancel,
}: {
  draft: Partial<Product>;
  categories: Category[];
  onChange: (p: Partial<Product>) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const set = (patch: Partial<Product>) => onChange({ ...draft, ...patch });
  const variants: Variant[] = draft.variants ?? [];

  const setVariant = (i: number, patch: Partial<Variant>) => {
    set({ variants: variants.map((v, j) => (j === i ? { ...v, ...patch } : v)) });
  };

  return (
    <div className="max-w-2xl bg-white rounded-xl border border-slate-200 p-5 space-y-4">
      <h2 className="font-bold text-lg text-slate-900">{draft.id ? 'Edit Product' : 'Add Product'}</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Product Name *</label>
          <input value={draft.name ?? ''} onChange={(e) => set({ name: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Brand</label>
          <input value={draft.brand ?? ''} onChange={(e) => set({ brand: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
          <select value={draft.category_id ?? ''} onChange={(e) => set({ category_id: e.target.value || null })} className={inputCls}>
            <option value="">Uncategorised</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Expiry Date</label>
          <input type="date" value={draft.expiry_date ?? ''} onChange={(e) => set({ expiry_date: e.target.value })} className={inputCls} />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
          <textarea value={draft.description ?? ''} onChange={(e) => set({ description: e.target.value })} rows={2} className={`${inputCls} h-auto py-2 resize-none`} />
        </div>
        <div className="sm:col-span-2">
          <ImageUploadField label="Product Photo" value={draft.image_url ?? ''} onChange={(url) => set({ image_url: url })} />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-slate-600">Weight / Pack Variants</p>
          <button
            onClick={() => set({ variants: [...variants, { weight: '', mrp: 0, price: 0, stock: 0 }] })}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            + Add Variant
          </button>
        </div>
        <div className="space-y-2">
          {variants.map((v, i) => (
            <div key={i} className="grid grid-cols-[1fr_80px_80px_80px_36px] gap-2 items-center">
              <input value={v.weight} onChange={(e) => setVariant(i, { weight: e.target.value })} placeholder="Weight (1 kg)" className={`${inputCls} h-9`} />
              <input type="number" value={v.mrp || ''} onChange={(e) => setVariant(i, { mrp: Number(e.target.value) })} placeholder="MRP" className={`${inputCls} h-9`} />
              <input type="number" value={v.price || ''} onChange={(e) => setVariant(i, { price: Number(e.target.value) })} placeholder="Price" className={`${inputCls} h-9`} />
              <input type="number" value={v.stock ?? 0} onChange={(e) => setVariant(i, { stock: Number(e.target.value) })} placeholder="Stock" className={`${inputCls} h-9`} />
              <button
                onClick={() => set({ variants: variants.filter((_, j) => j !== i) })}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50"
                aria-label="Remove variant"
              ><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
        {variants.length === 0 && <p className="text-xs text-slate-400">No variants yet — add at least one.</p>}
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
        <input type="checkbox" checked={draft.is_active ?? true} onChange={(e) => set({ is_active: e.target.checked })} className="w-4 h-4 accent-emerald-600" />
        Active (visible on storefront)
      </label>

      <div className="flex gap-3">
        <button onClick={onSave} className="h-10 px-6 rounded-lg bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition">Save Product</button>
        <button onClick={onCancel} className="h-10 px-6 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition">Cancel</button>
      </div>
    </div>
  );
}
