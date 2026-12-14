import { useState } from 'react';
import { ShoppingBag, Trash2, X, Plus, Minus, Tag, Truck, Loader2, ArrowRight, PartyPopper } from 'lucide-react';
import type { Bill, CartLine, Coupon, Product, StoreSettings } from '@/services/storeService';
import { computeBill, formatINR } from '@/services/storeService';
import ProductImage from './ProductImage';

interface Props {
  open: boolean;
  lines: CartLine[];
  settings: StoreSettings;
  coupons: Coupon[];
  products: Product[];
  appliedCoupon: Coupon | null;
  onApplyCoupon: (c: Coupon | null) => void;
  onClose: () => void;
  onQty: (productId: string, weight: string, delta: number) => void;
  onRemove: (productId: string, weight: string) => void;
  onCheckout: () => void;
}

export default function CartDrawer({ open, lines, settings, coupons, products, appliedCoupon, onApplyCoupon, onClose, onQty, onRemove, onCheckout }: Props) {
  const [code, setCode] = useState('');
  const [couponError, setCouponError] = useState('');

  const subtotal = lines.reduce((s, l) => {
    const p = products.find((x) => x.id === l.productId);
    const v = p?.variants.find((vv) => vv.weight === l.weight) ?? p?.variants[0];
    return s + (v ? v.price * l.qty : 0);
  }, 0);
  const bill: Bill = computeBill(subtotal, appliedCoupon, settings);
  const toFree = settings.free_delivery_threshold - (subtotal - bill.couponDiscount);
  const progressPct = Math.min(100, Math.max(0, ((subtotal - bill.couponDiscount) / settings.free_delivery_threshold) * 100));

  const applyCoupon = () => {
    const c = coupons.find((x) => x.active && x.code === code.trim().toUpperCase());
    if (!c) { setCouponError('Invalid coupon code'); return; }
    if (subtotal < c.min_order) { setCouponError(`Minimum order ₹${c.min_order} required for ${c.code}`); return; }
    onApplyCoupon(c); setCouponError(''); setCode('');
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <aside className={`fixed top-0 right-0 h-full w-full max-w-md bg-slate-50 z-50 shadow-2xl flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        <header className="bg-white px-5 py-4 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-700" />
            <h2 className="font-bold text-slate-900">My Cart <span className="text-slate-400 font-medium text-sm">({lines.length} items)</span></h2>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500" aria-label="Close cart"><X className="w-5 h-5" /></button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* Free delivery progress */}
          <div className="bg-white rounded-xl border border-slate-100 p-3.5">
            <p className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-emerald-600" />
              {toFree > 0 ? <>Add {formatINR(toFree)} more for <b className="text-emerald-700">FREE delivery</b></> : <span className="text-emerald-700 font-bold">You've unlocked FREE delivery!</span>}
            </p>
            <div className="h-2 bg-slate-100 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          {lines.length === 0 && (
            <div className="text-center py-14">
              <ShoppingBag className="w-14 h-14 text-slate-200 mx-auto" />
              <p className="text-slate-400 font-medium mt-4">Your cart is empty</p>
              <button onClick={onClose} className="mt-4 px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700">Start Shopping</button>
            </div>
          )}

          {lines.map((l) => {
            const p = products.find((x) => x.id === l.productId);
            if (!p) return null;
            const v = p.variants.find((vv) => vv.weight === l.weight) ?? p.variants[0];
            if (!v) return null;
            return (
              <div key={`${l.productId}-${l.weight}`} className="bg-white rounded-xl border border-slate-100 p-3 flex gap-3">
                <ProductImage src={p.image_url} alt={p.name} className="w-16 h-16 rounded-lg object-cover shrink-0 bg-slate-50" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 leading-snug line-clamp-1">{p.name}</p>
                  <p className="text-xs text-slate-400">{v.weight}</p>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-sm font-bold text-slate-900">{formatINR(v.price * l.qty)}</p>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center rounded-lg border border-emerald-600 bg-emerald-700 text-white h-8">
                        <button onClick={() => onQty(l.productId, l.weight, -1)} className="w-8 h-full flex items-center justify-center hover:bg-white/10" aria-label="Decrease"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="text-xs font-bold w-6 text-center">{l.qty}</span>
                        <button onClick={() => onQty(l.productId, l.weight, 1)} className="w-8 h-full flex items-center justify-center hover:bg-white/10" aria-label="Increase"><Plus className="w-3.5 h-3.5" /></button>
                      </div>
                      <button onClick={() => { onRemove(l.productId, l.weight); }} className="text-slate-300 hover:text-red-500 transition-colors" aria-label="Remove"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {lines.length > 0 && (
          <footer className="bg-white border-t border-slate-100 p-4 space-y-3">
            {/* Coupon box */}
            <div>
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                  <p className="text-xs text-emerald-800 flex items-center gap-1.5 font-semibold"><PartyPopper className="w-4 h-4" /> {appliedCoupon.code} applied — you saved {formatINR(bill.couponDiscount)}</p>
                  <button onClick={() => { onApplyCoupon(null); setCode(''); }} className="text-emerald-700 hover:text-red-600" aria-label="Remove coupon"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <div className="flex-1 flex items-center gap-2 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 focus-within:ring-2 focus-within:ring-emerald-500">
                      <Tag className="w-4 h-4 text-slate-400" />
                      <input value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setCouponError(''); }} placeholder="Coupon code (JK10, SAVE50)" className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" />
                    </div>
                    <button onClick={applyCoupon} className="px-4 h-10 rounded-xl border-2 border-emerald-600 text-emerald-700 text-sm font-bold hover:bg-emerald-50 active:scale-95 transition">Apply</button>
                  </div>
                  {couponError && <p className="text-xs text-red-600 mt-1.5">{couponError}</p>}
                </>
              )}
            </div>

            {/* Bill */}
            <div className="text-sm space-y-1.5 border-t border-dashed border-slate-200 pt-3">
              <div className="flex justify-between text-slate-600"><span>Subtotal</span><span className="font-semibold text-slate-900">{formatINR(bill.subtotal)}</span></div>
              {bill.couponDiscount > 0 && <div className="flex justify-between text-emerald-700"><span>Coupon ({appliedCoupon?.code})</span><span className="font-semibold">− {formatINR(bill.couponDiscount)}</span></div>}
              <div className="flex justify-between text-slate-600"><span>Delivery</span><span className={`font-semibold ${bill.deliveryCharge === 0 ? 'text-emerald-700' : 'text-slate-900'}`}>{bill.deliveryCharge === 0 ? 'FREE' : formatINR(bill.deliveryCharge)}</span></div>
              {bill.gstAmount > 0 && <div className="flex justify-between text-slate-600"><span>GST / Handling ({settings.gst_percent}%)</span><span className="font-semibold text-slate-900">{formatINR(bill.gstAmount)}</span></div>}
              <div className="flex justify-between font-bold text-base text-slate-900 pt-2 border-t border-slate-200"><span>Grand Total</span><span>{formatINR(bill.total)}</span></div>
            </div>

            <button onClick={onCheckout} className="w-full h-12 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 active:scale-[0.98] transition-all">
              Proceed to Checkout <ArrowRight className="w-4.5 h-4.5" />
            </button>
          </footer>
        )}
      </aside>
    </>
  );
}
