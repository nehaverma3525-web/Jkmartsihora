import { useState } from 'react';
import { PackageSearch, Search, Check, Circle, X } from 'lucide-react';
import type { Order, StoreSettings } from '@/services/storeService';
import { STATUS_FLOW, formatINR, orderStepIndex } from '@/services/storeService';
import ScrollReveal from './ScrollReveal';

interface Props {
  settings: StoreSettings;
  findOrder: (query: string) => Promise<Order | undefined>;
}

export default function TrackOrderSection({ settings, findOrder }: Props) {
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);

  const track = async () => {
    if (!query.trim()) return;
    setBusy(true);
    try {
      const found = await findOrder(query);
      setOrder(found ?? null);
      setNotFound(!found);
    } finally {
      setBusy(false);
    }
  };

  const stepIdx = order ? orderStepIndex(order.status) : -1;
  const cancelled = order?.status === 'Cancelled';
  const stepIcons = [Search, Check, Circle, Check];

  return (
    <ScrollReveal className="max-w-7xl mx-auto px-4 pt-12">
      <section id="track" className="rounded-2xl bg-emerald-900 relative overflow-hidden">
        <div className="absolute -top-16 right-10 w-64 h-64 rounded-full bg-amber-400/10 blur-[90px]" />
        <div className="relative p-6 sm:p-10">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center"><PackageSearch className="w-5.5 h-5.5 text-amber-300" /></span>
            <div>
              <h2 className="font-bold text-2xl text-white">Track Your Order Live</h2>
              <p className="text-emerald-100/70 text-sm">Enter your Order ID or 10-digit mobile number for real-time delivery status.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 mt-6 max-w-xl">
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setNotFound(false); }}
              onKeyDown={(e) => e.key === 'Enter' && track()}
              placeholder="e.g. JKM-2026-1234 or 9977387746"
              className="flex-1 h-11 px-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/40 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <button onClick={track} disabled={busy} className="h-11 px-6 rounded-xl bg-amber-400 text-slate-900 font-bold text-sm hover:bg-amber-300 active:scale-95 transition disabled:opacity-60">
              {busy ? 'Checking...' : 'Track Order'}
            </button>
          </div>

          {notFound && (
            <p className="mt-4 text-sm text-amber-200 flex items-center gap-1.5">
              <X className="w-4 h-4" /> No order found for "{query}". Please check the Order ID or mobile number.
            </p>
          )}

          {order && (
            <div className="mt-6 rounded-2xl bg-white p-5 sm:p-6 max-w-2xl animate-fade-up">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <p className="font-mono font-bold text-lg text-slate-900">{order.order_code}</p>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${cancelled ? 'bg-red-100 text-red-700' : order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {order.status}
                </span>
              </div>

              {cancelled ? (
                <p className="mt-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                  This order was cancelled. Contact the store at {settings.phone} for details.
                </p>
              ) : (
                <div className="mt-5 flex items-start">
                  {STATUS_FLOW.map((step, i) => {
                    const done = i <= stepIdx;
                    const Icon = stepIcons[i];
                    const last = i === STATUS_FLOW.length - 1;
                    return (
                      <div key={step} className="flex-1 flex flex-col items-center relative">
                        {!last && <div className={`absolute top-4.5 left-1/2 w-full h-0.5 ${i < stepIdx ? 'bg-emerald-500' : 'bg-slate-200'}`} style={{ top: 18 }} />}
                        <div className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center border-2 ${done ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-200 text-slate-300'}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className={`mt-1.5 text-[10px] sm:text-xs font-semibold text-center ${done ? 'text-emerald-700' : 'text-slate-400'}`}>{step}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-slate-100 text-sm space-y-1">
                {order.items.map((it, i) => (
                  <div key={i} className="flex justify-between text-slate-600">
                    <span>{it.name} ({it.weight}) × {it.qty}</span>
                    <span className="font-semibold text-slate-900">{formatINR(it.price * it.qty)}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold text-slate-900 pt-2 border-t border-dashed border-slate-200">
                  <span>Grand Total ({order.payment_mode === 'COD' ? 'COD' : order.payment_mode === 'UPI' ? 'UPI' : 'WhatsApp'})</span>
                  <span>{formatINR(order.total_amount)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </ScrollReveal>
  );
}
