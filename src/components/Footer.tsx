import { MessageCircle } from 'lucide-react';
import type { Category, StoreSettings } from '@/services/storeService';

interface Props {
  settings: StoreSettings;
  categories: Category[];
  onNavigate: (section: 'home' | 'categories' | 'deals' | 'track' | 'contact') => void;
  onSelectCategory: (id: string) => void;
}

export default function Footer({ settings, categories, onNavigate, onSelectCategory }: Props) {
  const links: Array<{ label: string; id: 'home' | 'categories' | 'deals' | 'track' | 'contact' }> = [
    { label: 'Home', id: 'home' },
    { label: 'Shop Categories', id: 'categories' },
    { label: "Today's Deals", id: 'deals' },
    { label: 'Track Order', id: 'track' },
    { label: 'Contact Us', id: 'contact' },
  ];
  return (
    <footer className="bg-slate-900 text-white/60 mt-14">
      <div className="max-w-7xl mx-auto px-4 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-sm">JK</span>
            <span className="font-bold text-white text-lg">{settings.store_name}</span>
          </div>
          <p className="text-sm mt-3 leading-relaxed">{settings.tagline}. Fresh stock, honest prices and doorstep delivery across {settings.city}.</p>
          <p className="text-xs mt-3 text-white/40">{settings.announcement}</p>
        </div>
        <div>
          <p className="font-bold text-white text-sm mb-3">Quick Links</p>
          <ul className="space-y-2 text-sm">
            {links.map((l) => (
              <li key={l.id}><button onClick={() => onNavigate(l.id)} className="hover:text-amber-300 transition-colors">{l.label}</button></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-bold text-white text-sm mb-3">Categories</p>
          <ul className="space-y-2 text-sm">
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}><button onClick={() => onSelectCategory(c.id)} className="hover:text-amber-300 transition-colors">{c.name}</button></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-bold text-white text-sm mb-3">Visit Us</p>
          <p className="text-sm">{settings.address}</p>
          <p className="text-sm mt-2">{settings.city} - {settings.pin}</p>
          <p className="text-sm mt-2">{settings.phone}</p>
          <p className="text-sm mt-2">{settings.open_hours}</p>
          <div className="mt-4 text-xs text-white/40 space-y-1">
            <p>Delivery charge: ₹{settings.delivery_charge} · FREE above ₹{settings.free_delivery_threshold}</p>
            {settings.gst_percent > 0 && <p>GST/Handling: {settings.gst_percent}% at checkout</p>}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 text-center text-xs text-white/40">
          © {new Date().getFullYear()} {settings.store_name}, {settings.city}. All rights reserved.
        </div>
      </div>
      {/* Floating WhatsApp */}
      <a
        href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-5 right-5 z-30 w-14 h-14 rounded-full bg-green-500 text-white flex items-center justify-center shadow-xl shadow-green-500/30 hover:bg-green-600 hover:scale-105 active:scale-95 transition-all"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="w-7 h-7" />
      </a>
    </footer>
  );
}
