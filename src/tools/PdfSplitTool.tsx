import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Upload, Download, Sparkles, Scissors } from 'lucide-react';
import { createSamplePdfBytes, downloadUint8ArrayAsFile, formatBytes, parsePageRanges } from '../utils/pdfHelpers';

export function PdfSplitTool() {
  const [fileName, setFileName] = useState('');
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rangeInput, setRangeInput] = useState('1-2, 4');
  const [isSplitting, setIsSplitting] = useState(false);
  const [error, setError] = useState('');

  const loadPdfBytes = async (name: string, bytes: Uint8Array) => {
    try {
      const doc = await PDFDocument.load(bytes);
      const count = doc.getPageCount();
      setFileName(name);
      setPdfBytes(bytes);
      setPageCount(count);
      setRangeInput(count >= 3 ? `1-2, ${count}` : `1-${count}`);
      setError('');
    } catch {
      setError(`Could not open "${name}". Ensure it is a valid, unencrypted PDF.`);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    await loadPdfBytes(file.name, new Uint8Array(buffer));
    e.target.value = '';
  };

  const handleLoadSample = async () => {
    const sample = await createSamplePdfBytes('Quarterly Financial Packet', 5);
    await loadPdfBytes('quarterly-packet-5-pages.pdf', sample);
  };

  const selectedIndices = pageCount > 0 ? parsePageRanges(rangeInput, pageCount) : [];

  const handleExtract = async () => {
    if (!pdfBytes || selectedIndices.length === 0) return;
    setIsSplitting(true);
    setError('');
    try {
      const src = await PDFDocument.load(pdfBytes);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, selectedIndices);
      copied.forEach((p) => out.addPage(p));
      const outBytes = await out.save();
      downloadUint8ArrayAsFile(outBytes, `extracted-${fileName || 'pages.pdf'}`);
    } catch {
      setError('Failed to extract pages from this PDF.');
    } finally {
      setIsSplitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Extract specific page ranges into a standalone PDF locally
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Load Sample 5-Page PDF</span>
          </button>
          <button
            type="button"
            disabled={!pdfBytes || selectedIndices.length === 0 || isSplitting}
            onClick={handleExtract}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isSplitting ? 'Extracting...' : `Download Extracted PDF (${selectedIndices.length} pages)`}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition-colors hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-950">
            <Upload className="h-8 w-8 text-indigo-500" />
            <span className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
              {fileName ? `Loaded: ${fileName}` : 'Upload a PDF to split'}
            </span>
            <span className="mt-1 font-mono text-xs text-slate-500">
              {pdfBytes ? `${pageCount} pages · ${formatBytes(pdfBytes.byteLength)}` : 'Supports multi-page PDF documents'}
            </span>
            <input type="file" accept="application/pdf" onChange={handleUpload} className="sr-only" />
          </label>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Scissors className="h-4 w-4 text-indigo-600" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Page Range Selection
            </h2>
          </div>

          <div>
            <label htmlFor="pdf-split-ranges" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Pages or Ranges (e.g., 1-3, 5, 8-10)
            </label>
            <input
              id="pdf-split-ranges"
              type="text"
              value={rangeInput}
              onChange={(e) => setRangeInput(e.target.value)}
              placeholder="1-3, 5"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-950">
            {!pdfBytes ? (
              <p className="text-slate-500">Upload a PDF or click &ldquo;Load Sample 5-Page PDF&rdquo; to preview extracted pages.</p>
            ) : selectedIndices.length === 0 ? (
              <p className="text-amber-600">No valid pages matched. Enter page numbers between 1 and {pageCount}.</p>
            ) : (
              <p className="font-mono text-emerald-700 dark:text-emerald-300">
                Pages to extract ({selectedIndices.length} of {pageCount}): {selectedIndices.map((i) => i + 1).join(', ')}
              </p>
            )}
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600">{error}</p>
          )}
        </div>
      </div>
    </div>
  );
}
