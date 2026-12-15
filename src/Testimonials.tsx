import { HeartHandshake, Truck, MessageCircle, Star } from 'lucide-react';
import type { StoreSettings } from '@/services/storeService';
import ScrollReveal from './ScrollReveal';

export default function Testimonials({ settings }: { settings: StoreSettings }) {
  const cards = [
    {
      icon: <HeartHandshake className="w-5 h-5" />,
      title: 'Fresh Daily Stock',
      body: 'Shelves restocked every morning with sealed, branded packs — from fresh dairy to the latest namkeen arrivals.',
      tag: 'Our Promise',
    },
    {
      icon: <Truck className="w-5 h-5" />,
      title: 'Fast Doorstep Delivery',
      body: `Same-day delivery across ${settings.city} — free on orders above ₹${settings.free_delivery_threshold}, so your kitchen never runs empty.`,
      tag: 'Our Promise',
    },
    {
      icon: <MessageCircle className="w-5 h-5" />,
      title: 'Verified WhatsApp Confirmation',
      body: 'Every order is confirmed on WhatsApp before dispatch — zero fake orders, zero surprises, complete peace of mind.',
      tag: 'Our Promise',
    },
  ];

  const reviews = [
    { name: 'Rahul Verma', text: 'Best prices in Sehore, hands down. Ordered atta and oil on WhatsApp — delivered within 2 hours. Very convenient!', area: 'Kasturba Nagar' },
    { name: 'Priya Sharma', text: 'Love that everything is sealed and genuine. The free delivery above ₹499 saves me a trip every week.', area: 'Main Market' },
    { name: 'Amit Jain', text: 'Live tracking + WhatsApp updates make ordering stress-free. JK Mart is now our family\'s default grocery stop.', area: 'Buddh Chowk' },
  ];

  return (
    <ScrollReveal className="max-w-7xl mx-auto px-4 pt-12">
      <h2 className="font-bold text-2xl text-slate-900 text-center">Why Sehore Loves {settings.store_name}</h2>
      <p className="text-slate-500 text-sm text-center mt-1.5 max-w-xl mx-auto">Your neighbourhood supermarket, now online — with the same trust and prices you know from our store.</p>
      <div className="grid md:grid-cols-3 gap-4 mt-7">
        {cards.map((c) => (
          <div key={c.title} className="tilt-card bg-white rounded-2xl border border-slate-100 shadow-sm p-6 text-center">
            <span className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">{c.icon}</span>
            <p className="text-[11px] font-bold text-amber-600 uppercase tracking-wide mt-3">{c.tag}</p>
            <p className="font-bold text-slate-900 mt-1">{c.title}</p>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed">{c.body}</p>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-3 gap-4 mt-4">
        {reviews.map((r) => (
          <div key={r.name} className="tilt-card bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex gap-0.5 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
            </div>
            <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">"{r.text}"</p>
            <p className="text-sm font-bold text-slate-900 mt-3">{r.name}</p>
            <p className="text-xs text-slate-400">{r.area}, {settings.city}</p>
          </div>
        ))}
      </div>
    </ScrollReveal>
  );
}
