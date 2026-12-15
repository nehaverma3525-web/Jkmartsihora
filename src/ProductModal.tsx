import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Product, Variant } from '@/services/storeService';
import { discountPercent, formatINR, variantStatus } from '@/services/storeService';
import ProductImage from './ProductImage';

interface Props {
  product: Product;
  onClose: () => void;
  onAdd: (p: Product, v: Variant, qty: number) => void;
  qtyInCart: (productId: string, weight: string) => number;
}

export default function ProductModal({ product: p, onClose, onAdd, qtyInCart }: Props) {
  const [vi, setVi] = useState(0);
  const v = p.variants[vi] ?? p.variants[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!v) return null;
  const off = discountPercent(v);
  const status = variantStatus(v);
  const out = status === 'Out of Stock';
  const qty = qtyInCart(p.id, v.weight);
  const expiry = p.expiry_date ? new Date(p.expiry_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-3xl max-h-[92vh] sm:max-h-[88vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-2xl animate-fade-up">
        <button onClick={onClose} className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white shadow flex items-center justify-center text-slate-600 hover:bg-slate-100" aria-label="Close">
          <X className="w-5 h-5" />
        </button>
        <div className="grid sm:grid-cols-2 gap-6 p-5 sm:p-7">
          <div className="relative rounded-xl overflow-hidden bg-slate-50 aspect-square self-start">
            <ProductImage src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
            {off > 0 && !out && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-bold">{off}% OFF</span>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{p.brand}</p>
            <h2 className="text-xl font-bold text-slate-900 mt-1 leading-snug">{p.name}</h2>

            {p.variants.length > 1 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {p.variants.map((vr, i) => (
                  <button
                    key={vr.weight}
                    onClick={() => setVi(i)}
                    className={`px-3 py-1 rounded-lg border text-xs font-semibold transition ${
                      i === vi ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {vr.weight}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-baseline gap-2 mt-4">
              <span className="text-3xl font-bold text-slate-900">{formatINR(v.price)}</span>
              {v.mrp > v.price && <span className="text-lg text-slate-400 line-through">{formatINR(v.mrp)}</span>}
              {v.mrp > v.price && (
                <span className="text-sm font-bold text-emerald-700">
                  {off}% off · Save {formatINR(v.mrp - v.price)}
                </span>
              )}
            </div>
            <p className={`text-sm font-semibold mt-1 ${out ? 'text-red-600' : status === 'Low Stock' ? 'text-amber-600' : 'text-emerald-700'}`}>
              {status}
            </p>

            <p className="text-sm text-slate-600 mt-3 leading-relaxed">{p.description}</p>

            <div className="mt-4 rounded-xl border border-slate-200 divide-y divide-slate-100 text-sm">
              <div className="flex justify-between px-4 py-2"><span className="text-slate-500">Net Weight</span><span className="font-semibold text-slate-900">{v.weight}</span></div>
              <div className="flex justify-between px-4 py-2"><span className="text-slate-500">Expiry / Best Before</span><span className="font-semibold text-slate-900">{expiry}</span></div>
              <div className="flex justify-between px-4 py-2"><span className="text-slate-500">Stock</span><span className="font-semibold text-slate-900">{v.stock} units</span></div>
              <div className="flex justify-between px-4 py-2"><span className="text-slate-500">Brand</span><span className="font-semibold text-slate-900">{p.brand || '—'}</span></div>
            </div>

            <div className="mt-5">
              {out ? (
                <button disabled className="w-full h-11 rounded-lg bg-slate-100 text-slate-400 font-bold cursor-not-allowed">Out of Stock</button>
              ) : qty === 0 ? (
                <button onClick={() => onAdd(p, v, 1)} className="w-full h-11 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 active:scale-[0.98] transition-all">
                  Add to Cart
                </button>
              ) : (
                <div className="w-full h-11 rounded-lg bg-emerald-700 text-white flex items-center justify-between px-2">
                  <button onClick={() => onAdd(p, v, qty - 1)} className="w-11 h-full rounded flex items-center justify-center hover:bg-white/10 font-bold text-lg" aria-label="Decrease">−</button>
                  <span className="font-bold">{qty} in cart</span>
                  <button onClick={() => onAdd(p, v, qty + 1)} className="w-11 h-full rounded flex items-center justify-center hover:bg-white/10 font-bold text-lg" aria-label="Increase">+</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
