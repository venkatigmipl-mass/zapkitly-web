import { useState } from 'react';
import { Upload, Download, Sparkles, Image as ImageIcon } from 'lucide-react';
import { createSamplePdfBytes, renderPdfPagesToDataUrls } from '../utils/pdfHelpers';

interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
}

export function PdfToImageTool() {
  const [fileName, setFileName] = useState('');
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [dpi, setDpi] = useState(150);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [isRendering, setIsRendering] = useState(false);
  const [error, setError] = useState('');

  const processPdf = async (name: string, bytes: Uint8Array, fmt = format, targetDpi = dpi) => {
    setIsRendering(true);
    setError('');
    try {
      const rendered = await renderPdfPagesToDataUrls(bytes, targetDpi, fmt, 0.92);
      setFileName(name);
      setPages(rendered);
    } catch {
      setError(`Could not render "${name}". Ensure it is a valid, unencrypted PDF.`);
    } finally {
      setIsRendering(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    await processPdf(file.name, new Uint8Array(buffer));
    e.target.value = '';
  };

  const handleLoadSample = async () => {
    const sample = await createSamplePdfBytes('Product Catalog Export', 3);
    await processPdf('sample-catalog.pdf', sample);
  };

  const downloadImage = (page: RenderedPage) => {
    const ext = format === 'image/png' ? 'png' : 'jpg';
    const a = document.createElement('a');
    a.href = page.dataUrl;
    a.download = `${fileName.replace(/\.pdf$/i, '') || 'page'}-p${page.pageNumber}.${ext}`;
    a.click();
  };

  const downloadAll = () => {
    pages.forEach((p, idx) => {
      setTimeout(() => downloadImage(p), idx * 180);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Render PDF pages cleanly onto HTML5 Canvas as crisp PNG or JPG images
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Load Sample PDF</span>
          </button>
          <button
            type="button"
            disabled={pages.length === 0}
            onClick={downloadAll}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download All ({pages.length})</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-950">
            <Upload className="h-7 w-7 text-indigo-500" />
            <span className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
              {fileName || 'Upload PDF Document'}
            </span>
            <input type="file" accept="application/pdf" onChange={handleUpload} className="sr-only" />
          </label>

          <div>
            <label htmlFor="pdf-img-fmt" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Output Format
            </label>
            <select
              id="pdf-img-fmt"
              value={format}
              onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg')}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="image/png">PNG (Lossless Sharp Text)</option>
              <option value="image/jpeg">JPG (Smaller File Size)</option>
            </select>
          </div>

          <div>
            <label htmlFor="pdf-img-dpi" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Render Resolution
            </label>
            <select
              id="pdf-img-dpi"
              value={dpi}
              onChange={(e) => setDpi(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value={96}>96 DPI (Web Preview)</option>
              <option value={150}>150 DPI (Standard Crisp)</option>
              <option value={220}>220 DPI (High Resolution)</option>
            </select>
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-indigo-600" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Extracted Page Images
            </h2>
          </div>

          {isRendering ? (
            <div className="mt-6 flex h-48 items-center justify-center text-xs text-slate-500">
              Rendering PDF pages on Canvas...
            </div>
          ) : pages.length === 0 ? (
            <div className="mt-6 flex h-48 items-center justify-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-500 dark:border-slate-800">
              Upload a PDF or click &ldquo;Load Sample PDF&rdquo; to render pages.
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {pages.map((p) => (
                <div key={p.pageNumber} className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
                  <img src={p.dataUrl} alt={`Page ${p.pageNumber}`} className="h-48 w-full object-contain bg-white" />
                  <div className="flex items-center justify-between px-3 py-2 text-xs">
                    <span className="font-mono text-slate-600 dark:text-slate-300">
                      Page {p.pageNumber} ({p.width}×{p.height}px)
                    </span>
                    <button
                      type="button"
                      onClick={() => downloadImage(p)}
                      className="rounded bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Save {format === 'image/png' ? 'PNG' : 'JPG'}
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
