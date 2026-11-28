import { useMemo, useState } from 'react';
import { Sparkles, BookmarkPlus, Copy, Check } from 'lucide-react';
import { calculatePaymentFees, type PaymentFeeInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'stripe-paypal-fee-calculator';

export function StripePaypalFeeTool() {
  const [input, setInput] = useState<PaymentFeeInput>({
    targetAmount: 250.0,
    processor: 'stripe',
    isInternational: false,
    mode: 'forward',
  });
  const [history, setHistory] = useState(() => loadToolHistory<PaymentFeeInput>(SLUG));
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => calculatePaymentFees(input), [input]);

  const updateNum = (field: keyof PaymentFeeInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleSaveHistory = () => {
    const summary = `${input.processor.toUpperCase()} (${input.mode}) · Gross: $${result.grossAmount} · Fee: $${result.processorFee}`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Stripe, PayPal &amp; Square Payment Processing Fee Calculator
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput({ targetAmount: 1000, processor: 'paypal', isInternational: true, mode: 'reverse' })}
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
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Processor Settings</h2>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Payment Processor</label>
            <select
              value={input.processor}
              onChange={(e) => setInput((prev) => ({ ...prev, processor: e.target.value as any }))}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="stripe">Stripe (2.9% + $0.30)</option>
              <option value="paypal">PayPal (3.4% + $0.49)</option>
              <option value="square">Square (2.6% + $0.10)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Calculation Mode</label>
            <select
              value={input.mode}
              onChange={(e) => setInput((prev) => ({ ...prev, mode: e.target.value as any }))}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="forward">Forward (Deduct fee from charge)</option>
              <option value="reverse">Reverse (Gross up to receive exact net)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {input.mode === 'forward' ? 'Gross Charge Amount ($)' : 'Target Net Payout ($)'}
            </label>
            <input
              type="number"
              step="10"
              value={input.targetAmount}
              onChange={(e) => updateNum('targetAmount', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={input.isInternational}
              onChange={(e) => setInput((prev) => ({ ...prev, isInternational: e.target.checked }))}
              className="h-4 w-4 rounded text-indigo-600"
            />
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">International Card / Currency (+1% fee)</label>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Gross Charge</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-indigo-600">${result.grossAmount.toFixed(2)}</p>
              <p className="mt-1 text-xs text-slate-500">Total client billing</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Processor Fee</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-600">-${result.processorFee.toFixed(2)}</p>
              <p className="mt-1 text-xs text-slate-500">{result.effectiveFeePct}% effective rate</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Net Payout</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600">${result.netAmount.toFixed(2)}</p>
              <p className="mt-1 text-xs text-slate-500">Deposited to bank</p>
            </div>
          </div>

          <LocalHistoryPanel entries={history} onRestore={(p) => setInput(p)} onClear={() => { clearToolHistory(SLUG); setHistory([]); }} />
        </div>
      </div>
    </div>
  );
}
