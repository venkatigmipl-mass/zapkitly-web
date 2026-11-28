import { useRef, useState, type ChangeEvent } from 'react';
import { Upload, Download, Sparkles } from 'lucide-react';

const PRESETS = [
  { id: 'amazon', name: 'Amazon Square (2000×2000)', w: 2000, h: 2000 },
  { id: 'etsy', name: 'Etsy Horizontal (2700×2025)', w: 2700, h: 2025 },
  { id: 'shopify', name: 'Shopify Standard (2048×2048)', w: 2048, h: 2048 },
  { id: 'instagram', name: 'Instagram Portrait (1080×1350)', w: 1080, h: 1350 },
];

export function ProductImageResizerTool() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [resizedSrc, setResizedSrc] = useState<string | null>(null);
  const [preset, setPreset] = useState(PRESETS[0]);
  const [fileName, setFileName] = useState('product.jpg');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processResize = (src: string, targetW: number, targetH: number) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);

      const scale = Math.min(targetW / img.naturalWidth, targetH / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      const x = (targetW - w) / 2;
      const y = (targetH - h) / 2;

      ctx.drawImage(img, x, y, w, h);
      setResizedSrc(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.src = src;
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === 'string' ? reader.result : null;
      setImageSrc(url);
      if (url) processResize(url, preset.w, preset.h);
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSample = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, 1200, 900);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(300, 200, 600, 500);
    }
    const sample = canvas.toDataURL('image/jpeg');
    setImageSrc(sample);
    setFileName('sample-product.jpg');
    processResize(sample, preset.w, preset.h);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Marketplace Product Photo Resizer
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>Load Sample Data</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!resizedSrc) return;
              const a = document.createElement('a');
              a.href = resizedSrc;
              a.download = `zapkitly-${preset.id}-${fileName}`;
              a.click();
            }}
            disabled={!resizedSrc}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Resized</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Preset &amp; Upload</h2>
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center dark:border-slate-700 dark:bg-slate-950">
            <Upload className="mb-2 h-6 w-6 text-slate-400" />
            <p className="text-xs font-semibold text-slate-900 dark:text-white">Upload product image</p>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              Choose File
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Marketplace Preset</label>
            <select
              value={preset.id}
              onChange={(e) => {
                const p = PRESETS.find((x) => x.id === e.target.value) || PRESETS[0];
                setPreset(p);
                if (imageSrc) processResize(imageSrc, p.w, p.h);
              }}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Resized Output Preview ({preset.w}×{preset.h} px)</h3>
          <div className="flex h-80 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 p-4 dark:border-slate-800 dark:bg-slate-950">
            {resizedSrc ? (
              <img src={resizedSrc} alt="Resized preview" className="max-h-full max-w-full object-contain" />
            ) : (
              <div className="text-center text-xs text-slate-400">Upload an image or load sample data.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
