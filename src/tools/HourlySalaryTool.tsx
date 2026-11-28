import { useMemo, useState } from 'react';
import { Sparkles, BookmarkPlus } from 'lucide-react';
import { calculateHourlyPaycheck, type HourlyPaycheckInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'hourly-to-salary-paycheck-calculator';

export function HourlySalaryTool() {
  const [input, setInput] = useState<HourlyPaycheckInput>({
    hourlyWage: 35.0,
    hoursPerWeek: 40,
    weeksPerYear: 52,
    estimatedTaxRatePct: 24,
  });
  const [history, setHistory] = useState(() => loadToolHistory<HourlyPaycheckInput>(SLUG));

  const result = useMemo(() => calculateHourlyPaycheck(input), [input]);

  const updateNum = (field: keyof HourlyPaycheckInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleSaveHistory = () => {
    const summary = `$${input.hourlyWage}/hr (${input.hoursPerWeek} hrs/wk) · Gross Annual: $${result.grossAnnual.toLocaleString()} · Net Annual: $${result.estimatedNetAnnual.toLocaleString()}`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          US Hourly Wage to Annual Salary &amp; Take-Home Pay Estimator
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput({ hourlyWage: 55.0, hoursPerWeek: 40, weeksPerYear: 52, estimatedTaxRatePct: 28 })}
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
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Wage &amp; Schedule</h2>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Hourly Wage ($)</label>
            <input
              type="number"
              step="1"
              value={input.hourlyWage}
              onChange={(e) => updateNum('hourlyWage', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Hours Per Week</label>
            <input
              type="number"
              step="1"
              value={input.hoursPerWeek}
              onChange={(e) => updateNum('hoursPerWeek', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Weeks Worked Per Year</label>
            <input
              type="number"
              step="1"
              value={input.weeksPerYear}
              onChange={(e) => updateNum('weeksPerYear', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Estimated Tax Withholding (%)</label>
            <input
              type="number"
              step="1"
              value={input.estimatedTaxRatePct}
              onChange={(e) => updateNum('estimatedTaxRatePct', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Gross Annual Salary</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-indigo-600">${result.grossAnnual.toLocaleString()}</p>
              <p className="mt-1 text-xs text-slate-500">Before taxes</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Estimated Net Annual Take-Home</p>
              <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-emerald-600">${result.estimatedNetAnnual.toLocaleString()}</p>
              <p className="mt-1 text-xs text-slate-500">After {input.estimatedTaxRatePct}% tax withholding</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Paycheck Breakdown</h3>
            <dl className="mt-4 space-y-2 text-sm font-mono">
              <div className="flex justify-between">
                <dt className="text-slate-600">Weekly Gross</dt>
                <dd className="font-bold text-slate-900 dark:text-white">${result.grossWeekly.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Bi-Weekly Gross</dt>
                <dd className="font-bold text-slate-900 dark:text-white">${result.grossBiWeekly.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Bi-Weekly Net Take-Home</dt>
                <dd className="font-bold text-emerald-600">${result.estimatedNetBiWeekly.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Monthly Gross</dt>
                <dd className="font-bold text-slate-900 dark:text-white">${result.grossMonthly.toLocaleString()}</dd>
              </div>
            </dl>
          </div>

          <LocalHistoryPanel entries={history} onRestore={(p) => setInput(p)} onClear={() => { clearToolHistory(SLUG); setHistory([]); }} />
        </div>
      </div>
    </div>
  );
}
