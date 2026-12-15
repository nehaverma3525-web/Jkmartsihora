import type { Category } from '@/services/storeService';
import ProductImage from './ProductImage';

interface Props {
  categories: Category[];
  selected: string | null;
  onSelect: (id: string | null) => void;
  counts: Record<string, number>;
}

export default function CategoryGrid({ categories, selected, onSelect, counts }: Props) {
  return (
    <section className="max-w-7xl mx-auto px-4 pt-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-xl text-slate-900">Shop by Category</h2>
        {selected && (
          <button onClick={() => onSelect(null)} className="text-sm font-semibold text-emerald-700 hover:underline">
            Clear filter
          </button>
        )}
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <button
          onClick={() => onSelect(null)}
          className={`group rounded-xl bg-white border-2 p-2.5 flex flex-col items-center gap-2 transition-all hover:shadow-md active:scale-95 ${
            !selected ? 'border-emerald-600 shadow-md' : 'border-slate-100'
          }`}
        >
          <span className="w-full aspect-square rounded-lg bg-gradient-to-br from-emerald-100 to-emerald-50 flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-8 h-8 text-emerald-700" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 10h16M4 14h16M4 18h10" strokeLinecap="round" />
            </svg>
          </span>
          <span className={`text-xs font-medium text-center leading-tight ${!selected ? 'text-emerald-700' : 'text-slate-700'}`}>
            All
          </span>
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => onSelect(c.id)}
            className={`group rounded-xl bg-white border-2 p-2.5 flex flex-col items-center gap-2 transition-all hover:shadow-md active:scale-95 ${
              selected === c.id ? 'border-emerald-600 shadow-md' : 'border-slate-100'
            }`}
          >
            <span className="w-full aspect-square rounded-lg overflow-hidden bg-slate-50">
              <ProductImage
                src={c.image_url}
                alt={c.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </span>
            <span className={`text-xs font-medium text-center leading-tight ${selected === c.id ? 'text-emerald-700' : 'text-slate-700'}`}>
              {c.name}
              {counts[c.id] > 0 && <span className="text-slate-400 font-normal"> ({counts[c.id]})</span>}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
