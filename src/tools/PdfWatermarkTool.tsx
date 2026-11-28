import { useState } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { Upload, Download, Sparkles, Stamp } from 'lucide-react';
import { createSamplePdfBytes, downloadUint8ArrayAsFile, formatBytes } from '../utils/pdfHelpers';

export function PdfWatermarkTool() {
  const [fileName, setFileName] = useState('');
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL — DRAFT');
  const [opacity, setOpacity] = useState(0.25);
  const [fontSize, setFontSize] = useState(42);
  const [position, setPosition] = useState<'diagonal' | 'footer'>('diagonal');
  const [includePageNumbers, setIncludePageNumbers] = useState(true);
  const [error, setError] = useState('');

  const loadPdf = async (name: string, bytes: Uint8Array) => {
    try {
      const doc = await PDFDocument.load(bytes);
      setFileName(name);
      setPdfBytes(bytes);
      setPageCount(doc.getPageCount());
      setError('');
    } catch {
      setError(`Could not open "${name}". Ensure it is a valid, unencrypted PDF.`);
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
    const sample = await createSamplePdfBytes('Client Pitch Proposal', 3);
    await loadPdf('client-pitch.pdf', sample);
  };

  const handleApplyAndDownload = async () => {
    if (!pdfBytes) return;
    const doc = await PDFDocument.load(pdfBytes);
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    const pages = doc.getPages();

    pages.forEach((page, idx) => {
      const { width, height } = page.getSize();
      if (watermarkText.trim()) {
        if (position === 'diagonal') {
          page.drawText(watermarkText, {
            x: width * 0.16,
            y: height * 0.42,
            size: fontSize,
            font,
            color: rgb(0.35, 0.35, 0.45),
            opacity,
            rotate: degrees(35),
          });
        } else {
          page.drawText(watermarkText, {
            x: 40,
            y: height - 34,
            size: Math.min(20, fontSize),
            font,
            color: rgb(0.35, 0.35, 0.45),
            opacity,
          });
        }
      }

      if (includePageNumbers) {
        const label = `Page ${idx + 1} of ${pages.length}`;
        page.drawText(label, {
          x: width - 110,
          y: 24,
          size: 10,
          font,
          color: rgb(0.3, 0.35, 0.45),
          opacity: 0.85,
        });
      }
    });

    const out = await doc.save();
    downloadUint8ArrayAsFile(out, `stamped-${fileName || 'document.pdf'}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Stamp text watermarks and automatic page numbers on every PDF page locally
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
            disabled={!pdfBytes}
            onClick={handleApplyAndDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Stamped PDF</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-950">
            <Upload className="h-7 w-7 text-indigo-500" />
            <span className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
              {fileName || 'Upload PDF Document'}
            </span>
            <span className="mt-1 font-mono text-xs text-slate-500">
              {pdfBytes ? `${pageCount} pages · ${formatBytes(pdfBytes.byteLength)}` : 'Private client-side stamping'}
            </span>
            <input type="file" accept="application/pdf" onChange={handleUpload} className="sr-only" />
          </label>
          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Stamp className="h-4 w-4 text-indigo-600" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Watermark &amp; Pagination Options
            </h2>
          </div>

          <div>
            <label htmlFor="pdf-wm-text" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Watermark Text
            </label>
            <input
              id="pdf-wm-text"
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Opacity</span>
                <span className="font-mono">{Math.round(opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.85}
                step={0.05}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="mt-1 w-full accent-indigo-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Font Size</span>
                <span className="font-mono">{fontSize} pt</span>
              </div>
              <input
                type="range"
                min={16}
                max={72}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="mt-1 w-full accent-indigo-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <select
              aria-label="Watermark position"
              value={position}
              onChange={(e) => setPosition(e.target.value as 'diagonal' | 'footer')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="diagonal">Diagonal Center Overlay</option>
              <option value="footer">Top Header Stamp</option>
            </select>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={includePageNumbers}
                onChange={(e) => setIncludePageNumbers(e.target.checked)}
                className="rounded text-indigo-600"
              />
              <span>Add bottom-right &ldquo;Page X of Y&rdquo; numbering</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
