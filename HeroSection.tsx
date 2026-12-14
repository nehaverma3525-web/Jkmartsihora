import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, ArrowRight, BadgePercent } from 'lucide-react';
import type { Product, StoreSettings } from '@/services/storeService';
import { discountPercent, formatINR } from '@/services/storeService';
import ProductImage from './ProductImage';

interface Props {
  settings: StoreSettings;
  featured: Product[];
  onViewProduct: (p: Product) => void;
  onShopNow: () => void;
}

export default function HeroSection({ settings, featured, onViewProduct, onShopNow }: Props) {
  const [idx, setIdx] = useState(0);
  const banner = settings.banners[idx % Math.max(settings.banners.length, 1)] ?? { title: settings.store_name, subtitle: settings.tagline, image_url: '', badge: '' };
  const product = featured[idx % Math.max(featured.length, 1)];

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => i + 1), 5500);
    return () => clearInterval(t);
  }, []);

  const slides = Math.max(settings.banners.length, 1);
  const hasProduct = Boolean(product);
  const variant = product?.variants[0];

  return (
    <section className="max-w-7xl mx-auto px-4 pt-5">
      <div className={`grid gap-4 ${hasProduct ? 'lg:grid-cols-[1fr_360px]' : ''}`}>
        {/* Banner slider */}
        <div className="relative h-52 sm:h-64 lg:h-72 rounded-2xl overflow-hidden bg-emerald-900 group">
          {banner.image_url && (
            <ProductImage src={banner.image_url} alt={banner.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/85 via-emerald-950/50 to-transparent" />
          <div className="relative h-full flex flex-col justify-center px-6 sm:px-10 max-w-xl">
            {banner.badge && (
              <span className="inline-flex w-fit px-3 py-1 rounded-full bg-amber-400 text-slate-900 text-xs font-bold mb-3">{banner.badge}</span>
            )}
            <h1 className="font-bold text-white text-2xl sm:text-4xl leading-tight">{banner.title}</h1>
            <p className="text-emerald-100/90 text-sm sm:text-base mt-2">{banner.subtitle}</p>
            <button
              onClick={onShopNow}
              className="mt-5 w-fit h-11 px-6 rounded-xl bg-emerald-600 text-white font-bold text-sm flex items-center gap-2 hover:bg-emerald-500 active:scale-95 transition-all"
            >
              Shop Now <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          {slides > 1 && (
            <>
              <button onClick={() => setIdx((idx - 1 + slides) % slides)} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-slate-800 items-center justify-center hover:bg-white active:scale-90 transition hidden sm:flex" aria-label="Previous banner"><ChevronLeft className="w-5 h-5" /></button>
              <button onClick={() => setIdx((idx + 1) % slides)} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-slate-800 items-center justify-center hover:bg-white active:scale-90 transition hidden sm:flex" aria-label="Next banner"><ChevronRight className="w-5 h-5" /></button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {Array.from({ length: slides }).map((_, i) => (
                  <button key={i} onClick={() => setIdx(i)} aria-label={`Slide ${i + 1}`} className={`h-1.5 rounded-full transition-all ${i === idx % slides ? 'w-6 bg-white' : 'w-2 bg-white/50'}`} />
                ))}
              </div>
            </>
          )}
        </div>

        {/* 3D featured product card */}
        {hasProduct && variant && (
          <div className="relative rounded-2xl bg-white border border-slate-200 shadow-lg p-5 flex flex-col perspective-1000 overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-emerald-50 pointer-events-none" />
            <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide flex items-center gap-1.5">
              <BadgePercent className="w-4 h-4" /> Featured Deal
            </p>
            <button onClick={() => onViewProduct(product)} className="mt-3 rounded-xl overflow-hidden bg-slate-50 aspect-[4/3] preserve-3d tilt-card">
              <ProductImage src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
            </button>
            <p className="text-[11px] font-semibold text-slate-400 uppercase mt-3">{product.brand}</p>
            <p className="font-bold text-slate-900 leading-snug line-clamp-2">{product.name}</p>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="text-2xl font-bold text-slate-900">{formatINR(variant.price)}</span>
              {variant.mrp > variant.price && <span className="text-sm text-slate-400 line-through">{formatINR(variant.mrp)}</span>}
              {variant.mrp > variant.price && (
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-bold">{discountPercent(variant)}% OFF</span>
              )}
            </div>
            {variant.mrp > variant.price && <p className="text-xs font-semibold text-emerald-700 mt-0.5">You save {formatINR(variant.mrp - variant.price)}</p>}
            <div className="flex gap-2 mt-4">
              <button onClick={() => onViewProduct(product)} className="flex-1 h-10 rounded-lg border border-emerald-600 text-emerald-700 text-sm font-bold flex items-center justify-center gap-1.5 hover:bg-emerald-50 active:scale-95 transition-all">
                <Eye className="w-4 h-4" /> View Details &amp; Buy
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
