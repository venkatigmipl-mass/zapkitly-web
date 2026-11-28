import { useRef, useState, type ChangeEvent } from 'react';
import { Upload, Download, Sparkles } from 'lucide-react';

interface WatermarkedItem {
  id: string;
  name: string;
  dataUrl: string;
}

export function BulkWatermarkerTool() {
  const [items, setItems] = useState<WatermarkedItem[]>([]);
  const [watermarkText, setWatermarkText] = useState('@ZapKitly Store');
  const [opacity, setOpacity] = useState(45);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = (fileList: FileList | File[]) => {
    Array.from(fileList).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        const src = typeof reader.result === 'string' ? reader.result : null;
        if (!src) return;
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0);

          ctx.save();
          ctx.globalAlpha = opacity / 100;
          ctx.font = 'bold 36px sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = '#000000';
          ctx.shadowBlur = 6;
          ctx.textAlign = 'right';
          ctx.fillText(watermarkText, canvas.width - 40, canvas.height - 40);
          ctx.restore();

          setItems((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              name: `watermarked-${file.name}`,
              dataUrl: canvas.toDataURL('image/jpeg', 0.9),
            },
          ]);
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleLoadSample = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1000;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 1000, 1000);
      ctx.fillStyle = '#6366f1';
      ctx.fillRect(200, 200, 600, 600);
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.font = 'bold 40px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('@ZapKitly', 850, 930);
      ctx.restore();
    }
    setItems([
      {
        id: 'sample-wm',
        name: 'watermarked-sample-product.jpg',
        dataUrl: canvas.toDataURL('image/jpeg', 0.9),
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Batch Logo &amp; Text Watermark Generator
        </span>
        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
          <span>Load Sample Data</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Watermark Settings</h2>
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center dark:border-slate-700 dark:bg-slate-950">
            <Upload className="mb-2 h-6 w-6 text-slate-400" />
            <p className="text-xs font-semibold text-slate-900 dark:text-white">Upload photos</p>
            <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={(e) => e.target.files && processFiles(e.target.files)} className="sr-only" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              Choose Files
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Watermark Text</label>
            <input
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Opacity ({opacity}%)</label>
            <input
              type="range"
              min="10"
              max="100"
              value={opacity}
              onChange={(e) => setOpacity(parseInt(e.target.value, 10))}
              className="mt-1 w-full"
            />
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Watermarked Queue</h3>
          {items.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-400">No images watermarked yet. Upload photos or load sample data.</div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">{item.name}</span>
                  <a
                    href={item.dataUrl}
                    download={item.name}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Download className="h-3 w-3" />
                    <span>Download</span>
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
