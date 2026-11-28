import { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Upload, Download, Sparkles, Trash2 } from 'lucide-react';

interface ImageItem {
  id: string;
  name: string;
  dataUrl: string;
  width: number;
  height: number;
}

export function ImageToPdfTool() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('letter');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [marginMm, setMarginMm] = useState(12);
  const [isExporting, setIsExporting] = useState(false);

  const readImageFile = (file: File) =>
    new Promise<ImageItem>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        const img = new Image();
        img.onload = () => {
          resolve({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            dataUrl,
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
        };
        img.onerror = reject;
        img.src = dataUrl;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected) return;
    const loaded: ImageItem[] = [];
    for (const file of Array.from(selected)) {
      try {
        loaded.push(await readImageFile(file));
      } catch {
        // Skip invalid image
      }
    }
    setImages((prev) => [...prev, ...loaded]);
    e.target.value = '';
  };

  const handleLoadSample = () => {
    const makeCanvasImage = (label: string, bg: string): ImageItem => {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 900;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1200, 900);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText(label, 80, 440);
      ctx.font = '28px sans-serif';
      ctx.fillText('ZapKitly Image-to-PDF Sample Page', 80, 500);
      return {
        id: `${Date.now()}-${label}`,
        name: `${label.toLowerCase().replace(/\s+/g, '-')}.png`,
        dataUrl: canvas.toDataURL('image/png'),
        width: 1200,
        height: 900,
      };
    };

    setImages([
      makeCanvasImage('Product Spec Sheet 01', '#4f46e5'),
      makeCanvasImage('Invoice Attachment 02', '#0f172a'),
    ]);
  };

  const handleExportPdf = () => {
    if (images.length === 0) return;
    setIsExporting(true);
    try {
      const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: pageSize,
      });

      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const usableW = Math.max(10, pageW - marginMm * 2);
      const usableH = Math.max(10, pageH - marginMm * 2);

      images.forEach((img, idx) => {
        if (idx > 0) pdf.addPage(pageSize, orientation);
        const ratio = Math.min(usableW / img.width, usableH / img.height);
        const drawW = img.width * ratio;
        const drawH = img.height * ratio;
        const x = (pageW - drawW) / 2;
        const y = (pageH - drawH) / 2;
        const format = img.dataUrl.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
        pdf.addImage(img.dataUrl, format, x, y, drawW, drawH);
      });

      pdf.save('zapkitly-images.pdf');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Convert JPG, PNG &amp; WebP photos into a clean print-ready PDF document
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Load Sample Images</span>
          </button>
          <button
            type="button"
            disabled={images.length === 0 || isExporting}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isExporting ? 'Generating...' : `Export PDF (${images.length} pages)`}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-950">
            <Upload className="h-7 w-7 text-indigo-500" />
            <span className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
              Upload JPG, PNG or WebP images
            </span>
            <input type="file" accept="image/*" multiple onChange={handleUpload} className="sr-only" />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="img-pdf-size" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Page Format
              </label>
              <select
                id="img-pdf-size"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as 'a4' | 'letter')}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="letter">US Letter (8.5 × 11 in)</option>
                <option value="a4">A4 (210 × 297 mm)</option>
              </select>
            </div>
            <div>
              <label htmlFor="img-pdf-orient" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Orientation
              </label>
              <select
                id="img-pdf-orient"
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as 'portrait' | 'landscape')}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Margin Padding</span>
              <span className="font-mono">{marginMm} mm</span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              value={marginMm}
              onChange={(e) => setMarginMm(Number(e.target.value))}
              className="mt-1 w-full accent-indigo-600"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Image Pages ({images.length})
          </h2>
          {images.length === 0 ? (
            <div className="mt-6 flex h-48 items-center justify-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-500 dark:border-slate-800">
              Upload images or click &ldquo;Load Sample Images&rdquo; to preview pages.
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {images.map((img, i) => (
                <div key={img.id} className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
                  <img src={img.dataUrl} alt={img.name} className="h-36 w-full object-contain bg-slate-100 dark:bg-slate-900" />
                  <div className="flex items-center justify-between px-3 py-2 text-xs">
                    <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                      Page {i + 1}: {img.name}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${img.name}`}
                      onClick={() => setImages((prev) => prev.filter((item) => item.id !== img.id))}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
