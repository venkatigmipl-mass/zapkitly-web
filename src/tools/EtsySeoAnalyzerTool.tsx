import { useMemo, useState } from 'react';
import { Sparkles, Copy, Check, BookmarkPlus } from 'lucide-react';
import { analyzeEtsySeo, type EtsySeoInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'etsy-seo-tag-title-analyzer';

export function EtsySeoAnalyzerTool() {
  const [input, setInput] = useState<EtsySeoInput>({
    title: 'Personalized Leather Wallet, Custom Engraved Mens Bifold Wallet, Anniversary Gift for Him, Groomsmen Gift',
    tagsText: 'leather wallet, personalized wallet, custom engraved wallet, mens bifold, anniversary gift, groomsmen gift, father day gift, brown leather, minimalist wallet, boyfriend gift, wallet for men, engraved leather, custom gift',
  });
  const [history, setHistory] = useState(() => loadToolHistory<EtsySeoInput>(SLUG));
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => analyzeEtsySeo(input), [input]);

  const handleSaveHistory = () => {
    const summary = `Score ${result.longTailScore}/100 · ${result.tagCount}/13 tags · Title: ${result.titleLength} chars`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(input.tagsText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Etsy Listing Title &amp; 13-Tag SEO Optimizer
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput({
              title: 'Handmade Ceramic Coffee Mug, Cute Cat Coffee Cup, Ceramic Tea Mug, Birthday Gift for Cat Lover',
              tagsText: 'ceramic mug, cat coffee mug, cute coffee cup, ceramic tea mug, cat lover gift, birthday gift, coffee lover, handmade mug, kitty mug, funny mug, animal mug, unique mug, pottery mug',
            })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>Load Sample Data</span>
          </button>
          <button
            type="button"
            onClick={handleSaveHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            <span>Save to History</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied Tags' : 'Copy All Tags'}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Listing Inputs</h2>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Listing Title ({input.title.length}/140 chars)</label>
            <textarea
              value={input.title}
              onChange={(e) => setInput((prev) => ({ ...prev, title: e.target.value }))}
              rows={3}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">13 Comma-Separated Tags ({result.tagCount}/13)</label>
            <textarea
              value={input.tagsText}
              onChange={(e) => setInput((prev) => ({ ...prev, tagsText: e.target.value }))}
              rows={6}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Long-Tail Keyword Score</p>
              <p className="mt-1 font-mono text-3xl font-bold text-indigo-600">{result.longTailScore}/100</p>
              <p className="mt-1 text-xs text-slate-500">{result.tagCount} unique tags indexed</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Title Length Check</p>
              <p className={`mt-1 font-mono text-3xl font-bold ${result.titleValid ? 'text-emerald-600' : 'text-amber-600'}`}>
                {result.titleLength} chars
              </p>
              <p className="mt-1 text-xs text-slate-500">{result.titleValid ? 'Optimal (40–140 chars)' : 'Needs adjustment'}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Optimization Recommendations</h3>
            <ul className="mt-3 space-y-2 text-xs">
              {result.recommendations.map((rec, i) => (
                <li key={i} className="rounded-lg bg-slate-50 p-3 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          <LocalHistoryPanel entries={history} onRestore={(p) => setInput(p)} onClear={() => { clearToolHistory(SLUG); setHistory([]); }} />
        </div>
      </div>
    </div>
  );
}
