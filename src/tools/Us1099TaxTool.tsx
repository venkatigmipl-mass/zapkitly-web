import { useMemo, useState } from 'react';
import { Copy, Check, Download, Sparkles, BookmarkPlus } from 'lucide-react';
import {
  calculate1099Taxes,
  type FilingStatus,
  type Tax1099Input,
} from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'us-1099-freelance-tax-calculator';

const DEFAULT_INPUT: Tax1099Input = {
  grossAnnualIncome: 95000,
  businessExpenses: 8500,
  filingStatus: 'single',
  stateTaxRatePct: 5,
  billableHoursPerWeek: 30,
  weeksWorkedPerYear: 48,
  targetTakeHomeAnnual: 85000,
};

const SAMPLE_INPUT: Tax1099Input = {
  grossAnnualIncome: 132000,
  businessExpenses: 14000,
  filingStatus: 'single',
  stateTaxRatePct: 6.5,
  billableHoursPerWeek: 28,
  weeksWorkedPerYear: 46,
  targetTakeHomeAnnual: 110000,
};

export function Us1099TaxTool() {
  const [input, setInput] = useState<Tax1099Input>(DEFAULT_INPUT);
  const [history, setHistory] = useState(() => loadToolHistory<Tax1099Input>(SLUG));
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => calculate1099Taxes(input), [input]);

  const updateNum = (field: keyof Tax1099Input, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleLoadSample = () => {
    setInput(SAMPLE_INPUT);
  };

  const handleSaveHistory = () => {
    const summary = `1099 Gross $${input.grossAnnualIncome.toLocaleString()} · Quarterly IRS $${result.estimatedQuarterlyPayment.toLocaleString()} · Target Rate $${result.requiredBillableHourlyRate}/hr`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  const handleCopySummary = async () => {
    const text = [
      'ZapKitly US 1099 Tax & Hourly Rate Summary',
      `Net Schedule C Profit: $${result.netBusinessProfit.toLocaleString()}`,
      `Self-Employment Tax (15.3%): $${result.selfEmploymentTax.toLocaleString()}`,
      `QBI 20% Deduction Estimate: -$${result.qbiDeductionEstimate.toLocaleString()}`,
      `Federal Income Tax: $${result.federalIncomeTax.toLocaleString()}`,
      `State Income Tax: $${result.stateIncomeTax.toLocaleString()}`,
      `Quarterly 1040-ES Reserve: $${result.estimatedQuarterlyPayment.toLocaleString()} / quarter`,
      `Estimated Annual Take-Home: $${result.netTakeHomeAnnual.toLocaleString()}`,
      `Required Billable Hourly Rate for $${input.targetTakeHomeAnnual.toLocaleString()} Take-Home: $${result.requiredBillableHourlyRate.toFixed(2)}/hr`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Tax Line Item', 'Amount (USD)'],
      ['Gross 1099 Income', input.grossAnnualIncome.toFixed(2)],
      ['Business Expenses', input.businessExpenses.toFixed(2)],
      ['Net Business Profit', result.netBusinessProfit.toFixed(2)],
      ['Taxable SE Base (92.35%)', result.taxableSeBase.toFixed(2)],
      ['Self-Employment Tax', result.selfEmploymentTax.toFixed(2)],
      ['Deductible Half SE Tax', result.deductibleHalfSeTax.toFixed(2)],
      ['QBI 20% Deduction Estimate', result.qbiDeductionEstimate.toFixed(2)],
      ['Federal Income Tax', result.federalIncomeTax.toFixed(2)],
      ['State Income Tax', result.stateIncomeTax.toFixed(2)],
      ['Total Annual Tax', result.totalAnnualTax.toFixed(2)],
      ['Quarterly Estimated Payment', result.estimatedQuarterlyPayment.toFixed(2)],
      ['Net Annual Take-Home', result.netTakeHomeAnnual.toFixed(2)],
      ['Target Billable Hourly Rate', result.requiredBillableHourlyRate.toFixed(2)],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zapkitly-us-1099-tax-estimate.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
          {([
            { id: 'single', label: 'Single Filer' },
            { id: 'married_joint', label: 'Married Filing Jointly' },
          ] as { id: FilingStatus; label: string }[]).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setInput((prev) => ({ ...prev, filingStatus: opt.id }))}
              className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                input.filingStatus === opt.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>Load Sample Data</span>
          </button>
          <button
            type="button"
            onClick={handleSaveHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save to History</span>
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy Estimate'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Income, Deductions &amp; Hourly Target
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tax-gross"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Gross Annual 1099 ($)
              </label>
              <input
                id="tax-gross"
                type="number"
                min="0"
                step="500"
                value={input.grossAnnualIncome}
                onChange={(e) => updateNum('grossAnnualIncome', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="tax-expenses"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Business Expenses ($)
              </label>
              <input
                id="tax-expenses"
                type="number"
                min="0"
                step="250"
                value={input.businessExpenses}
                onChange={(e) => updateNum('businessExpenses', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="tax-state-rate"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                State Income Tax (%)
              </label>
              <input
                id="tax-state-rate"
                type="number"
                min="0"
                max="15"
                step="0.25"
                value={input.stateTaxRatePct}
                onChange={(e) => updateNum('stateTaxRatePct', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="tax-target-net"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Target Net Take-Home ($)
              </label>
              <input
                id="tax-target-net"
                type="number"
                min="0"
                step="1000"
                value={input.targetTakeHomeAnnual}
                onChange={(e) => updateNum('targetTakeHomeAnnual', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="tax-hours"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Billable Hours / Week
              </label>
              <input
                id="tax-hours"
                type="number"
                min="1"
                max="80"
                value={input.billableHoursPerWeek}
                onChange={(e) => updateNum('billableHoursPerWeek', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="tax-weeks"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Working Weeks / Year
              </label>
              <input
                id="tax-weeks"
                type="number"
                min="1"
                max="52"
                value={input.weeksWorkedPerYear}
                onChange={(e) => updateNum('weeksWorkedPerYear', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Outputs */}
        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Quarterly IRS Payment
              </p>
              <p
                data-testid="quarterly-payment-value"
                className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400"
              >
                ${result.estimatedQuarterlyPayment.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
              <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                Effective tax: {result.effectiveTaxRatePct.toFixed(1)}%
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Net Annual Take-Home
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                ${result.netTakeHomeAnnual.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
              <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                Effective ${result.currentEffectiveHourlyRate.toFixed(2)}/hr net
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Target Billable Rate
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                ${result.requiredBillableHourlyRate.toFixed(2)}/hr
              </p>
              <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                Needs ${result.requiredGrossForTarget.toLocaleString(undefined, { maximumFractionDigits: 0 })} gross
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              IRS Tax &amp; Deduction Breakdown
            </h3>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Net Schedule C Profit</dt>
                <dd className="font-mono font-medium tabular-nums text-slate-900 dark:text-white">
                  ${result.netBusinessProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Self-Employment Tax (15.3% on 92.35%)
                </dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  ${result.selfEmploymentTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Deductible Half of SE Tax (AGI Adjustment)
                </dt>
                <dd className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  -${result.deductibleHalfSeTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Standard Deduction</dt>
                <dd className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  -${result.standardDeduction.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  20% QBI Deduction Estimate (Section 199A)
                </dt>
                <dd className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  -${result.qbiDeductionEstimate.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Federal Income Tax</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  ${result.federalIncomeTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  State Income Tax ({input.stateTaxRatePct}%)
                </dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  ${result.stateIncomeTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 font-semibold dark:border-slate-800">
                <dt className="text-slate-900 dark:text-white">Total Estimated Annual Tax</dt>
                <dd className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                  ${result.totalAnnualTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </dd>
              </div>
            </dl>
          </div>

          <LocalHistoryPanel
            entries={history}
            onRestore={(payload) => setInput(payload)}
            onClear={() => {
              clearToolHistory(SLUG);
              setHistory([]);
            }}
          />
        </div>
      </div>
    </div>
  );
}
