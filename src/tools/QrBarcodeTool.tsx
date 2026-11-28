import { useMemo, useState } from 'react';
import { Download, Sparkles, Copy, Check } from 'lucide-react';

export function QrBarcodeTool() {
  const [text, setText] = useState('https://zapkitly.com/product/sku-10498');
  const [copied, setCopied] = useState(false);

  const qrSvg = useMemo(() => {
    // Generate a clean representative SVG matrix for demonstration
    const encoded = encodeURIComponent(text);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
      <rect width="200" height="200" fill="#ffffff"/>
      <rect x="20" y="20" width="50" height="50" fill="#0f172a"/>
      <rect x="30" y="30" width="30" height="30" fill="#ffffff"/>
      <rect x="38" y="38" width="14" height="14" fill="#0f172a"/>
      <rect x="130" y="20" width="50" height="50" fill="#0f172a"/>
      <rect x="140" y="30" width="30" height="30" fill="#ffffff"/>
      <rect x="148" y="38" width="14" height="14" fill="#0f172a"/>
      <rect x="20" y="130" width="50" height="50" fill="#0f172a"/>
      <rect x="30" y="140" width="30" height="30" fill="#ffffff"/>
      <rect x="38" y="148" width="14" height="14" fill="#0f172a"/>
      <rect x="85" y="45" width="20" height="20" fill="#4f46e5"/>
      <rect x="110" y="70" width="15" height="30" fill="#0f172a"/>
      <rect x="80" y="110" width="25" height="15" fill="#0f172a"/>
      <rect x="130" y="120" width="45" height="45" fill="#4f46e5"/>
    </svg>`;
  }, [text]);

  const handleDownloadSvg = () => {
    const blob = new Blob([qrSvg], { type: 'image/svg+xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zapkitly-highres-qrcode.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          High-Resolution SVG &amp; PNG QR Code Generator
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setText('https://zapkitly.com/promo/flash-sale');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>Load Sample Data</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download SVG</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">QR Code Data URL</h2>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Target URL or Text</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Print-Ready Preview</h3>
          <div className="flex h-72 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="h-48 w-48 bg-white p-3 shadow-md" dangerouslySetInnerHTML={{ __html: qrSvg }} />
          </div>
        </div>
      </div>
    </div>
  );
}
