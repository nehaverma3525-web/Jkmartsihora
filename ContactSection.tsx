import { MapPin, Clock, Phone } from 'lucide-react';
import type { StoreSettings } from '@/services/storeService';
import ScrollReveal from './ScrollReveal';

export default function ContactSection({ settings }: { settings: StoreSettings }) {
  const cards = [
    { icon: <MapPin className="w-5 h-5" />, title: 'Store Address', body: `${settings.address}`, sub: `${settings.city} - ${settings.pin}` },
    { icon: <Clock className="w-5 h-5" />, title: 'Open Hours', body: settings.open_hours, sub: 'Walk in anytime — we are open all 7 days' },
    { icon: <Phone className="w-5 h-5" />, title: 'Call / WhatsApp', body: settings.phone, sub: 'Fast response on WhatsApp for orders & queries' },
  ];
  return (
    <ScrollReveal className="max-w-7xl mx-auto px-4 pt-12">
      <section id="contact">
        <h2 className="font-bold text-2xl text-slate-900 text-center">Visit or Call Us</h2>
        <p className="text-slate-500 text-sm text-center mt-1.5">Drop by our store or reach us anytime — we are always happy to help.</p>
        <div className="grid sm:grid-cols-3 gap-4 mt-7">
          {cards.map((c) => (
            <div key={c.title} className="tilt-card bg-white rounded-2xl border border-slate-100 shadow-sm p-6 text-center">
              <span className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">{c.icon}</span>
              <p className="font-bold text-sm text-slate-900 mt-3">{c.title}</p>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{c.body}</p>
              <p className="text-xs text-slate-400 mt-1">{c.sub}</p>
            </div>
          ))}
        </div>
      </section>
    </ScrollReveal>
  );
}
