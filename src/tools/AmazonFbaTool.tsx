import { useMemo, useState } from 'react';
import { Copy, Check, Download, Sparkles, BookmarkPlus } from 'lucide-react';
import {
  calculateFbaProfit,
  type FbaInput,
} from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'amazon-fba-profit-calculator';

const DEFAULT_INPUT: FbaInput = {
  itemPrice: 34.99,
  landedCost: 6.50,
  shippingToAmazon: 0.85,
  prepFee: 0.35,
  referralFeePct: 15,
  fbaFulfillmentFee: 5.40,
  monthlyStorageFee: 0.45,
  ppcAdSpend: 4.50,
};

const SAMPLE_INPUT: FbaInput = {
  itemPrice: 49.99,
  landedCost: 9.20,
  shippingToAmazon: 1.10,
  prepFee: 0.50,
  referralFeePct: 15,
  fbaFulfillmentFee: 6.20,
  monthlyStorageFee: 0.60,
  ppcAdSpend: 7.00,
};

export function AmazonFbaTool() {
  const [input, setInput] = useState<FbaInput>(DEFAULT_INPUT);
  const [history, setHistory] = useState(() => loadToolHistory<FbaInput>(SLUG));
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => calculateFbaProfit(input), [input]);

  const updateNum = (field: keyof FbaInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleLoadSample = () => setInput(SAMPLE_INPUT);

  const handleSaveHistory = () => {
    const summary = `Price $${input.itemPrice.toFixed(2)} · Net $${result.netProfit.toFixed(2)} (${result.marginPct}% margin, ${result.roiPct}% ROI)`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  const handleCopy = async () => {
    const text = [
      `ZapKitly Amazon FBA Calculator Summary`,
      `Selling Price: $${result.grossRevenue.toFixed(2)}`,
      `Amazon Referral Fee: -$${result.referralFeeAmt.toFixed(2)}`,
      `Total FBA Fees & Storage: -$${result.totalFees.toFixed(2)}`,
      `Landed COGS & Prep: -$${result.totalCogsAndFulfillment.toFixed(2)}`,
      `PPC Ad Spend: -$${input.ppcAdSpend.toFixed(2)}`,
      `Net Profit: $${result.netProfit.toFixed(2)} (${result.marginPct}% margin)`,
      `ROI: ${result.roiPct}%`,
      `Break-Even ROAS: ${result.breakEvenRoas ? `${result.breakEvenRoas}x` : 'N/A'}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Metric', 'Amount (USD)'],
      ['Selling Price', result.grossRevenue.toFixed(2)],
      ['Landed COGS', input.landedCost.toFixed(2)],
      ['Inbound Shipping', input.shippingToAmazon.toFixed(2)],
      ['Prep Fee', input.prepFee.toFixed(2)],
      ['Referral Fee', result.referralFeeAmt.toFixed(2)],
      ['FBA Fulfillment Fee', input.fbaFulfillmentFee.toFixed(2)],
      ['Monthly Storage Fee', input.monthlyStorageFee.toFixed(2)],
      ['PPC Ad Spend', input.ppcAdSpend.toFixed(2)],
      ['Net Profit', result.netProfit.toFixed(2)],
      ['Margin %', `${result.marginPct}%`],
      ['ROI %', `${result.roiPct}%`],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zapkitly-amazon-fba-calculation.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Amazon FBA Profit &amp; Referral Calculator
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Load Sample Data</span>
          </button>
          <button
            type="button"
            onClick={handleSaveHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            <span>Save to History</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Summary'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Pricing, COGS &amp; FBA Fees
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Selling Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={input.itemPrice}
                onChange={(e) => updateNum('itemPrice', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Landed COGS ($)</label>
              <input
                type="number"
                step="0.01"
                value={input.landedCost}
                onChange={(e) => updateNum('landedCost', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Inbound Ship ($)</label>
              <input
                type="number"
                step="0.01"
                value={input.shippingToAmazon}
                onChange={(e) => updateNum('shippingToAmazon', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Prep Fee ($)</label>
              <input
                type="number"
                step="0.01"
                value={input.prepFee}
                onChange={(e) => updateNum('prepFee', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Referral Fee (%)</label>
              <input
                type="number"
                step="0.5"
                value={input.referralFeePct}
                onChange={(e) => updateNum('referralFeePct', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">FBA Fulfillment ($)</label>
              <input
                type="number"
                step="0.01"
                value={input.fbaFulfillmentFee}
                onChange={(e) => updateNum('fbaFulfillmentFee', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Monthly Storage ($)</label>
              <input
                type="number"
                step="0.01"
                value={input.monthlyStorageFee}
                onChange={(e) => updateNum('monthlyStorageFee', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">PPC Ad Spend ($)</label>
              <input
                type="number"
                step="0.01"
                value={input.ppcAdSpend}
                onChange={(e) => updateNum('ppcAdSpend', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Net Profit</p>
              <p className={`mt-1 font-mono text-2xl font-bold tabular-nums ${result.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                ${result.netProfit.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-slate-500">Margin: {result.marginPct}%</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Inventory ROI</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {result.roiPct}%
              </p>
              <p className="mt-1 text-xs text-slate-500">Return on capital</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Break-Even ROAS</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {result.breakEvenRoas ? `${result.breakEvenRoas}x` : 'N/A'}
              </p>
              <p className="mt-1 text-xs text-slate-500">Minimum ad return</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Itemized FBA Expense Breakdown</h3>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Amazon Referral Fee ({input.referralFeePct}%)</dt>
                <dd className="font-mono tabular-nums">${result.referralFeeAmt.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">FBA Fulfillment &amp; Storage</dt>
                <dd className="font-mono tabular-nums">${(input.fbaFulfillmentFee + input.monthlyStorageFee).toFixed(2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Total Landed COGS &amp; Prep</dt>
                <dd className="font-mono tabular-nums">${result.totalCogsAndFulfillment.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">PPC Ad Spend</dt>
                <dd className="font-mono tabular-nums">${input.ppcAdSpend.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold dark:border-slate-800">
                <dt className="text-slate-900 dark:text-white">Total Deductions &amp; Costs</dt>
                <dd className="font-mono tabular-nums text-indigo-600">${(result.totalFees + result.totalCogsAndFulfillment + input.ppcAdSpend).toFixed(2)}</dd>
              </div>
            </dl>
          </div>

          <LocalHistoryPanel entries={history} onRestore={(p) => setInput(p)} onClear={() => { clearToolHistory(SLUG); setHistory([]); }} />
        </div>
      </div>
    </div>
  );
}
