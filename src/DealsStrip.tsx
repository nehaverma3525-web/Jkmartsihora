import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Plus, Minus, Sparkles } from 'lucide-react';
import type { Product } from '@/services/storeService';
import { discountPercent, formatINR } from '@/services/storeService';
import ProductImage from './ProductImage';
import ScrollReveal from './ScrollReveal';

interface Props {
  products: Product[];
  onViewProduct: (p: Product) => void;
  onQuickAdd: (p: Product) => void;
  isDeal: (p: Product) => boolean;
  qtyInCart: (p: Product) => number;
}

export default function DealsStrip({ products, onViewProduct, onQuickAdd, isDeal, qtyInCart }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const deals = products.filter(isDeal).slice(0, 12);
  if (deals.length === 0) return null;

  const scroll = (dir: number) => scroller.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });

  return (
    <ScrollReveal className="max-w-7xl mx-auto px-4 pt-10" >
      <section id="deals">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-xl text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" /> Today's Super Savers
          </h2>
          <div className="flex gap-2">
            <button onClick={() => scroll(-1)} className="w-9 h-9 rounded-full border border-slate-200 bg-white text-slate-600 flex items-center justify-center hover:border-emerald-600 hover:text-emerald-700 active:scale-90 transition" aria-label="Scroll left"><ChevronLeft className="w-4.5 h-4.5" /></button>
            <button onClick={() => scroll(1)} className="w-9 h-9 rounded-full border border-slate-200 bg-white text-slate-600 flex items-center justify-center hover:border-emerald-600 hover:text-emerald-700 active:scale-90 transition" aria-label="Scroll right"><ChevronRight className="w-4.5 h-4.5" /></button>
          </div>
        </div>
        <div ref={scroller} className="flex gap-3 overflow-x-auto no-scrollbar snap-x pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {deals.map((p) => {
            const v = p.variants[0];
            if (!v) return null;
            const qty = qtyInCart(p);
            return (
              <div key={p.id} className="tilt-card snap-start shrink-0 w-40 sm:w-44 bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                <button onClick={() => onViewProduct(p)} className="relative block w-full aspect-square bg-slate-50">
                  <ProductImage src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-amber-500 text-white text-[10px] font-bold">{discountPercent(v)}% OFF</span>
                </button>
                <div className="p-2.5">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase truncate">{p.brand}</p>
                  <button onClick={() => onViewProduct(p)} className="block text-left text-xs font-medium text-slate-900 leading-snug line-clamp-2 min-h-8">{p.name}</button>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-sm font-bold text-slate-900">{formatINR(v.price)}</span>
                    {v.mrp > v.price && <span className="text-[10px] text-slate-400 line-through">{formatINR(v.mrp)}</span>}
                  </div>
                  {qty === 0 ? (
                    <button onClick={() => onQuickAdd(p)} className="w-full mt-2 h-8 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1 hover:bg-emerald-700 active:scale-95 transition-all">
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  ) : (
                    <div className="w-full mt-2 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-between px-0.5">
                      <button onClick={() => onQuickAdd(p)} className="w-8 h-full flex items-center justify-center hover:bg-white/10" aria-label="Decrease"><Minus className="w-3.5 h-3.5" /></button>
                      <span className="text-xs font-bold">{qty}</span>
                      <button onClick={() => onQuickAdd(p)} className="w-8 h-full flex items-center justify-center hover:bg-white/10" aria-label="Increase"><Plus className="w-3.5 h-3.5" /></button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </ScrollReveal>
  );
}
