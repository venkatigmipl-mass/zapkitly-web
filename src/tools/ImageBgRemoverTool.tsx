import { useRef, useState, type ChangeEvent } from 'react';
import { Upload, Download, Sparkles, Sliders, Image as ImageIcon } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';

export function ImageBgRemoverTool() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [processedSrc, setProcessedSrc] = useState<string | null>(null);
  const [tolerance, setTolerance] = useState<number>(35);
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [isTransparent, setIsTransparent] = useState<boolean>(true);
  const [fileName, setFileName] = useState<string>('product-photo.jpg');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === 'string' ? reader.result : null;
      setImageSrc(url);
      if (url) processBackgroundRemoval(url, tolerance, isTransparent, bgColor);
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSample = () => {
    // Generate a sample canvas data URL
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 400, 400);
      ctx.fillStyle = '#4f46e5';
      ctx.beginPath();
      ctx.arc(200, 200, 100, 0, Math.PI * 2);
      ctx.fill();
    }
    const sample = canvas.toDataURL('image/png');
    setImageSrc(sample);
    setFileName('sample-badge.png');
    processBackgroundRemoval(sample, tolerance, isTransparent, bgColor);
  };

  const processBackgroundRemoval = (src: string, tol: number, transparent: boolean, fillHex: string) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      // Sample corner pixel for background color
      const rBg = data[0];
      const gBg = data[1];
      const bBg = data[2];

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const diff = Math.abs(r - rBg) + Math.abs(g - gBg) + Math.abs(b - bBg);
        if (diff <= tol * 3) {
          if (transparent) {
            data[i + 3] = 0; // alpha 0
          } else {
            // Fill with bg color
            const hex = fillHex.replace('#', '');
            data[i] = parseInt(hex.slice(0, 2), 16);
            data[i + 1] = parseInt(hex.slice(2, 4), 16);
            data[i + 2] = parseInt(hex.slice(4, 6), 16);
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      setProcessedSrc(canvas.toDataURL('image/png'));
    };
    img.src = src;
  };

  const handleDownload = () => {
    if (!processedSrc) return;
    const a = document.createElement('a');
    a.href = processedSrc;
    a.download = `zapkitly-cutout-${fileName.replace(/\.[^/.]+$/, '')}.png`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Smart Background Remover &amp; Transparent PNG Maker
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Load Sample Data</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!processedSrc}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PNG</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Upload &amp; Controls</h2>
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center dark:border-slate-700 dark:bg-slate-950">
            <Upload className="mb-2 h-7 w-7 text-slate-400" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Upload image file</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              Choose File
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Edge Tolerance ({tolerance})
              </label>
              <input
                type="range"
                min="5"
                max="100"
                value={tolerance}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setTolerance(val);
                  if (imageSrc) processBackgroundRemoval(imageSrc, val, isTransparent, bgColor);
                }}
                className="mt-1 w-full"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Transparent Background</label>
              <input
                type="checkbox"
                checked={isTransparent}
                onChange={(e) => {
                  setIsTransparent(e.target.checked);
                  if (imageSrc) processBackgroundRemoval(imageSrc, tolerance, e.target.checked, bgColor);
                }}
                className="h-4 w-4 rounded text-indigo-600"
              />
            </div>

            {!isTransparent && (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Fill Background Color</label>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => {
                    setBgColor(e.target.value);
                    if (imageSrc) processBackgroundRemoval(imageSrc, tolerance, isTransparent, e.target.value);
                  }}
                  className="mt-1 h-10 w-full rounded border border-slate-200 bg-slate-50 cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Processed Cutout Preview</h3>
          <div className="flex h-96 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 p-4 dark:border-slate-800 dark:bg-slate-950" style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '16px 16px' }}>
            {processedSrc ? (
              <img src={processedSrc} alt="Processed cutout" className="max-h-full max-w-full object-contain" />
            ) : (
              <div className="text-center text-xs text-slate-400">Upload an image or load sample data to preview cutout.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
