import { useMemo, useState } from 'react';
import { Sparkles, Copy, Check, Printer, Download } from 'lucide-react';
import { convertMarkdownToHtml } from '../utils/toolCalculations';

const SAMPLE_MD = `# ZapKitly Product Architecture Brief

Welcome to the **100% client-side** Markdown editor and HTML/PDF exporter.

## Core Advantages
* Zero backend latency and instant live preview
* Clean GitHub-Flavored Markdown formatting
* Export clean \`HTML5\` markup or print straight to PDF

### Inline Code Example
Use \`npm run build\` to verify production readiness before deploying to Cloudflare Pages.`;

export function MarkdownEditorTool() {
  const [markdown, setMarkdown] = useState(SAMPLE_MD);
  const [copied, setCopied] = useState(false);

  const htmlOutput = useMemo(() => convertMarkdownToHtml(markdown), [markdown]);

  const handleCopyHtml = async () => {
    await navigator.clipboard.writeText(htmlOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadHtml = () => {
    const doc = `<!doctype html><html><head><meta charset="utf-8"><title>Markdown Export</title></head><body style="font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;line-height:1.6;">${htmlOutput}</body></html>`;
    const blob = new Blob([doc], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zapkitly-markdown-export.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Live split-screen Markdown editor with clean HTML copy and print-to-PDF export
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMarkdown(SAMPLE_MD)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Load Sample Data</span>
          </button>
          <button
            type="button"
            onClick={handleCopyHtml}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied HTML' : 'Copy HTML'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download HTML</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <label htmlFor="md-editor-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Markdown Source
          </label>
          <textarea
            id="md-editor-input"
            rows={16}
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Rendered Live Preview
          </span>
          <div
            className="prose prose-sm dark:prose-invert max-w-none min-h-[340px] rounded-lg border border-slate-200 bg-slate-50 p-4 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
            dangerouslySetInnerHTML={{ __html: htmlOutput }}
          />
        </div>
      </div>
    </div>
  );
}
