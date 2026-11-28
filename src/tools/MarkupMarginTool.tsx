import { useMemo, useState } from 'react';
import { Sparkles, BookmarkPlus } from 'lucide-react';
import { calculateMarkupMargin, type MarkupMarginInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'markup-vs-margin-calculator';

export function MarkupMarginTool() {
  const [input, setInput] = useState<MarkupMarginInput>({
    cost: 40.0,
    markupPct: 75.0,
  });
  const [history, setHistory] = useState(() => loadToolHistory<MarkupMarginInput>(SLUG));

  const result = useMemo(() => calculateMarkupMargin(input), [input]);

  const updateNum = (field: keyof MarkupMarginInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleSaveHistory = () => {
    const summary = `Cost $${input.cost} · Markup ${input.markupPct}% → Price $${result.sellingPrice} (${result.marginPct}% margin)`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Wholesale Markup % vs Gross Profit Margin % Converter &amp; Pricing Table
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput({ cost: 25.0, markupPct: 100.0 })}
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
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Cost &amp; Markup</h2>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Product Cost ($)</label>
            <input
              type="number"
              step="5"
              value={input.cost}
              onChange={(e) => updateNum('cost', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Markup Percentage (%)</label>
            <input
              type="number"
              step="5"
              value={input.markupPct}
              onChange={(e) => updateNum('markupPct', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Retail Selling Price</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-indigo-600">${result.sellingPrice.toFixed(2)}</p>
              <p className="mt-1 text-xs text-slate-500">Cost + markup</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Gross Profit Margin</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600">{result.marginPct}%</p>
              <p className="mt-1 text-xs text-slate-500">Profit ÷ Selling Price</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Gross Profit Dollars</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">${result.grossProfit.toFixed(2)}</p>
              <p className="mt-1 text-xs text-slate-500">Per unit sold</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Pricing Matrix (10% to 100% Markup)</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="pb-2">Markup</th>
                    <th className="pb-2">Selling Price</th>
                    <th className="pb-2 text-right">Profit Margin %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800">
                  {result.matrix.map((row) => (
                    <tr key={row.markup}>
                      <td className="py-2">{row.markup}% Markup</td>
                      <td className="py-2 text-indigo-600">${row.price.toFixed(2)}</td>
                      <td className="py-2 text-right font-bold text-emerald-600">{row.margin}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <LocalHistoryPanel entries={history} onRestore={(p) => setInput(p)} onClear={() => { clearToolHistory(SLUG); setHistory([]); }} />
        </div>
      </div>
    </div>
  );
}
