import { ShieldCheck, Truck, Tag, PackageSearch } from 'lucide-react';
import type { StoreSettings } from '@/services/storeService';
import { formatINR } from '@/services/storeService';
import ScrollReveal from './ScrollReveal';

export default function TrustBadges({ settings }: { settings: StoreSettings }) {
  const badges = [
    { icon: <ShieldCheck className="w-5 h-5" />, title: '100% Genuine', sub: 'Sealed & branded packs' },
    { icon: <Truck className="w-5 h-5" />, title: 'Free Delivery', sub: `Orders above ${formatINR(settings.free_delivery_threshold)}` },
    { icon: <Tag className="w-5 h-5" />, title: 'Wholesale Rates', sub: `Best daily prices in ${settings.city}` },
    { icon: <PackageSearch className="w-5 h-5" />, title: 'Live Order Tracking', sub: 'Real-time delivery updates' },
  ];
  return (
    <ScrollReveal className="max-w-7xl mx-auto px-4 pt-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {badges.map((b) => (
          <div key={b.title} className="tilt-card bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex items-start gap-3">
            <span className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">{b.icon}</span>
            <div>
              <p className="font-bold text-sm text-slate-900">{b.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{b.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </ScrollReveal>
  );
}
