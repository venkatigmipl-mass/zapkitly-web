import { useMemo, useState } from 'react';
import { Sparkles, BookmarkPlus, Copy, Check } from 'lucide-react';
import { calculateDiscountMargin, type DiscountBundleInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'discount-bundle-pricing-calculator';

export function DiscountBundleTool() {
  const [input, setInput] = useState<DiscountBundleInput>({
    basePrice: 45.0,
    productCogs: 10.5,
    shippingCost: 4.2,
    discountType: 'percentage',
    discountValue: 20,
  });
  const [history, setHistory] = useState(() => loadToolHistory<DiscountBundleInput>(SLUG));
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => calculateDiscountMargin(input), [input]);

  const updateNum = (field: keyof DiscountBundleInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleSaveHistory = () => {
    const summary = `Base $${input.basePrice} → Discounted $${result.discountedPrice} · Profit $${result.netProfit} (${result.marginPct}% margin)`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          BOGO, Tiered Bundle &amp; Sale Discount Margin Protector
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput({ basePrice: 60.0, productCogs: 14.0, shippingCost: 5.0, discountType: 'percentage', discountValue: 25 })}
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
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Pricing &amp; Promotion</h2>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Base Retail Price ($)</label>
            <input
              type="number"
              step="0.5"
              value={input.basePrice}
              onChange={(e) => updateNum('basePrice', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Product COGS ($)</label>
            <input
              type="number"
              step="0.5"
              value={input.productCogs}
              onChange={(e) => updateNum('productCogs', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Fulfillment Shipping Cost ($)</label>
            <input
              type="number"
              step="0.5"
              value={input.shippingCost}
              onChange={(e) => updateNum('shippingCost', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Discount Type</label>
            <select
              value={input.discountType}
              onChange={(e) => setInput((prev) => ({ ...prev, discountType: e.target.value as any }))}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="percentage">Percentage Off (%)</option>
              <option value="fixed_off">Fixed Amount Off ($)</option>
              <option value="bogo_half">BOGO 50% Off</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Discount Value ({input.discountType === 'percentage' ? '%' : '$'})</label>
            <input
              type="number"
              step="1"
              value={input.discountValue}
              onChange={(e) => updateNum('discountValue', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Discounted Price</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-indigo-600">${result.discountedPrice.toFixed(2)}</p>
              <p className="mt-1 text-xs text-slate-500">Promo selling price</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Net Profit</p>
              <p className={`mt-1 font-mono text-2xl font-bold tabular-nums ${result.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                ${result.netProfit.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-slate-500">Margin: {result.marginPct}%</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Promotion Status</p>
              <p className={`mt-1 font-mono text-xl font-bold ${result.isProfitable ? 'text-emerald-600' : 'text-rose-600'}`}>
                {result.isProfitable ? 'PROFITABLE' : 'LOSING MONEY'}
              </p>
              <p className="mt-1 text-xs text-slate-500">Net contribution check</p>
            </div>
          </div>

          <LocalHistoryPanel entries={history} onRestore={(p) => setInput(p)} onClear={() => { clearToolHistory(SLUG); setHistory([]); }} />
        </div>
      </div>
    </div>
  );
}
