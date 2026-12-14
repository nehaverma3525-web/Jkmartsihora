import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { uploadImage } from '@/lib/supabase';
import ProductImage from '@/components/ProductImage';

interface Props {
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export default function ImageUploadField({ label, value, onChange }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file: File) => {
    setUploading(true);
    setError('');
    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1">{label}</label>
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste image URL or upload file"
          className="flex-1 h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
        />
        <label className="shrink-0 h-10 px-3 rounded-lg border-2 border-dashed border-slate-300 text-xs font-semibold text-slate-600 flex items-center gap-1.5 cursor-pointer hover:border-emerald-500 hover:text-emerald-700 transition">
          {uploading ? <span className="animate-pulse">Uploading...</span> : <><Upload className="w-3.5 h-3.5" /> Upload</>}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </label>
      </div>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
      {value && (
        <div className="relative mt-2 w-16 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
          <ProductImage src={value} alt="preview" className="w-full h-full object-cover" />
          <button
            onClick={() => onChange('')}
            className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-slate-900/70 text-white flex items-center justify-center"
            aria-label="Remove image"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}
