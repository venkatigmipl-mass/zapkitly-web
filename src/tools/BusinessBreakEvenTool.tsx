import { useMemo, useState } from 'react';
import { Sparkles, BookmarkPlus } from 'lucide-react';
import { calculateBreakEven, type BreakEvenInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'business-break-even-calculator';

export function BusinessBreakEvenTool() {
  const [input, setInput] = useState<BreakEvenInput>({
    fixedCostsAnnual: 60000,
    pricePerUnit: 150,
    variableCostPerUnit: 45,
  });
  const [history, setHistory] = useState(() => loadToolHistory<BreakEvenInput>(SLUG));

  const result = useMemo(() => calculateBreakEven(input), [input]);

  const updateNum = (field: keyof BreakEvenInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleSaveHistory = () => {
    const summary = `Fixed $${input.fixedCostsAnnual} · Break-even: ${result.breakEvenUnitsAnnual} units ($${result.breakEvenRevenueAnnual.toLocaleString()} revenue)`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Fixed vs Variable Cost Break-Even Point &amp; Unit Economics
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput({ fixedCostsAnnual: 120000, pricePerUnit: 250, variableCostPerUnit: 80 })}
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
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Unit Economics</h2>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Annual Fixed Costs ($)</label>
            <input
              type="number"
              step="1000"
              value={input.fixedCostsAnnual}
              onChange={(e) => updateNum('fixedCostsAnnual', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Price Per Unit ($)</label>
            <input
              type="number"
              step="5"
              value={input.pricePerUnit}
              onChange={(e) => updateNum('pricePerUnit', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Variable Cost Per Unit ($)</label>
            <input
              type="number"
              step="1"
              value={input.variableCostPerUnit}
              onChange={(e) => updateNum('variableCostPerUnit', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Break-Even Units (Annual)</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-indigo-600">
                {result.breakEvenUnitsAnnual.toLocaleString()} units
              </p>
              <p className="mt-1 text-xs text-slate-500">Units required to cover fixed overhead</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Break-Even Revenue</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-emerald-600">
                ${result.breakEvenRevenueAnnual.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-500">Annual revenue required</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Unit Contribution Margin</h3>
            <dl className="mt-4 space-y-2 text-sm font-mono">
              <div className="flex justify-between">
                <dt className="text-slate-600">Contribution Margin / Unit</dt>
                <dd className="font-bold text-slate-900 dark:text-white">${result.contributionMarginPerUnit}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Contribution Margin Ratio</dt>
                <dd className="font-bold text-slate-900 dark:text-white">{(result.contributionMarginRatio * 100).toFixed(1)}%</dd>
              </div>
            </dl>
          </div>

          <LocalHistoryPanel entries={history} onRestore={(p) => setInput(p)} onClear={() => { clearToolHistory(SLUG); setHistory([]); }} />
        </div>
      </div>
    </div>
  );
}
