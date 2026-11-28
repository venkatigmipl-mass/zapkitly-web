import { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { Upload, Download, Sparkles, RotateCw, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import { createSamplePdfBytes, downloadUint8ArrayAsFile, renderPdfPagesToDataUrls } from '../utils/pdfHelpers';

interface PageItem {
  id: string;
  originalIndex: number;
  rotation: number;
  previewUrl: string;
}

export function PdfRotateReorderTool() {
  const [fileName, setFileName] = useState('');
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const loadPdf = async (name: string, bytes: Uint8Array) => {
    setIsLoading(true);
    setError('');
    try {
      const rendered = await renderPdfPagesToDataUrls(bytes, 72, 'image/jpeg', 0.7);
      setFileName(name);
      setPdfBytes(bytes);
      setPages(
        rendered.map((r, idx) => ({
          id: `${idx}-${Date.now()}`,
          originalIndex: idx,
          rotation: 0,
          previewUrl: r.dataUrl,
        }))
      );
    } catch {
      setError(`Could not open "${name}". Ensure it is a valid, unencrypted PDF.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    await loadPdf(file.name, new Uint8Array(buffer));
    e.target.value = '';
  };

  const handleLoadSample = async () => {
    const sample = await createSamplePdfBytes('Scanned Contract Pages', 4);
    await loadPdf('contract-4-pages.pdf', sample);
  };

  const rotatePage = (id: string, delta: number) => {
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, rotation: (p.rotation + delta + 360) % 360 } : p))
    );
  };

  const rotateAll = (delta: number) => {
    setPages((prev) => prev.map((p) => ({ ...p, rotation: (p.rotation + delta + 360) % 360 })));
  };

  const movePage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleSavePdf = async () => {
    if (!pdfBytes || pages.length === 0) return;
    const src = await PDFDocument.load(pdfBytes);
    const out = await PDFDocument.create();
    const indices = pages.map((p) => p.originalIndex);
    const copied = await out.copyPages(src, indices);

    copied.forEach((page, i) => {
      const existingAngle = page.getRotation().angle;
      page.setRotation(degrees((existingAngle + pages[i].rotation) % 360));
      out.addPage(page);
    });

    const outBytes = await out.save();
    downloadUint8ArrayAsFile(outBytes, `organized-${fileName || 'document.pdf'}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Rotate pages 90°/180°/270°, reorder sequence, or delete unwanted pages
        </span>
        <div className="flex flex-wrap items-center gap-2">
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
            onClick={() => rotateAll(90)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>Rotate All 90°</span>
          </button>
          <button
            type="button"
            disabled={pages.length === 0}
            onClick={handleSavePdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Save Clean PDF ({pages.length} pages)</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-950">
          <Upload className="h-7 w-7 text-indigo-500" />
          <span className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
            {fileName ? `Editing: ${fileName}` : 'Upload a PDF to rotate or reorder pages'}
          </span>
          <input type="file" accept="application/pdf" onChange={handleUpload} className="sr-only" />
        </label>

        {error && <p className="mt-3 text-xs font-medium text-rose-600">{error}</p>}

        {isLoading ? (
          <div className="mt-6 py-12 text-center text-xs text-slate-500">Loading PDF page thumbnails...</div>
        ) : pages.length > 0 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pages.map((page, idx) => (
              <div key={page.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <div className="flex h-44 items-center justify-center overflow-hidden rounded-lg bg-white p-2">
                  <img
                    src={page.previewUrl}
                    alt={`Page ${page.originalIndex + 1}`}
                    style={{ transform: `rotate(${page.rotation}deg)` }}
                    className="max-h-40 max-w-full object-contain transition-transform duration-200"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-300">
                  <span>Pos {idx + 1} (Orig #{page.originalIndex + 1})</span>
                  <span>{page.rotation}°</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-1">
                  <button
                    type="button"
                    aria-label={`Move page ${idx + 1} left`}
                    disabled={idx === 0}
                    onClick={() => movePage(idx, -1)}
                    className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Rotate page ${idx + 1}`}
                    onClick={() => rotatePage(page.id, 90)}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>+90°</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Move page ${idx + 1} right`}
                    disabled={idx === pages.length - 1}
                    onClick={() => movePage(idx, 1)}
                    className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete page ${idx + 1}`}
                    onClick={() => setPages((prev) => prev.filter((p) => p.id !== page.id))}
                    className="rounded border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50"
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
  );
}
