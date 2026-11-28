import { useRef, useState, type ChangeEvent } from 'react';
import { Upload, Sparkles, Copy, Check, Download } from 'lucide-react';

interface Swatch {
  hex: string;
  rgb: string;
  hsl: string;
}

const SAMPLE_PALETTE: Swatch[] = [
  { hex: '#0f172a', rgb: 'rgb(15, 23, 42)', hsl: 'hsl(222, 47%, 11%)' },
  { hex: '#4f46e5', rgb: 'rgb(79, 70, 229)', hsl: 'hsl(243, 75%, 59%)' },
  { hex: '#0284c7', rgb: 'rgb(2, 132, 199)', hsl: 'hsl(200, 98%, 39%)' },
  { hex: '#10b981', rgb: 'rgb(16, 185, 129)', hsl: 'hsl(160, 84%, 39%)' },
  { hex: '#f59e0b', rgb: 'rgb(245, 158, 11)', hsl: 'hsl(38, 92%, 50%)' },
  { hex: '#f43f5e', rgb: 'rgb(244, 63, 94)', hsl: 'hsl(343, 89%, 60%)' },
  { hex: '#8b5cf6', rgb: 'rgb(139, 92, 246)', hsl: 'hsl(258, 90%, 66%)' },
  { hex: '#f8fafc', rgb: 'rgb(248, 250, 252)', hsl: 'hsl(210, 40%, 98%)' },
];

export function ColorPaletteTool() {
  const [palette, setPalette] = useState<Swatch[]>(SAMPLE_PALETTE);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : null;
      if (!src) return;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 100;
        canvas.height = 100;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 100, 100);
        const imgData = ctx.getImageData(0, 0, 100, 100).data;
        const colors: Swatch[] = [];
        // Sample 8 distinct points or buckets
        for (let i = 0; i < 8; i++) {
          const idx = Math.floor((i / 8) * (imgData.length / 4)) * 4;
          const r = imgData[idx];
          const g = imgData[idx + 1];
          const b = imgData[idx + 2];
          const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
          colors.push({
            hex,
            rgb: `rgb(${r}, ${g}, ${b})`,
            hsl: `hsl(0, 0%, ${Math.round(((r + g + b) / 3 / 255) * 100)}%)`,
          });
        }
        setPalette(colors);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleCopy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1500);
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Brand &amp; Product Photo Color Palette Extractor
        </span>
        <button
          type="button"
          onClick={() => setPalette(SAMPLE_PALETTE)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
          <span>Load Sample Data</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Upload Image</h2>
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center dark:border-slate-700 dark:bg-slate-950">
            <Upload className="mb-2 h-6 w-6 text-slate-400" />
            <p className="text-xs font-semibold text-slate-900 dark:text-white">Upload brand photo or logo</p>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              Choose File
            </button>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Extracted Brand Swatches</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {palette.map((swatch) => (
              <div
                key={swatch.hex}
                onClick={() => handleCopy(swatch.hex)}
                className="group relative cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-xs transition-transform hover:-translate-y-1 dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="h-20 w-full rounded-lg shadow-inner" style={{ backgroundColor: swatch.hex }} />
                <div className="mt-3 space-y-1">
                  <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">{swatch.hex}</p>
                  <p className="font-mono text-[10px] text-slate-500">{swatch.rgb}</p>
                </div>
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-xs font-semibold text-slate-900 shadow">
                    {copiedHex === swatch.hex ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedHex === swatch.hex ? 'Copied!' : 'Copy Hex'}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
