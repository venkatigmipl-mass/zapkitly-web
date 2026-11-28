import { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Upload, Download, Sparkles, Gauge } from 'lucide-react';
import { createSamplePdfBytes, formatBytes, renderPdfPagesToDataUrls } from '../utils/pdfHelpers';

const QUALITY_PRESETS = [
  { id: 'web', label: 'Web Compact (72 DPI)', dpi: 72, jpegQuality: 0.6 },
  { id: 'standard', label: 'Standard Balanced (150 DPI)', dpi: 150, jpegQuality: 0.78 },
  { id: 'high', label: 'High Print Quality (220 DPI)', dpi: 220, jpegQuality: 0.88 },
] as const;

export function PdfCompressTool() {
  const [fileName, setFileName] = useState('');
  const [originalBytes, setOriginalBytes] = useState<Uint8Array | null>(null);
  const [compressedBytes, setCompressedBytes] = useState<Uint8Array | null>(null);
  const [presetId, setPresetId] = useState<'web' | 'standard' | 'high'>('standard');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    setFileName(file.name);
    setOriginalBytes(new Uint8Array(buffer));
    setCompressedBytes(null);
    setError('');
    e.target.value = '';
  };

  const handleLoadSample = async () => {
    const bytes = await createSamplePdfBytes('Heavy Presentation Deck', 3);
    setFileName('sample-deck.pdf');
    setOriginalBytes(bytes);
    setCompressedBytes(null);
    setError('');
  };

  const handleCompress = async () => {
    if (!originalBytes) return;
    setIsProcessing(true);
    setError('');
    try {
      const preset = QUALITY_PRESETS.find((p) => p.id === presetId) ?? QUALITY_PRESETS[1];
      const renderedPages = await renderPdfPagesToDataUrls(
        originalBytes,
        preset.dpi,
        'image/jpeg',
        preset.jpegQuality
      );
      if (renderedPages.length === 0) {
        throw new Error('No pages could be rendered.');
      }

      const first = renderedPages[0];
      const pdf = new jsPDF({
        orientation: first.width > first.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [first.width, first.height],
        compress: true,
      });

      renderedPages.forEach((page, idx) => {
        if (idx > 0) {
          pdf.addPage([page.width, page.height], page.width > page.height ? 'landscape' : 'portrait');
        }
        pdf.addImage(page.dataUrl, 'JPEG', 0, 0, page.width, page.height, undefined, 'FAST');
      });

      const arrayBuffer = pdf.output('arraybuffer');
      setCompressedBytes(new Uint8Array(arrayBuffer));
    } catch {
      setError('Could not compress this PDF. Verify it is a valid, unencrypted PDF document.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!compressedBytes) return;
    const blob = new Blob([new Uint8Array(compressedBytes)], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compressed-${fileName || 'document.pdf'}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const origSize = originalBytes?.byteLength ?? 0;
  const compSize = compressedBytes?.byteLength ?? 0;
  const deltaPct = origSize > 0 && compSize > 0 ? Math.round(((origSize - compSize) / origSize) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Re-render PDF pages locally at selectable DPI presets for smaller email attachments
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
            disabled={!originalBytes || isProcessing}
            onClick={handleCompress}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Gauge className="h-3.5 w-3.5" />
            <span>{isProcessing ? 'Optimizing...' : 'Compress PDF'}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition-colors hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-950">
            <Upload className="h-8 w-8 text-indigo-500" />
            <span className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
              {fileName ? `Loaded: ${fileName}` : 'Upload PDF to optimize'}
            </span>
            <span className="mt-1 font-mono text-xs text-slate-500">
              {originalBytes ? `Original Size: ${formatBytes(origSize)}` : '100% browser-based compression'}
            </span>
            <input type="file" accept="application/pdf" onChange={handleUpload} className="sr-only" />
          </label>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            DPI Quality Preset
          </h2>
          <div className="space-y-2">
            {QUALITY_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setPresetId(preset.id)}
                className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors ${
                  presetId === preset.id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                }`}
              >
                <span>{preset.label}</span>
                <span className="font-mono">{Math.round(preset.jpegQuality * 100)}% JPEG</span>
              </button>
            ))}
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          {compressedBytes && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    Optimized Size: {formatBytes(compSize)}
                  </p>
                  <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
                    {deltaPct >= 0 ? `Saved ${deltaPct}% vs original` : `Re-encoded at ${presetId.toUpperCase()} DPI`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
