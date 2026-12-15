import { X, MessageCircle, CheckCircle2, PackageSearch, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import type { Order, StoreSettings } from '@/services/storeService';
import { buildVerificationMessage, formatINR, openWhatsApp } from '@/services/storeService';

interface Props {
  order: Order;
  settings: StoreSettings;
  onTrack: () => void;
  onClose: () => void;
}

export default function OrderVerificationModal({ order, settings, onTrack, onClose }: Props) {
  const [copied, setCopied] = useState(false);
  const send = () => openWhatsApp(settings.whatsapp, buildVerificationMessage(order, settings));

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md p-6 sm:p-8 relative animate-pop-in max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400" aria-label="Close"><X className="w-5 h-5" /></button>

        <div className="text-center">
          <span className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </span>
          <h2 className="font-bold text-2xl text-slate-900 mt-4">Order Placed!</h2>
          <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
            Thank you, <b className="text-slate-700">{order.customer_name}</b>. Your order has been saved with status{' '}
            <span className="font-bold text-amber-600">Pending Verification</span>.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 bg-slate-100 rounded-xl px-4 py-2.5">
            <span className="font-mono font-bold text-lg text-slate-900">{order.order_code}</span>
            <button
              onClick={() => { navigator.clipboard?.writeText(order.order_code); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
              className="text-slate-400 hover:text-emerald-700 transition-colors"
              aria-label="Copy Order ID"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-2">Save this Order ID to track your delivery anytime.</p>
        </div>

        <div className="mt-6 rounded-xl bg-amber-50 border border-amber-200 p-4">
          <p className="text-sm text-amber-900 font-semibold flex items-center gap-2">
            <MessageCircle className="w-4 h-4 shrink-0" /> One more step: confirm on WhatsApp
          </p>
          <p className="text-xs text-amber-800/80 mt-1.5 leading-relaxed">
            A WhatsApp message with your order details should have opened automatically. If it didn't, tap the button below to send it — our team verifies and confirms every order within minutes.
          </p>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            onClick={send}
            className="w-full h-12 rounded-xl bg-green-500 text-white font-bold flex items-center justify-center gap-2 hover:bg-green-600 active:scale-[0.98] transition-all"
          >
            <MessageCircle className="w-5 h-5" /> Send Verification Message on WhatsApp
          </button>
          <button
            onClick={onTrack}
            className="w-full h-12 rounded-xl border-2 border-emerald-600 text-emerald-700 font-bold flex items-center justify-center gap-2 hover:bg-emerald-50 active:scale-[0.98] transition-all"
          >
            <PackageSearch className="w-5 h-5" /> Track Order
          </button>
        </div>

        <p className="text-center text-xs text-slate-400 mt-5">
          {formatINR(order.total_amount)} · {order.payment_mode === 'COD' ? 'Cash on Delivery' : order.payment_mode === 'UPI' ? 'UPI Payment' : 'WhatsApp Order'}
        </p>
      </div>
    </div>
  );
}
