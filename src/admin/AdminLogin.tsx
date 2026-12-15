import { useState } from 'react';
import { Lock, ArrowLeft } from 'lucide-react';
import { storeService, type StoreSettings } from '@/services/storeService';

interface Props {
  settings: StoreSettings;
  onLogin: () => void;
  onBack: () => void;
}

export default function AdminLogin({ settings, onLogin, onBack }: Props) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setError('');
    try {
      // Re-fetch settings so the check uses the latest stored password
      const s = await storeService.getSettings();
      if (password === s.admin_password) {
        onLogin();
      } else {
        setError('Incorrect admin password.');
      }
    } catch {
      setError('Could not verify password. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200 shadow-xl p-8 w-full max-w-sm animate-fade-up">
        <div className="w-14 h-14 rounded-2xl bg-emerald-600 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6 text-white" />
        </div>
        <h1 className="font-bold text-2xl text-slate-900 text-center mt-4">{settings.store_name}</h1>
        <p className="text-slate-500 text-sm text-center mt-1">Admin access only</p>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Admin password"
          autoComplete="current-password"
          className="w-full h-11 px-4 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 mt-6"
        />

        {error && <p className="text-red-600 text-sm mt-3 text-center font-medium">{error}</p>}

        <button
          type="submit"
          disabled={checking}
          className="w-full h-11 mt-5 rounded-lg bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 active:scale-95 transition-all disabled:opacity-60"
        >
          {checking ? 'Verifying...' : 'Sign In'}
        </button>
        <button type="button" onClick={onBack} className="w-full flex items-center justify-center gap-1.5 text-slate-500 hover:text-slate-800 text-sm mt-4 transition">
          <ArrowLeft className="w-4 h-4" /> Back to Store
        </button>
      </form>
    </div>
  );
}
