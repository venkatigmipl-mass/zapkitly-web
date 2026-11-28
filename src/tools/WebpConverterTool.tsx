import { useRef, useState, type ChangeEvent } from 'react';
import { Upload, Download, Sparkles, Image as ImageIcon } from 'lucide-react';

interface ConvertedFile {
  id: string;
  name: string;
  originalSize: number;
  newSize: number;
  dataUrl: string;
}

export function WebpConverterTool() {
  const [files, setFiles] = useState<ConvertedFile[]>([]);
  const [quality, setQuality] = useState<number>(82);
  const [format, setFormat] = useState<'image/webp' | 'image/jpeg'>('image/webp');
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
          const dataUrl = canvas.toDataURL(format, quality / 100);
          const newSize = Math.round((dataUrl.length * 3) / 4);
          setFiles((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              name: file.name.replace(/\.[^/.]+$/, format === 'image/webp' ? '.webp' : '.jpg'),
              originalSize: file.size,
              newSize,
              dataUrl,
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
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 1200, 800);
      ctx.fillStyle = '#6366f1';
      ctx.font = 'bold 48px sans-serif';
      ctx.fillText('ZapKitly WebP Sample', 100, 200);
    }
    const dataUrl = canvas.toDataURL(format, quality / 100);
    setFiles([
      {
        id: 'sample-1',
        name: 'sample-banner.webp',
        originalSize: 450000,
        newSize: Math.round(dataUrl.length * 0.75),
        dataUrl,
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Bulk Image to WebP / JPG Converter &amp; Compressor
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
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Settings</h2>
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center dark:border-slate-700 dark:bg-slate-950">
            <Upload className="mb-2 h-6 w-6 text-slate-400" />
            <p className="text-xs font-semibold text-slate-900 dark:text-white">Drop images here</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => e.target.files && processFiles(e.target.files)}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              Choose Files
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as 'image/webp' | 'image/jpeg')}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="image/webp">WebP (Recommended)</option>
              <option value="image/jpeg">JPEG</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Quality ({quality}%)</label>
            <input
              type="range"
              min="10"
              max="100"
              value={quality}
              onChange={(e) => setQuality(parseInt(e.target.value, 10))}
              className="mt-1 w-full"
            />
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Converted Files Queue</h3>
          {files.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-400">No images converted yet. Upload files or load sample data.</div>
          ) : (
            <div className="space-y-3">
              {files.map((file) => {
                const savings = Math.max(0, Math.round((1 - file.newSize / file.originalSize) * 100));
                return (
                  <div key={file.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">{file.name}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Original: {(file.originalSize / 1024).toFixed(1)} KB → Compressed: {(file.newSize / 1024).toFixed(1)} KB <strong className="text-emerald-600">({savings}% smaller)</strong>
                      </p>
                    </div>
                    <a
                      href={file.dataUrl}
                      download={file.name}
                      className="ml-3 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <Download className="h-3 w-3" />
                      <span>Save</span>
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
