import { useState } from 'react';
import { Ticket, Plus, Pencil, Trash2, X, Percent, IndianRupee } from 'lucide-react';
import type { Coupon } from '@/services/storeService';
import { formatINR } from '@/services/storeService';

interface Props {
  coupons: Coupon[];
  run: (fn: () => Promise<unknown>) => Promise<void>;
  saveCoupon: (c: Partial<Coupon> & { code: string }) => Promise<void>;
  deleteCoupon: (id: string) => Promise<void>;
}

const inputCls = 'w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600';

export default function CouponsTab({ coupons, run, saveCoupon, deleteCoupon }: Props) {
  const [edit, setEdit] = useState<Partial<Coupon> | null>(null);

  return (
    <div>
      {edit ? (
        <div className="max-w-lg bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg text-slate-900">{edit.id ? 'Edit Coupon' : 'New Coupon'}</h2>
            <button onClick={() => setEdit(null)} className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500" aria-label="Cancel"><X className="w-4 h-4" /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Coupon Code *</label>
              <input value={edit.code ?? ''} onChange={(e) => setEdit({ ...edit, code: e.target.value.toUpperCase() })} placeholder="e.g. DIWALI20" className={`${inputCls} font-mono uppercase`} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Type</label>
              <select value={edit.type ?? 'percent'} onChange={(e) => setEdit({ ...edit, type: e.target.value as Coupon['type'] })} className={inputCls}>
                <option value="percent">Percent % off</option>
                <option value="flat">Flat ₹ off</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Discount Value *</label>
              <input type="number" value={edit.value ?? ''} onChange={(e) => setEdit({ ...edit, value: Number(e.target.value) })} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Minimum Order (₹)</label>
              <input type="number" value={edit.min_order ?? 0} onChange={(e) => setEdit({ ...edit, min_order: Number(e.target.value) })} className={inputCls} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input type="checkbox" checked={edit.active ?? true} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} className="w-4 h-4 accent-emerald-600" />
            Active (usable at checkout)
          </label>
          <div className="flex gap-3">
            <button
              onClick={() => run(async () => {
                if (!edit.code?.trim() || !edit.value) return window.alert('Coupon code and discount value are required.');
                await saveCoupon({ ...edit, code: edit.code.trim() });
                setEdit(null);
              })}
              className="h-10 px-6 rounded-lg bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition"
            >
              Save Coupon
            </button>
            <button onClick={() => setEdit(null)} className="h-10 px-6 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition">Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4">
            <h1 className="font-bold text-2xl text-slate-900">Coupons</h1>
            <button
              onClick={() => setEdit({ code: '', type: 'percent', value: 10, min_order: 0, active: true })}
              className="h-10 px-4 rounded-lg bg-emerald-600 text-white text-sm font-bold flex items-center gap-1.5 hover:bg-emerald-700 transition"
            >
              <Plus className="w-4 h-4" /> Add Coupon
            </button>
          </div>
          {coupons.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-400 flex flex-col items-center">
              <Ticket className="w-10 h-10 text-slate-200" /> No coupons yet.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {coupons.map((c) => (
                <div key={c.id} className={`bg-white rounded-xl border p-4 flex items-center gap-3.5 ${c.active ? 'border-emerald-200' : 'border-slate-200 opacity-70'}`}>
                  <span className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${c.type === 'percent' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-700'}`}>
                    {c.type === 'percent' ? <Percent className="w-5 h-5" /> : <IndianRupee className="w-5 h-5" />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-mono font-bold text-slate-900">{c.code}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {c.type === 'percent' ? `${c.value}% off` : `${formatINR(c.value)} off`} · min order {formatINR(c.min_order)}
                    </p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${c.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {c.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => setEdit(c)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-emerald-700 hover:bg-emerald-50" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
                    <button
                      onClick={() => { if (window.confirm(`Delete coupon "${c.code}"?`)) run(() => deleteCoupon(c.id)); }}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50"
                      aria-label="Delete"
                    ><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
