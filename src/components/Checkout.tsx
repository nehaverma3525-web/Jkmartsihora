import { useState } from 'react';
import { ArrowLeft, Banknote, QrCode, MessageCircle, ShieldCheck, Copy, Loader2, MapPin } from 'lucide-react';
import type { Bill, CartLine, Coupon, Order, Product, StoreSettings } from '@/services/storeService';
import { buildUpiUri, computeBill, formatINR, openWhatsApp } from '@/services/storeService';

interface Props {
  lines: CartLine[];
  products: Product[];
  coupons: Coupon[];
  settings: StoreSettings;
  couponCode: string | null;
  onBack: () => void;
  onPlaced: (order: Order) => void;
  onPlace: (order: Omit<Order, 'id' | 'created_at'>) => Promise<Order>;
}

type PayMode = 'COD' | 'UPI' | 'WhatsApp';

export default function Checkout({ lines, products, coupons, settings, couponCode, onBack, onPlaced, onPlace }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [mode, setMode] = useState<PayMode>('COD');
  const [txnId, setTxnId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const subtotal = lines.reduce((s, l) => {
    const p = products.find((x) => x.id === l.productId);
    const v = p?.variants.find((vv) => vv.weight === l.weight) ?? p?.variants[0];
    return s + (v ? v.price * l.qty : 0);
  }, 0);
  const coupon = coupons.find((c) => c.active && c.code === couponCode) ?? null;
  const bill: Bill = computeBill(subtotal, coupon, settings);
  const upiUri = buildUpiUri(settings.upi_id, bill.total, settings.store_name);

  const submit = async () => {
    setError('');
    if (!name.trim()) return setError('Please enter your full name');
    if (!/^\d{10}$/.test(phone.trim())) return setError('Please enter a valid 10-digit mobile number');
    if (address.trim().length < 10) return setError('Please enter your complete delivery address');
    setBusy(true);
    try {
      const items = lines.map((l) => {
        const p = products.find((x) => x.id === l.productId)!;
        const v = p.variants.find((vv) => vv.weight === l.weight) ?? p.variants[0];
        return { product_id: p.id, name: p.name, brand: p.brand, weight: v.weight, price: v.price, mrp: v.mrp, qty: l.qty };
      });
      const year = new Date().getFullYear();
      const orderCode = `JKM-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
      const order = await onPlace({
        order_code: orderCode,
        customer_name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        landmark: landmark.trim(),
        items,
        total_mrp: items.reduce((s, it) => s + it.mrp * it.qty, 0),
        discount: items.reduce((s, it) => s + (it.mrp - it.price) * it.qty, 0),
        subtotal: bill.subtotal,
        coupon_code: coupon?.code ?? '',
        coupon_discount: bill.couponDiscount,
        delivery_charge: bill.deliveryCharge,
        gst_amount: bill.gstAmount,
        gst_percent: settings.gst_percent,
        total_amount: bill.total,
        payment_mode: mode,
        upi_txn_id: mode === 'UPI' ? txnId.trim() : '',
        status: 'Pending Verification',
      });
      onPlaced(order);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const inputCls = 'w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition placeholder:text-slate-400';

  const payOptions: Array<{ id: PayMode; icon: JSX.Element; label: string; sub: string }> = [
    { id: 'COD', icon: <Banknote className="w-5 h-5" />, label: 'Cash on Delivery', sub: 'Pay cash when your order arrives' },
    { id: 'UPI', icon: <QrCode className="w-5 h-5" />, label: 'UPI / QR Payment', sub: 'GPay, PhonePe, Paytm — pay now, share UTR' },
    { id: 'WhatsApp', icon: <MessageCircle className="w-5 h-5" />, label: 'Direct WhatsApp Order', sub: 'Confirm the full order on chat' },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-emerald-700 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Continue Shopping
      </button>
      <h1 className="font-bold text-2xl text-slate-900 mt-3">Checkout</h1>
      <p className="text-slate-500 text-sm mt-1 flex items-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-emerald-600" /> Every order is verified on WhatsApp before dispatch.
      </p>

      <div className="mt-6 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2 mb-4"><MapPin className="w-4 h-4 text-emerald-600" /> Delivery Details</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name *" className={inputCls} />
            <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit Mobile Number *" inputMode="numeric" className={inputCls} />
            <div className="sm:col-span-2">
              <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full Delivery Address (house, street, area) *" rows={3} className={`${inputCls} h-auto py-3 resize-none`} />
            </div>
            <div className="sm:col-span-2">
              <input value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="Landmark (optional — e.g. near Bus Stand)" className={inputCls} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h2 className="font-bold text-slate-900 text-sm mb-4">Payment Method</h2>
          <div className="space-y-2.5">
            {payOptions.map((o) => (
              <button
                key={o.id}
                onClick={() => setMode(o.id)}
                className={`w-full flex items-center gap-3.5 rounded-xl border-2 p-3.5 text-left transition-all ${mode === o.id ? 'border-emerald-600 bg-emerald-50/50' : 'border-slate-100 hover:border-slate-200'}`}
              >
                <span className={`w-10 h-10 rounded-lg flex items-center justify-center ${mode === o.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{o.icon}</span>
                <span className="flex-1">
                  <span className="block text-sm font-bold text-slate-900">{o.label}</span>
                  <span className="block text-xs text-slate-400 mt-0.5">{o.sub}</span>
                </span>
                <span className={`w-5 h-5 rounded-full border-2 ${mode === o.id ? 'border-emerald-600 bg-emerald-600' : 'border-slate-300'} flex items-center justify-center`}>
                  {mode === o.id && <span className="w-2 h-2 bg-white rounded-full" />}
                </span>
              </button>
            ))}
          </div>

          {mode === 'UPI' && (
            <div className="mt-4 rounded-xl bg-slate-50 border border-slate-100 p-4 animate-fade-up space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <p className="text-xs text-slate-500">Pay {formatINR(bill.total)} to</p>
                  <p className="font-mono font-bold text-slate-900">{settings.upi_id}</p>
                </div>
                <button
                  onClick={() => { navigator.clipboard?.writeText(settings.upi_id); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
                  className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 border border-emerald-600 rounded-lg px-3 py-2 hover:bg-emerald-50 active:scale-95 transition"
                >
                  <Copy className="w-3.5 h-3.5" /> {copied ? 'Copied!' : 'Copy UPI ID'}
                </button>
              </div>
              {settings.upi_qr_url && (
                <div className="flex items-center gap-3">
                  <img src={settings.upi_qr_url} alt="Payment QR" className="w-24 h-24 rounded-lg object-cover border border-slate-200" />
                  <div className="flex-1">
                    <a href={upiUri} className="text-xs font-bold text-emerald-700 underline">Pay via any UPI app</a>
                    <p className="text-xs text-slate-400 mt-1">Scan the QR or tap the link, then paste the transaction ID below.</p>
                  </div>
                </div>
              )}
              <input value={txnId} onChange={(e) => setTxnId(e.target.value)} placeholder="UTR / Transaction ID (optional)" className={inputCls} />
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h2 className="font-bold text-slate-900 text-sm mb-3">Bill Summary</h2>
          <div className="text-sm space-y-1.5">
            <div className="flex justify-between text-slate-600"><span>Subtotal</span><span className="font-semibold text-slate-900">{formatINR(bill.subtotal)}</span></div>
            {bill.couponDiscount > 0 && <div className="flex justify-between text-emerald-700"><span>Coupon ({coupon?.code})</span><span className="font-semibold">− {formatINR(bill.couponDiscount)}</span></div>}
            <div className="flex justify-between text-slate-600"><span>Delivery</span><span className={`font-semibold ${bill.deliveryCharge === 0 ? 'text-emerald-700' : 'text-slate-900'}`}>{bill.deliveryCharge === 0 ? 'FREE' : formatINR(bill.deliveryCharge)}</span></div>
            {bill.gstAmount > 0 && <div className="flex justify-between text-slate-600"><span>GST / Handling ({settings.gst_percent}%)</span><span className="font-semibold text-slate-900">{formatINR(bill.gstAmount)}</span></div>}
            <div className="flex justify-between font-bold text-base text-slate-900 pt-2 border-t border-slate-200"><span>Grand Total</span><span>{formatINR(bill.total)}</span></div>
          </div>
        </div>

        {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>}

        <button
          onClick={submit}
          disabled={busy}
          className="w-full h-13 py-3.5 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 active:scale-[0.98] transition-all disabled:opacity-60"
        >
          {busy ? <><Loader2 className="w-5 h-5 animate-spin" /> Placing Order...</> : <><MessageCircle className="w-5 h-5" /> Place Order & Verify on WhatsApp</>}
        </button>
        <p className="text-center text-xs text-slate-400 -mt-1">Order will be saved as "Pending Verification" until confirmed on WhatsApp.</p>
      </div>
    </div>
  );
}
