import { useMemo, useState } from 'react';
import { Sparkles, Copy, Check } from 'lucide-react';
import { compareTextDiff } from '../utils/toolCalculations';

const SAMPLE_ORIG = `1. Client shall deliver creative assets by Friday.
2. Payment terms are Net 30 from invoice receipt.
3. Hosting fees are billed monthly at $49/month.`;

const SAMPLE_MOD = `1. Client shall deliver creative assets by Wednesday.
2. Payment terms are Net 15 from invoice receipt.
3. Hosting fees are billed annually at $490/year.
4. Priority Slack support included.`;

export function TextDiffTool() {
  const [original, setOriginal] = useState(SAMPLE_ORIG);
  const [modified, setModified] = useState(SAMPLE_MOD);
  const [copied, setCopied] = useState(false);

  const diffRows = useMemo(() => compareTextDiff(original, modified), [original, modified]);
  const addedCount = diffRows.filter((r) => r.type === 'added').length;
  const removedCount = diffRows.filter((r) => r.type === 'removed').length;

  const handleCopyDiff = async () => {
    const patch = diffRows.map((r) => r.content).join('\n');
    await navigator.clipboard.writeText(patch);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="rounded bg-emerald-50 px-2 py-1 font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            +{addedCount} Additions
          </span>
          <span className="rounded bg-rose-50 px-2 py-1 font-semibold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
            -{removedCount} Removals
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOriginal(SAMPLE_ORIG);
              setModified(SAMPLE_MOD);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Load Sample Data</span>
          </button>
          <button
            type="button"
            onClick={handleCopyDiff}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied Diff' : 'Copy Diff Output'}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <label htmlFor="diff-orig" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Original Text
          </label>
          <textarea
            id="diff-orig"
            rows={8}
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <label htmlFor="diff-mod" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Modified Text
          </label>
          <textarea
            id="diff-mod"
            rows={8}
            value={modified}
            onChange={(e) => setModified(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-3">
          Line-by-Line Comparison
        </h2>
        <div className="overflow-hidden rounded-lg border border-slate-200 font-mono text-xs dark:border-slate-800">
          {diffRows.map((row, idx) => (
            <div
              key={idx}
              className={`flex gap-3 px-3 py-1.5 ${
                row.type === 'added'
                  ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : row.type === 'removed'
                    ? 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                    : 'bg-white text-slate-700 dark:bg-slate-950 dark:text-slate-300'
              }`}
            >
              <span className="w-8 shrink-0 text-slate-400 select-none">{row.lineNo}</span>
              <span className="whitespace-pre-wrap break-all">{row.content}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
