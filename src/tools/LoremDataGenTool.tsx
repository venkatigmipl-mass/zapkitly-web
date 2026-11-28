import { useState } from 'react';
import { RefreshCw, Copy, Check, Download } from 'lucide-react';
import { generateDummyData } from '../utils/toolCalculations';

export function LoremDataGenTool() {
  const [format, setFormat] = useState<'json' | 'csv' | 'text'>('json');
  const [count, setCount] = useState(5);
  const [output, setOutput] = useState(() => generateDummyData(5, 'json'));
  const [copied, setCopied] = useState(false);

  const handleRegenerate = (nextFormat = format, nextCount = count) => {
    const safeCount = Math.max(1, Math.min(100, Number(nextCount) || 5));
    setOutput(generateDummyData(safeCount, nextFormat));
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const ext = format === 'json' ? 'json' : format === 'csv' ? 'csv' : 'txt';
    const mime = format === 'json' ? 'application/json' : format === 'csv' ? 'text/csv' : 'text/plain';
    const blob = new Blob([output], { type: `${mime};charset=utf-8;` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zapkitly-mock-data.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Generate realistic mock user datasets in JSON, CSV, or plain text
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleRegenerate()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Regenerate</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download .{format === 'text' ? 'txt' : format}</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex gap-2">
            {(['json', 'csv', 'text'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => {
                  setFormat(fmt);
                  handleRegenerate(fmt, count);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold uppercase ${
                  format === fmt
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="dummy-count" className="font-medium text-slate-700 dark:text-slate-300">
              Records:
            </label>
            <input
              id="dummy-count"
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => {
                const val = Math.max(1, Math.min(100, parseInt(e.target.value, 10) || 1));
                setCount(val);
                handleRegenerate(format, val);
              }}
              className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <pre className="max-h-96 overflow-auto rounded-lg bg-slate-900 p-4 font-mono text-xs text-emerald-400 leading-relaxed">
          {output}
        </pre>
      </div>
    </div>
  );
}
