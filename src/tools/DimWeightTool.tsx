import { useMemo, useState } from 'react';
import { Download, Sparkles, BookmarkPlus } from 'lucide-react';
import { calculateDimWeight, type DimWeightInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'shipping-box-dim-weight-calculator';

export function DimWeightTool() {
  const [input, setInput] = useState<DimWeightInput>({
    lengthIn: 16,
    widthIn: 12,
    heightIn: 8,
    actualWeightLbs: 3.2,
    dimDivisor: 139,
  });
  const [history, setHistory] = useState(() => loadToolHistory<DimWeightInput>(SLUG));

  const result = useMemo(() => calculateDimWeight(input), [input]);

  const updateNum = (field: keyof DimWeightInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? Math.max(0, parsed) : 0,
    }));
  };

  const handleSaveHistory = () => {
    const summary = `${input.lengthIn}×${input.widthIn}×${input.heightIn}" · Billable: ${result.billableWeightLbs} lbs (${result.isDimWeighted ? 'DIM weighted' : 'Actual weight'})`;
    const next = saveToolHistory(SLUG, summary, input);
    setHistory(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Dimensional (DIM) Weight &amp; Shipping Box Optimizer
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput({ lengthIn: 18, widthIn: 14, heightIn: 10, actualWeightLbs: 4.0, dimDivisor: 139 })}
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
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Box Dimensions &amp; Weight</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Length (in)</label>
              <input
                type="number"
                step="0.5"
                value={input.lengthIn}
                onChange={(e) => updateNum('lengthIn', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Width (in)</label>
              <input
                type="number"
                step="0.5"
                value={input.widthIn}
                onChange={(e) => updateNum('widthIn', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Height (in)</label>
              <input
                type="number"
                step="0.5"
                value={input.heightIn}
                onChange={(e) => updateNum('heightIn', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Scale Weight (lbs)</label>
              <input
                type="number"
                step="0.1"
                value={input.actualWeightLbs}
                onChange={(e) => updateNum('actualWeightLbs', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Carrier DIM Divisor</label>
            <select
              value={input.dimDivisor}
              onChange={(e) => updateNum('dimDivisor', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="139">UPS / FedEx Domestic (139)</option>
              <option value="166">USPS Priority / Retail Ground (166)</option>
              <option value="194">DHL Express (194)</option>
            </select>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Billable Weight</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-indigo-600">
                {result.billableWeightLbs} lbs
              </p>
              <p className="mt-1 text-xs text-slate-500">{result.isDimWeighted ? 'Charged by volume' : 'Charged by scale weight'}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Dimensional Weight</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {result.dimensionalWeightLbs} lbs
              </p>
              <p className="mt-1 text-xs text-slate-500">Divisor {input.dimDivisor}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-medium text-slate-500">Box Volume</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {result.cubicInches} in³
              </p>
              <p className="mt-1 text-xs text-slate-500">Cubic inches</p>
            </div>
          </div>

          <LocalHistoryPanel entries={history} onRestore={(p) => setInput(p)} onClear={() => { clearToolHistory(SLUG); setHistory([]); }} />
        </div>
      </div>
    </div>
  );
}
