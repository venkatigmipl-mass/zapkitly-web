import { useMemo, useState } from 'react';
import { Copy, Check, Download, Sparkles, BookmarkPlus } from 'lucide-react';
import {
  calculateEcommerceProfit,
  type EcommercePlatform,
  type EcommerceProfitInput,
  type EtsyOffsiteAdsMode,
  type ShopifyPlan,
} from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'etsy-shopify-profit-calculator';

const DEFAULT_INPUT: EcommerceProfitInput = {
  platform: 'etsy',
  itemPrice: 38.0,
  shippingCharged: 5.5,
  productCost: 11.25,
  shippingCost: 4.8,
  adSpend: 3.5,
  etsyOffsiteAds: 'none',
  etsyIncludeListingFee: true,
  shopifyPlan: 'basic',
  shopifyThirdPartyGateway: false,
};

const SAMPLE_INPUT: EcommerceProfitInput = {
  platform: 'etsy',
  itemPrice: 54.0,
  shippingCharged: 6.0,
  productCost: 14.5,
  shippingCost: 5.2,
  adSpend: 4.0,
  etsyOffsiteAds: 'standard_15',
  etsyIncludeListingFee: true,
  shopifyPlan: 'shopify',
  shopifyThirdPartyGateway: false,
};

const TONE_BAR_COLORS: Record<string, string> = {
  emerald: 'bg-emerald-500',
  indigo: 'bg-indigo-500',
  amber: 'bg-amber-500',
  slate: 'bg-slate-400 dark:bg-slate-600',
  rose: 'bg-rose-500',
};

const TONE_DOT_SQUARE: Record<string, string> = {
  emerald: 'bg-emerald-500',
  indigo: 'bg-indigo-500',
  amber: 'bg-amber-500',
  slate: 'bg-slate-400 dark:bg-slate-600',
  rose: 'bg-rose-500',
};

export function EtsyShopifyProfitTool() {
  const [input, setInput] = useState<EcommerceProfitInput>(DEFAULT_INPUT);
  const [history, setHistory] = useState(() => loadToolHistory<EcommerceProfitInput>(SLUG));
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => calculateEcommerceProfit(input), [input]);

  const updateNum = (field: keyof EcommerceProfitInput, value: string) => {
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
    const channelLabel = input.platform === 'etsy' ? 'Etsy' : `Shopify (${input.shopifyPlan})`;
    const summary = `${channelLabel} · Price $${input.itemPrice.toFixed(2)} · Net $${result.netProfit.toFixed(2)} (${result.profitMarginPct}%)`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  const handleCopySummary = async () => {
    const text = [
      `ZapKitly ${input.platform.toUpperCase()} Profit Summary`,
      `Gross Revenue: $${result.grossRevenue.toFixed(2)}`,
      `Total Platform & Payment Fees: -$${result.totalFees.toFixed(2)}`,
      `COGS & Shipping Label: -$${result.totalCogsAndShipping.toFixed(2)}`,
      `Ad Spend: -$${result.adSpend.toFixed(2)}`,
      `Net Profit: $${result.netProfit.toFixed(2)} (${result.profitMarginPct}% margin)`,
      `ROI: ${result.roiPct}%`,
      `Break-Even ROAS: ${result.breakEvenRoas ? `${result.breakEvenRoas}x` : 'N/A'}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Channel', input.platform.toUpperCase()],
      ['Gross Revenue', result.grossRevenue.toFixed(2)],
      ['Platform Transaction Fee', result.platformFees.toFixed(2)],
      ['Payment Processing Fee', result.paymentProcessingFees.toFixed(2)],
      ['Offsite Ads / Gateway Fee', result.offsiteAdsOrGatewayFees.toFixed(2)],
      ['Listing Fee', result.listingFees.toFixed(2)],
      ['Product COGS', input.productCost.toFixed(2)],
      ['Shipping Label Cost', input.shippingCost.toFixed(2)],
      ['Ad Spend', input.adSpend.toFixed(2)],
      ['Net Profit', result.netProfit.toFixed(2)],
      ['Profit Margin %', `${result.profitMarginPct}%`],
      ['Break-Even ROAS', result.breakEvenRoas ? `${result.breakEvenRoas}x` : 'N/A'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zapkitly-${input.platform}-profit-margin.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
          {(['etsy', 'shopify'] as EcommercePlatform[]).map((plat) => (
            <button
              key={plat}
              type="button"
              onClick={() => setInput((prev) => ({ ...prev, platform: plat }))}
              className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                input.platform === plat
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {plat === 'etsy' ? 'Etsy Seller Fees' : 'Shopify Store'}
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
            <span>{copied ? 'Copied' : 'Copy Summary'}</span>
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

      {/* Main Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Inputs */}
        <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Order Revenue &amp; Unit Costs
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ec-item-price"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Item Sale Price ($)
              </label>
              <input
                id="ec-item-price"
                type="number"
                min="0"
                step="0.01"
                value={input.itemPrice}
                onChange={(e) => updateNum('itemPrice', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="ec-ship-charged"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Shipping Charged ($)
              </label>
              <input
                id="ec-ship-charged"
                type="number"
                min="0"
                step="0.01"
                value={input.shippingCharged}
                onChange={(e) => updateNum('shippingCharged', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="ec-cogs"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Product COGS ($)
              </label>
              <input
                id="ec-cogs"
                type="number"
                min="0"
                step="0.01"
                value={input.productCost}
                onChange={(e) => updateNum('productCost', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="ec-ship-cost"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Actual Shipping Label ($)
              </label>
              <input
                id="ec-ship-cost"
                type="number"
                min="0"
                step="0.01"
                value={input.shippingCost}
                onChange={(e) => updateNum('shippingCost', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ec-ad-spend"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Ad Spend / CPA per Order ($)
            </label>
            <input
              id="ec-ad-spend"
              type="number"
              min="0"
              step="0.01"
              value={input.adSpend}
              onChange={(e) => updateNum('adSpend', e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            {input.platform === 'etsy' ? (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="ec-etsy-offsite"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Etsy Offsite Ads Attribution
                  </label>
                  <select
                    id="ec-etsy-offsite"
                    value={input.etsyOffsiteAds}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        etsyOffsiteAds: e.target.value as EtsyOffsiteAdsMode,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="none">None (Organic / Direct Etsy Search)</option>
                    <option value="standard_15">Standard 15% Offsite Ads (&lt;$10k/yr shop)</option>
                    <option value="high_volume_12">Discounted 12% Offsite Ads (≥$10k/yr shop)</option>
                  </select>
                </div>

                <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={input.etsyIncludeListingFee}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, etsyIncludeListingFee: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Include $0.20 Etsy listing renewal fee</span>
                </label>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="ec-shopify-plan"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Shopify Plan Processing Tier
                  </label>
                  <select
                    id="ec-shopify-plan"
                    value={input.shopifyPlan}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        shopifyPlan: e.target.value as ShopifyPlan,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="basic">Basic Shopify (2.9% + $0.30)</option>
                    <option value="shopify">Shopify / Grow (2.7% + $0.30)</option>
                    <option value="advanced">Advanced Shopify (2.5% + $0.30)</option>
                  </select>
                </div>

                <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={input.shopifyThirdPartyGateway}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        shopifyThirdPartyGateway: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Using 3rd-party payment gateway (+0.6% to 2.0% fee)</span>
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Outputs */}
        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Net Profit</p>
              <p
                data-testid="net-profit-value"
                className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${
                  result.netProfit >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {result.netProfit < 0 ? '-' : ''}${Math.abs(result.netProfit).toFixed(2)}
              </p>
              <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                of ${result.grossRevenue.toFixed(2)} gross revenue
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Profit Margin</p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {result.profitMarginPct.toFixed(1)}%
              </p>
              <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                ROI: {result.roiPct.toFixed(1)}%
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Break-Even ROAS
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {result.breakEvenRoas ? `${result.breakEvenRoas.toFixed(2)}x` : 'N/A'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Minimum ad return needed
              </p>
            </div>
          </div>

          {/* Visual Profit Breakdown Bar */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Visual Revenue Breakdown
            </h3>
            <div
              className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              role="img"
              aria-label="Revenue allocation breakdown bar"
            >
              {result.breakdownSegments.map((seg) =>
                seg.pctOfRevenue > 0 ? (
                  <div
                    key={seg.label}
                    style={{ width: `${Math.min(100, seg.pctOfRevenue)}%` }}
                    className={`${TONE_BAR_COLORS[seg.tone]} transition-all duration-150`}
                    title={`${seg.label}: $${seg.amount.toFixed(2)} (${seg.pctOfRevenue}%)`}
                  />
                ) : null
              )}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {result.breakdownSegments.map((seg) => (
                <div
                  key={seg.label}
                  className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300"
                >
                  <span className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-xs ${TONE_DOT_SQUARE[seg.tone]}`} />
                    <span>{seg.label}</span>
                  </span>
                  <span className="font-mono font-medium tabular-nums">
                    ${seg.amount.toFixed(2)} ({seg.pctOfRevenue.toFixed(1)}%)
                  </span>
                </div>
              ))}
            </div>

            {/* Itemized Fee Ledger */}
            <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Itemized Fee Ledger
              </h4>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-400">
                    {input.platform === 'etsy' ? 'Etsy Transaction Fee (6.5%)' : 'Platform Commission'}
                  </dt>
                  <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    ${result.platformFees.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-400">Payment Processing Fee</dt>
                  <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    ${result.paymentProcessingFees.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-400">
                    {input.platform === 'etsy' ? 'Etsy Offsite Ads Fee' : '3rd-Party Gateway Fee'}
                  </dt>
                  <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    ${result.offsiteAdsOrGatewayFees.toFixed(2)}
                  </dd>
                </div>
                {input.platform === 'etsy' && (
                  <div className="flex justify-between">
                    <dt className="text-slate-600 dark:text-slate-400">Listing Renewal Fee</dt>
                    <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      ${result.listingFees.toFixed(2)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-100 pt-2 font-semibold dark:border-slate-800">
                  <dt className="text-slate-900 dark:text-white">Total Fees Deducted</dt>
                  <dd className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                    -${result.totalFees.toFixed(2)}
                  </dd>
                </div>
              </dl>
            </div>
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
