import { useEffect, useState } from 'react';
import { Search, ShoppingCart, Menu, X, Megaphone, Home, Tags, Sparkles, PackageSearch, Phone } from 'lucide-react';
import type { Category, StoreSettings } from '@/services/storeService';
import ProductImage from './ProductImage';

interface Props {
  settings: StoreSettings;
  categories: Category[];
  cartCount: number;
  searchQuery: string;
  onSearch: (q: string) => void;
  onOpenCart: () => void;
  onNavigate: (section: 'home' | 'categories' | 'deals' | 'track' | 'contact') => void;
}

const NAV: Array<{ id: 'home' | 'categories' | 'deals' | 'track' | 'contact'; label: string; icon: React.ReactNode }> = [
  { id: 'home', label: 'Home', icon: <Home className="w-4.5 h-4.5" /> },
  { id: 'categories', label: 'Shop Categories', icon: <Tags className="w-4.5 h-4.5" /> },
  { id: 'deals', label: "Today's Deals", icon: <Sparkles className="w-4.5 h-4.5" /> },
  { id: 'track', label: 'Track Order', icon: <PackageSearch className="w-4.5 h-4.5" /> },
  { id: 'contact', label: 'Contact Us', icon: <Phone className="w-4.5 h-4.5" /> },
];

export default function Header({ settings, cartCount, searchQuery, onSearch, onOpenCart, onNavigate }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  return (
    <>
      {/* Announcement strip */}
      <div className="bg-emerald-900 text-white">
        <div className="max-w-7xl mx-auto px-4 h-9 flex items-center justify-center gap-2 text-xs sm:text-[13px] font-medium">
          <Megaphone className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="truncate">{settings.announcement}</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-2 sm:gap-3">
          <button onClick={() => setDrawerOpen(true)} className="lg:hidden w-10 h-10 -ml-2 rounded-lg flex items-center justify-center text-slate-700 hover:bg-slate-100" aria-label="Open menu">
            <Menu className="w-6 h-6" />
          </button>

          <button onClick={() => onNavigate('home')} className="flex items-center gap-2 shrink-0">
            {settings.logo_url ? (
              <ProductImage src={settings.logo_url} alt={settings.store_name} className="w-9 h-9 rounded-lg object-cover" />
            ) : (
              <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white font-bold text-sm">JK</span>
            )}
            <span className="font-bold text-base sm:text-lg text-slate-900 hidden min-[420px]:block">{settings.store_name}</span>
          </button>

          <div className="relative flex-1 max-w-2xl mx-1 sm:mx-3">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={searchQuery}
              onChange={(e) => onSearch(e.target.value)}
              placeholder='Search "atta", "oil", "milk", "dal"...'
              className="w-full h-10 pl-10 pr-4 rounded-lg bg-slate-100 border border-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white focus:border-emerald-600 transition"
            />
          </div>

          <button
            onClick={onOpenCart}
            className="relative flex items-center gap-2 h-10 px-3 sm:px-4 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 active:scale-95 transition-all shrink-0"
          >
            <ShoppingCart className="w-4.5 h-4.5" strokeWidth={2.2} />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-amber-500 text-white text-[11px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Slide-out nav drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-in" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-white shadow-2xl flex flex-col animate-slide-in-left">
            <div className="flex items-center justify-between px-4 h-16 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-xs">JK</span>
                <span className="font-bold text-slate-900">{settings.store_name}</span>
              </div>
              <button onClick={() => setDrawerOpen(false)} className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500" aria-label="Close menu">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-3 space-y-1">
              {NAV.map((n) => (
                <button
                  key={n.id}
                  onClick={() => { onNavigate(n.id); setDrawerOpen(false); }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-slate-700 text-sm font-semibold hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                >
                  {n.icon} {n.label}
                </button>
              ))}
            </nav>
            <div className="mt-auto p-4 border-t border-slate-100 text-xs text-slate-400">
              <p className="font-semibold text-slate-600">{settings.store_name}</p>
              <p className="mt-1">{settings.address}</p>
              <p className="mt-1">{settings.open_hours}</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
