import { useMemo, useState } from 'react';
import { Sparkles, BookmarkPlus } from 'lucide-react';
import { calculateSaasMetrics, type SaasInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'saas-mrr-churn-ltv-calculator';

export function SaasMrrTool() {
  const [input, setInput] = useState<SaasInput>({
    currentMrr: 12500,
    arpu: 79,
    monthlyChurnPct: 2.5,
    monthlyGrowthPct: 7.0,
    grossMarginPct: 80,
  });
  const [history, setHistory] = useState(() => loadToolHistory<SaasInput>(SLUG));

  const result = useMemo(() => calculateSaasMetrics(input), [input]);

  const updateNum = (field: keyof SaasInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleSaveHistory = () => {
    const summary = `MRR $${input.currentMrr} · Ending ARR $${result.endingArr.toLocaleString()} · LTV $${result.ltv}`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          SaaS MRR, ARR, Churn Rate &amp; Customer LTV Forecaster
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput({ currentMrr: 25000, arpu: 120, monthlyChurnPct: 1.8, monthlyGrowthPct: 8.5, grossMarginPct: 85 })}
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
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">SaaS Metrics</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Current MRR ($)</label>
              <input
                type="number"
                step="500"
                value={input.currentMrr}
                onChange={(e) => updateNum('currentMrr', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">ARPU ($)</label>
              <input
                type="number"
                step="5"
                value={input.arpu}
                onChange={(e) => updateNum('arpu', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Monthly Churn (%)</label>
              <input
                type="number"
                step="0.1"
                value={input.monthlyChurnPct}
                onChange={(e) => updateNum('monthlyChurnPct', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Monthly Growth (%)</label>
              <input
                type="number"
                step="0.5"
                value={input.monthlyGrowthPct}
                onChange={(e) => updateNum('monthlyGrowthPct', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Gross Margin (%)</label>
            <input
              type="number"
              step="1"
              value={input.grossMarginPct}
              onChange={(e) => updateNum('grossMarginPct', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Ending ARR (Month 12)</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-indigo-600">${result.endingArr.toLocaleString()}</p>
              <p className="mt-1 text-xs text-slate-500">From ${result.startingArr.toLocaleString()} starting ARR</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Customer LTV</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600">${result.ltv.toLocaleString()}</p>
              <p className="mt-1 text-xs text-slate-500">Lifetime value per user</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Month 12 Customers</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {result.projectedMonths[11].activeCustomers.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-500">Active subscribers</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">12-Month MRR Trajectory</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="pb-2">Month</th>
                    <th className="pb-2">MRR</th>
                    <th className="pb-2">ARR</th>
                    <th className="pb-2 text-right">Customers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800">
                  {result.projectedMonths.map((m) => (
                    <tr key={m.month}>
                      <td className="py-2">Month {m.month}</td>
                      <td className="py-2 text-indigo-600">${Math.round(m.mrr).toLocaleString()}</td>
                      <td className="py-2">${Math.round(m.arr).toLocaleString()}</td>
                      <td className="py-2 text-right">{m.activeCustomers.toLocaleString()}</td>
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
