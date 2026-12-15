import { useRef, useState } from 'react';
import { Upload, Download, FileSpreadsheet, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { Category, Product } from '@/services/storeService';
import { storeService } from '@/services/storeService';

interface Props {
  products: Product[];
  categories: Category[];
  onDataChanged: () => void;
}

const TEMPLATE_HEADER = 'name,brand,category,description,image_url,expiry_date,weight,mrp,price,stock';

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f.trim() !== '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== '')) rows.push(row);
  return rows;
}

export default function BulkProducts({ products, categories, onDataChanged }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ ok: number; failed: number } | null>(null);

  const downloadTemplate = () => {
    const sample = [
      TEMPLATE_HEADER,
      'Fortive Atta 5kg,Fortive,Atta Rice & Dal,Whole wheat chakki atta,https://images.pexels.com/photos/13893638/pexels-photo-13893638.jpeg,2026-08-15,5 kg,260,225,40',
      'Sunflower Oil 1L,Fortuna,Cooking Oil & Ghee,Refined sunflower oil pouch,,2026-05-20,1 L,150,132,60',
    ].join('\n');
    const url = URL.createObjectURL(new Blob([sample], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'jkmart-products-template.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const exportCsv = () => {
    const lines = [TEMPLATE_HEADER];
    for (const p of products) {
      const cat = categories.find((c) => c.id === p.category_id)?.name ?? '';
      for (const v of p.variants) {
        const esc = (s: string) => `"${(s ?? '').replace(/"/g, '""')}"`;
        lines.push([esc(p.name), esc(p.brand), esc(cat), esc(p.description), esc(p.image_url), p.expiry_date ?? '', v.weight, v.mrp, v.price, v.stock].join(','));
      }
    }
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = `jkmart-products-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const importCsv = async (file: File) => {
    setBusy(true); setResult(null); setProgress(0);
    try {
      const text = await file.text();
      const rows = parseCsv(text);
      if (rows.length === 0) throw new Error('The file appears to be empty');
      const header = rows[0].map((h) => h.trim().toLowerCase());
      const idx = (k: string) => header.indexOf(k);
      const required = ['name', 'weight', 'mrp', 'price'];
      for (const k of required) if (idx(k) === -1) throw new Error(`Missing required column: ${k}`);

      // Group rows by product name so multi-variant rows merge
      type Row = { name: string; brand: string; category: string; description: string; image_url: string; expiry_date: string; weight: string; mrp: number; price: number; stock: number };
      const parsed: Row[] = [];
      for (let r = 1; r < rows.length; r++) {
        const c = rows[r];
        const num = (k: string) => Number(c[idx(k)]) || 0;
        parsed.push({
          name: c[idx('name')].trim(), brand: (c[idx('brand')] ?? '').trim(), category: (c[idx('category')] ?? '').trim(),
          description: (c[idx('description')] ?? '').trim(), image_url: (c[idx('image_url')] ?? '').trim(),
          expiry_date: (c[idx('expiry_date')] ?? '').trim(), weight: c[idx('weight')].trim(),
          mrp: num('mrp'), price: num('price'), stock: num('stock'),
        });
      }

      const byName = new Map<string, Row[]>();
      for (const row of parsed) {
        const list = byName.get(row.name) ?? [];
        list.push(row);
        byName.set(row.name, list);
      }

      let ok = 0; let failed = 0; let done = 0;
      const entries = Array.from(byName.entries());
      const BATCH = 5;
      for (let i = 0; i < entries.length; i += BATCH) {
        const batch = entries.slice(i, i + BATCH).map(([name, rowsForProduct]) => {
          const first = rowsForProduct[0];
          const cat = categories.find((c) => c.name.toLowerCase() === first.category.toLowerCase());
          return {
            name, brand: first.brand, description: first.description, image_url: first.image_url,
            expiry_date: first.expiry_date || null, category_id: cat?.id ?? null, stock_qty: rowsForProduct.reduce((s, r) => s + r.stock, 0), is_active: true,
            variants: rowsForProduct.map((r) => ({ weight: r.weight, mrp: r.mrp, price: r.price, stock: r.stock })),
          };
        });
        try {
          await storeService.bulkSaveProducts(batch);
          ok += batch.length;
        } catch {
          failed += batch.length;
        }
        done += batch.length;
        setProgress(Math.round((done / entries.length) * 100));
      }
      setResult({ ok, failed });
      onDataChanged();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : 'Could not read the file');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="font-bold text-2xl text-slate-900">Bulk Import / Export</h1>

      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0"><FileSpreadsheet className="w-5 h-5" /></span>
          <div>
            <p className="font-bold text-sm text-slate-900">CSV Import</p>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Upload a CSV with columns: <code className="bg-slate-100 rounded px-1 font-mono text-[11px]">{TEMPLATE_HEADER}</code>. Multiple rows with the same product name merge into one product with multiple weight variants.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button onClick={downloadTemplate} className="h-10 px-4 rounded-lg border border-slate-200 text-slate-700 text-sm font-semibold flex items-center gap-2 hover:bg-slate-50 active:scale-95 transition">
            <Download className="w-4 h-4" /> Sample CSV Template
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="h-10 px-4 rounded-lg bg-emerald-600 text-white text-sm font-bold flex items-center gap-2 hover:bg-emerald-700 active:scale-95 transition disabled:opacity-60"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} {busy ? 'Importing...' : 'Upload CSV File'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) importCsv(f); }}
          />
        </div>

        {busy && (
          <div>
            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-600 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs text-slate-500 mt-1.5 font-semibold">Importing... {progress}%</p>
          </div>
        )}

        {result && (
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="text-slate-700 font-medium">{result.ok} products imported</span>
            {result.failed > 0 && (
              <span className="text-red-600 flex items-center gap-1"><AlertTriangle className="w-4 h-4" /> {result.failed} failed</span>
            )}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start gap-3">
        <span className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0"><FileSpreadsheet className="w-5 h-5" /></span>
        <div className="flex-1">
          <p className="font-bold text-sm text-slate-900">Export All Products</p>
          <p className="text-xs text-slate-500 mt-0.5">Download your full catalog ({products.length} products) as a CSV — one row per weight variant. Use it as a backup or to edit prices in bulk.</p>
          <button onClick={exportCsv} className="mt-3 h-10 px-4 rounded-lg bg-slate-900 text-white text-sm font-bold flex items-center gap-2 hover:bg-slate-800 active:scale-95 transition">
            <Download className="w-4 h-4" /> Export Products CSV
          </button>
        </div>
      </div>
    </div>
  );
}
