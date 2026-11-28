import { useMemo, useState } from 'react';
import { Sparkles, Download, BookmarkPlus } from 'lucide-react';
import { calculateAmortization, type LoanInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'loan-mortgage-amortization-calculator';

export function LoanAmortizationTool() {
  const [input, setInput] = useState<LoanInput>({
    principal: 350000,
    annualInterestRatePct: 6.5,
    termYears: 30,
  });
  const [history, setHistory] = useState(() => loadToolHistory<LoanInput>(SLUG));

  const result = useMemo(() => calculateAmortization(input), [input]);

  const updateNum = (field: keyof LoanInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleSaveHistory = () => {
    const summary = `Loan $${input.principal.toLocaleString()} (${input.termYears}y @ ${input.annualInterestRatePct}%) · Payment: $${result.monthlyPayment}/mo`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Month', 'Payment', 'Principal', 'Interest', 'Ending Balance'],
      ...result.schedule.map((s) => [s.month, s.payment, s.principal, s.interest, s.balance]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zapkitly-amortization-schedule.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          US Loan, SBA Business Loan &amp; Mortgage Amortization Schedule
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput({ principal: 100000, annualInterestRatePct: 8.5, termYears: 10 })}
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
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Loan Parameters</h2>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Loan Principal ($)</label>
            <input
              type="number"
              step="10000"
              value={input.principal}
              onChange={(e) => updateNum('principal', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Interest Rate (%)</label>
            <input
              type="number"
              step="0.25"
              value={input.annualInterestRatePct}
              onChange={(e) => updateNum('annualInterestRatePct', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Term (Years)</label>
            <input
              type="number"
              step="1"
              value={input.termYears}
              onChange={(e) => updateNum('termYears', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Monthly Payment</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-indigo-600">${result.monthlyPayment.toLocaleString()}</p>
              <p className="mt-1 text-xs text-slate-500">Principal &amp; interest</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Total Interest</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-600">${result.totalInterest.toLocaleString()}</p>
              <p className="mt-1 text-xs text-slate-500">Over {input.termYears} years</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Total Payments</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">${result.totalPaid.toLocaleString()}</p>
              <p className="mt-1 text-xs text-slate-500">Principal + interest</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Amortization Schedule Preview</h3>
            <div className="mt-4 max-h-64 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="pb-2">Month</th>
                    <th className="pb-2">Payment</th>
                    <th className="pb-2">Principal</th>
                    <th className="pb-2">Interest</th>
                    <th className="pb-2 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800">
                  {result.schedule.map((row) => (
                    <tr key={row.month}>
                      <td className="py-2">M{row.month}</td>
                      <td className="py-2">${row.payment.toLocaleString()}</td>
                      <td className="py-2 text-emerald-600">${row.principal.toLocaleString()}</td>
                      <td className="py-2 text-rose-600">${row.interest.toLocaleString()}</td>
                      <td className="py-2 text-right">${row.balance.toLocaleString()}</td>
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
