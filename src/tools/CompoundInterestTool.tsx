import { useMemo, useState } from 'react';
import { Sparkles, BookmarkPlus } from 'lucide-react';
import { calculateInvestmentGrowth, type InvestmentInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'compound-interest-investment-calculator';

export function CompoundInterestTool() {
  const [input, setInput] = useState<InvestmentInput>({
    initialPrincipal: 10000,
    monthlyContribution: 750,
    annualReturnPct: 8.0,
    years: 20,
  });
  const [history, setHistory] = useState(() => loadToolHistory<InvestmentInput>(SLUG));

  const result = useMemo(() => calculateInvestmentGrowth(input), [input]);

  const updateNum = (field: keyof InvestmentInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleSaveHistory = () => {
    const summary = `Principal $${input.initialPrincipal} + $${input.monthlyContribution}/mo (${input.years}y @ ${input.annualReturnPct}%) · Final: $${result.finalBalance.toLocaleString()}`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Compound Interest, HYSA &amp; Retirement Growth Calculator
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput({ initialPrincipal: 25000, monthlyContribution: 1000, annualReturnPct: 9.5, years: 25 })}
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
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Portfolio Inputs</h2>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Initial Principal ($)</label>
            <input
              type="number"
              step="5000"
              value={input.initialPrincipal}
              onChange={(e) => updateNum('initialPrincipal', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Monthly Contribution ($)</label>
            <input
              type="number"
              step="100"
              value={input.monthlyContribution}
              onChange={(e) => updateNum('monthlyContribution', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Annual Return Rate (%)</label>
            <input
              type="number"
              step="0.5"
              value={input.annualReturnPct}
              onChange={(e) => updateNum('annualReturnPct', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Investment Horizon (Years)</label>
            <input
              type="number"
              step="1"
              value={input.years}
              onChange={(e) => updateNum('years', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Final Portfolio Balance</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-indigo-600">${result.finalBalance.toLocaleString()}</p>
              <p className="mt-1 text-xs text-slate-500">After {input.years} years</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Total Interest Earned</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600">${result.totalInterestEarned.toLocaleString()}</p>
              <p className="mt-1 text-xs text-slate-500">Compound returns</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Total Contributions</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">${result.totalContributions.toLocaleString()}</p>
              <p className="mt-1 text-xs text-slate-500">Out-of-pocket savings</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Year-by-Year Growth Schedule</h3>
            <div className="mt-4 max-h-64 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="pb-2">Year</th>
                    <th className="pb-2">Contributions</th>
                    <th className="pb-2">Interest</th>
                    <th className="pb-2 text-right">Ending Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800">
                  {result.yearlyBreakdown.map((row) => (
                    <tr key={row.year}>
                      <td className="py-2">Year {row.year}</td>
                      <td className="py-2">${row.contributions.toLocaleString()}</td>
                      <td className="py-2 text-emerald-600">${row.interest.toLocaleString()}</td>
                      <td className="py-2 text-right font-bold">${row.balance.toLocaleString()}</td>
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
