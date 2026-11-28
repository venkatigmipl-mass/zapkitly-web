import { useMemo, useState } from 'react';
import { Sparkles, BookmarkPlus } from 'lucide-react';
import { calculateRoasMetrics, type RoasInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'roas-ad-spend-roi-calculator';

export function RoasRoiTool() {
  const [input, setInput] = useState<RoasInput>({
    adSpend: 1500,
    cpc: 1.25,
    conversionRatePct: 2.5,
    aov: 75.0,
    productCogs: 22.0,
  });
  const [history, setHistory] = useState(() => loadToolHistory<RoasInput>(SLUG));

  const result = useMemo(() => calculateRoasMetrics(input), [input]);

  const updateNum = (field: keyof RoasInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleSaveHistory = () => {
    const summary = `Ad Spend $${input.adSpend} · ROAS: ${result.roas}x · Net Profit: $${result.netProfit}`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Facebook &amp; Google Ads ROAS, CPA &amp; Break-Even Margin Calculator
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput({ adSpend: 3000, cpc: 1.80, conversionRatePct: 3.0, aov: 95.0, productCogs: 28.0 })}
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
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Ad Campaign Metrics</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Ad Spend ($)</label>
              <input
                type="number"
                step="100"
                value={input.adSpend}
                onChange={(e) => updateNum('adSpend', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Cost Per Click (CPC $)</label>
              <input
                type="number"
                step="0.05"
                value={input.cpc}
                onChange={(e) => updateNum('cpc', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Conversion Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={input.conversionRatePct}
                onChange={(e) => updateNum('conversionRatePct', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Average Order Value (AOV $)</label>
              <input
                type="number"
                step="1"
                value={input.aov}
                onChange={(e) => updateNum('aov', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Product Unit COGS ($)</label>
            <input
              type="number"
              step="0.5"
              value={input.productCogs}
              onChange={(e) => updateNum('productCogs', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Return on Ad Spend</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-indigo-600">{result.roas}x</p>
              <p className="mt-1 text-xs text-slate-500">Break-even: {result.breakEvenRoas}x</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Net Ad Profit</p>
              <p className={`mt-1 font-mono text-2xl font-bold tabular-nums ${result.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                ${result.netProfit.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-slate-500">{result.orders} total orders</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Cost Per Acquisition</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">${result.cpa}</p>
              <p className="mt-1 text-xs text-slate-500">{result.clicks} total clicks</p>
            </div>
          </div>

          <LocalHistoryPanel entries={history} onRestore={(p) => setInput(p)} onClear={() => { clearToolHistory(SLUG); setHistory([]); }} />
        </div>
      </div>
    </div>
  );
}
