import { useMemo, useState } from 'react';
import { Sparkles, BookmarkPlus } from 'lucide-react';
import { calculateSalesTax, type SalesTaxInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'sales-tax-vat-gst-calculator';

export function SalesTaxVatTool() {
  const [input, setInput] = useState<SalesTaxInput>({
    amount: 150.0,
    taxRatePct: 8.25,
    mode: 'exclusive',
  });
  const [history, setHistory] = useState(() => loadToolHistory<SalesTaxInput>(SLUG));

  const result = useMemo(() => calculateSalesTax(input), [input]);

  const updateNum = (field: keyof SalesTaxInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleSaveHistory = () => {
    const summary = `${input.mode.toUpperCase()} Tax (${input.taxRatePct}%) · Net: $${result.netAmount} · Tax: $${result.taxAmount} · Gross: $${result.grossAmount}`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          US Sales Tax, EU VAT &amp; Global Tax Inclusive/Exclusive Calculator
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput({ amount: 500, taxRatePct: 20, mode: 'inclusive' })}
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
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Tax Parameters</h2>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Calculation Mode</label>
            <select
              value={input.mode}
              onChange={(e) => setInput((prev) => ({ ...prev, mode: e.target.value as any }))}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="exclusive">Exclusive (Add tax to net price)</option>
              <option value="inclusive">Inclusive (Extract tax from gross total)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {input.mode === 'exclusive' ? 'Net Amount ($)' : 'Gross Total ($)'}
            </label>
            <input
              type="number"
              step="10"
              value={input.amount}
              onChange={(e) => updateNum('amount', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Tax Rate Percentage (%)</label>
            <input
              type="number"
              step="0.25"
              value={input.taxRatePct}
              onChange={(e) => updateNum('taxRatePct', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Net Amount</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">${result.netAmount.toFixed(2)}</p>
              <p className="mt-1 text-xs text-slate-500">Pre-tax subtotal</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Tax Amount</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-indigo-600">${result.taxAmount.toFixed(2)}</p>
              <p className="mt-1 text-xs text-slate-500">{input.taxRatePct}% rate</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Gross Total</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600">${result.grossAmount.toFixed(2)}</p>
              <p className="mt-1 text-xs text-slate-500">Total invoice sum</p>
            </div>
          </div>

          <LocalHistoryPanel entries={history} onRestore={(p) => setInput(p)} onClear={() => { clearToolHistory(SLUG); setHistory([]); }} />
        </div>
      </div>
    </div>
  );
}
