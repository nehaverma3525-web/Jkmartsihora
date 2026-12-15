import { useState } from 'react';
import type { Product, Variant } from '@/services/storeService';
import { discountPercent, formatINR, variantStatus } from '@/services/storeService';
import ProductImage from './ProductImage';

interface Props {
  product: Product;
  onOpenDetails: (p: Product) => void;
  onAdd: (p: Product, v: Variant, qty: number) => void;
  qtyInCart: (productId: string, weight: string) => number;
}

export default function ProductCard({ product: p, onOpenDetails, onAdd, qtyInCart }: Props) {
  const v0 = p.variants[0];
  const [vi, setVi] = useState(0);
  const v = p.variants[vi] ?? v0;
  if (!v) return null;

  const off = discountPercent(v);
  const status = variantStatus(v);
  const out = status === 'Out of Stock';
  const qty = qtyInCart(p.id, v.weight);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3 flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group">
      <button onClick={() => onOpenDetails(p)} className="relative rounded-lg overflow-hidden bg-slate-50 aspect-square">
        <ProductImage
          src={p.image_url}
          alt={p.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {off > 0 && !out && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-emerald-600 text-white text-[11px] font-bold">
            {off}% OFF
          </span>
        )}
        {out && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-red-600 text-white text-[11px] font-bold">
            Out of Stock
          </span>
        )}
      </button>

      <div className="mt-2.5 flex-1 flex flex-col">
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide truncate">{p.brand}</p>
        <button onClick={() => onOpenDetails(p)} className="text-left text-sm font-medium text-slate-900 leading-snug line-clamp-2 mt-0.5 hover:text-emerald-700">
          {p.name}
        </button>

        {/* Variant selector */}
        {p.variants.length > 1 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {p.variants.map((vr, i) => (
              <button
                key={vr.weight}
                onClick={() => setVi(i)}
                className={`px-2 py-0.5 rounded border text-[11px] font-medium transition ${
                  i === vi ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {vr.weight}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-baseline gap-1.5 mt-2">
          <span className="text-base font-bold text-slate-900">{formatINR(v.price)}</span>
          {v.mrp > v.price && <span className="text-xs text-slate-400 line-through">{formatINR(v.mrp)}</span>}
          {v.mrp > v.price && <span className="text-[11px] font-bold text-emerald-700">{off}% off</span>}
        </div>
        <p className={`text-[11px] font-semibold mt-0.5 ${out ? 'text-red-600' : status === 'Low Stock' ? 'text-amber-600' : 'text-emerald-700'}`}>
          {status}
        </p>

        <div className="mt-2.5">
          {out ? (
            <button disabled className="w-full h-9 rounded-lg bg-slate-100 text-slate-400 text-sm font-semibold cursor-not-allowed">
              Out of Stock
            </button>
          ) : qty === 0 ? (
            <button
              onClick={() => onAdd(p, v, 1)}
              className="w-full h-9 rounded-lg bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 active:scale-95 transition-all"
            >
              Add to Cart
            </button>
          ) : (
            <div className="w-full h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-between px-1">
              <button onClick={() => onAdd(p, v, qty - 1)} className="w-9 h-full rounded flex items-center justify-center hover:bg-white/10 font-bold" aria-label="Decrease">−</button>
              <span className="text-sm font-bold">{qty}</span>
              <button onClick={() => onAdd(p, v, qty + 1)} className="w-9 h-full rounded flex items-center justify-center hover:bg-white/10 font-bold" aria-label="Increase">+</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
