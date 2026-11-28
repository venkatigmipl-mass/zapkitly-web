import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  Upload,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  Sparkles,
  BookmarkPlus,
  Download,
} from 'lucide-react';
import { calculatePodDpiMetrics } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'pod-300-dpi-checker';

interface PodHistoryPayload {
  width: number;
  height: number;
  fileName: string;
}

export function PodDpiCheckerTool() {
  const [widthPx, setWidthPx] = useState<number>(4500);
  const [heightPx, setHeightPx] = useState<number>(5400);
  const [fileName, setFileName] = useState<string>('tshirt-front-artwork.png');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState(() => loadToolHistory<PodHistoryPayload>(SLUG));
  const fileInputRef = useRef<HTMLInputElement>(null);

  const metrics = useMemo(() => calculatePodDpiMetrics(widthPx, heightPx), [widthPx, heightPx]);

  const inspectImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a PNG, JPG, WebP, or SVG image file.');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setWidthPx(img.naturalWidth || img.width);
        setHeightPx(img.naturalHeight || img.height);
        setFileName(file.name);
        setPreviewUrl(dataUrl);
      };
      img.onerror = () => {
        setUploadError('Could not read dimensions from this image file.');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) inspectImageFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) inspectImageFile(file);
  };

  const handleLoadSample = () => {
    setUploadError(null);
    setPreviewUrl(null);
    setFileName('sample-poster-highres.png');
    setWidthPx(5400);
    setHeightPx(7200);
  };

  const handleSaveHistory = () => {
    const summary = `${fileName} · ${metrics.widthPx}×${metrics.heightPx}px · Max 300 DPI: ${metrics.maxPrint300.widthIn}"×${metrics.maxPrint300.heightIn}"`;
    const next = saveToolHistory(SLUG, summary, {
      width: metrics.widthPx,
      height: metrics.heightPx,
      fileName,
    });
    setHistory(next);
  };

  const handleCopyReport = async () => {
    const text = [
      `ZapKitly POD 300 DPI Check: ${fileName}`,
      `Native Resolution: ${metrics.widthPx} × ${metrics.heightPx} px (${metrics.megapixels} MP, ${metrics.aspectRatioText})`,
      `Max Crisp Print (300 DPI): ${metrics.maxPrint300.widthIn}" × ${metrics.maxPrint300.heightIn}"`,
      `Max Large Print (150 DPI): ${metrics.maxPrint150.widthIn}" × ${metrics.maxPrint150.heightIn}"`,
      ...metrics.productChecks.map(
        (p) => `- ${p.name}: ${p.statusLabel} (${p.effectiveDpiAtTarget} DPI)`
      ),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  const handleDownloadSpec = () => {
    const rows = [
      ['Product Template', 'Required 300 DPI (px)', 'Your Effective DPI', 'Status'],
      ...metrics.productChecks.map((p) => [
        p.name,
        p.requiredPx300,
        String(p.effectiveDpiAtTarget),
        p.statusLabel,
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zapkitly-300dpi-report-${metrics.widthPx}x${metrics.heightPx}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Inspecting: <strong className="font-mono text-slate-900 dark:text-white">{fileName}</strong>
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>Load Sample Data</span>
          </button>
          <button
            type="button"
            onClick={handleSaveHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save to History</span>
          </button>
          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy Report'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSpec}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
              dragActive
                ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
                : 'border-slate-300 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-950/50'
            }`}
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={`Preview of ${fileName}`}
                className="mb-3 max-h-32 rounded-lg object-contain"
              />
            ) : (
              <Upload className="mb-3 h-7 w-7 text-slate-400" aria-hidden="true" />
            )}
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Drag &amp; drop artwork here
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              PNG, JPG, or WebP · Inspected 100% offline in browser
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              aria-label="Upload POD artwork file"
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Choose Image File
            </button>
          </div>

          {uploadError && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {uploadError}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pod-width"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Width (pixels)
              </label>
              <input
                id="pod-width"
                type="number"
                min="1"
                value={widthPx}
                onChange={(e) => setWidthPx(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="pod-height"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Height (pixels)
              </label>
              <input
                id="pod-height"
                type="number"
                min="1"
                value={heightPx}
                onChange={(e) => setHeightPx(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              Zero-Upscale Aspect Ratio Crop Guide
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              {metrics.cropGuides.map((crop) => (
                <li
                  key={crop.label}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950"
                >
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {crop.label} ({crop.ratioLabel})
                  </span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {crop.cropWidthPx}×{crop.cropHeightPx} px
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Max Crisp Print (300 DPI)
              </p>
              <p
                data-testid="max-300dpi-value"
                className="mt-1.5 font-mono text-xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400"
              >
                {metrics.maxPrint300.widthIn}&Prime; × {metrics.maxPrint300.heightIn}&Prime;
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Apparel &amp; close-up print
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Max Large Print (150 DPI)
              </p>
              <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {metrics.maxPrint150.widthIn}&Prime; × {metrics.maxPrint150.heightIn}&Prime;
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Posters &amp; wall canvas
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Canvas Specs
              </p>
              <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {metrics.aspectRatioText}
              </p>
              <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {metrics.megapixels} MP ({metrics.widthPx}×{metrics.heightPx})
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Print-on-Demand Product Pass / Fail Matrix
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="pb-2.5 font-medium">Product Template</th>
                    <th className="pb-2.5 font-medium">300 DPI Target</th>
                    <th className="pb-2.5 text-right font-medium">Your DPI</th>
                    <th className="pb-2.5 text-right font-medium">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {metrics.productChecks.map((check) => (
                    <tr key={check.id}>
                      <td className="py-3 font-medium text-slate-900 dark:text-slate-100">
                        {check.name}
                      </td>
                      <td className="py-3 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {check.requiredPx300}
                      </td>
                      <td className="py-3 text-right font-mono text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                        {check.effectiveDpiAtTarget} DPI
                      </td>
                      <td className="py-3 text-right">
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold ${
                            check.status === 'pass_300'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : check.status === 'pass_150'
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          }`}
                        >
                          {check.status === 'pass_300' ? (
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : check.status === 'pass_150' ? (
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{check.statusLabel}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <LocalHistoryPanel
            entries={history}
            onRestore={(payload) => {
              setWidthPx(payload.width);
              setHeightPx(payload.height);
              setFileName(payload.fileName);
            }}
            onClear={() => {
              clearToolHistory(SLUG);
              setHistory([]);
            }}
          />
        </div>
      </div>
    </div>
  );
}
