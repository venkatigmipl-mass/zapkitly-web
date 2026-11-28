import { useMemo, useState, type ReactNode } from 'react';
import {
  Copy,
  Check,
  Download,
  Sparkles,
  BookmarkPlus,
  AlertCircle,
  FileCode,
  FolderTree,
} from 'lucide-react';
import { processJsonInput } from '../utils/toolCalculations';
import { clearToolHistory, loadToolHistory, saveToolHistory } from '../utils/historyStorage';
import { LocalHistoryPanel } from '../components/LocalHistoryPanel';

const SLUG = 'json-formatter-validator';

const SAMPLE_JSON = `{
  "platform": "ZapKitly",
  "version": "2.4.0",
  "enterprise": true,
  "metrics": {
    "coreWebVitals": 100,
    "latencyMs": 12,
    "supportedTools": 50
  },
  "flags": ["etsy", "tax", "pod", "csv", "json"],
  "maintainer": {
    "name": "Engineering",
    "region": "US/Global"
  }
}`;

interface JsonTreeNodeProps {
  name?: string;
  value: unknown;
  depth?: number;
}

function JsonTreeNode({ name, value, depth = 0 }: JsonTreeNodeProps) {
  const [isOpen, setIsOpen] = useState(true);

  if (value === null || typeof value !== 'object') {
    let valColor = 'text-emerald-600 dark:text-emerald-400';
    if (typeof value === 'number') valColor = 'text-amber-600 dark:text-amber-400';
    if (typeof value === 'boolean') valColor = 'text-purple-600 dark:text-purple-400';
    if (value === null) valColor = 'text-slate-400';

    return (
      <div className="py-0.5 font-mono text-xs tabular-nums" style={{ paddingLeft: `${depth * 16}px` }}>
        {name && <span className="text-indigo-600 dark:text-indigo-400">&ldquo;{name}&rdquo;: </span>}
        <span className={valColor}>{JSON.stringify(value)}</span>
      </div>
    );
  }

  const isArray = Array.isArray(value);
  const entries = isArray
    ? (value as unknown[]).map((v, i) => [String(i), v] as [string, unknown])
    : Object.entries(value as Record<string, unknown>);

  return (
    <div className="font-mono text-xs tabular-nums" style={{ paddingLeft: `${depth * 16}px` }}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 py-0.5 text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
      >
        <span className="text-[10px] text-slate-400">{isOpen ? '▼' : '▶'}</span>
        {name && <span className="text-indigo-600 dark:text-indigo-400">&ldquo;{name}&rdquo;: </span>}
        <span className="text-slate-500">{isArray ? `Array(${entries.length})` : `Object(${entries.length})`}</span>
      </button>

      {isOpen && (
        <div className="border-l border-slate-200 pl-2 dark:border-slate-800">
          {entries.map(([k, v]) => (
            <JsonTreeNode key={k} name={isArray ? undefined : k} value={v} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function JsonFormatterTool() {
  const [rawText, setRawText] = useState<string>(SAMPLE_JSON);
  const [indentSpaces, setIndentSpaces] = useState<2 | 4>(2);
  const [viewMode, setViewMode] = useState<'formatted' | 'tree'>('formatted');
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState(() => loadToolHistory<string>(SLUG));

  const result = useMemo(() => processJsonInput(rawText, indentSpaces), [rawText, indentSpaces]);

  const handleLoadSample = () => {
    setRawText(SAMPLE_JSON);
  };

  const handleSaveHistory = () => {
    const summary = result.valid
      ? `Valid JSON · ${result.stats.keysCount} keys · Depth ${result.stats.maxDepth}`
      : `Invalid JSON syntax error at line ${result.errorLine}`;
    const next = saveToolHistory(SLUG, summary, rawText);
    setHistory(next);
  };

  const handleCopy = async () => {
    if (!result.valid) return;
    try {
      await navigator.clipboard.writeText(result.formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  const handleDownloadJson = () => {
    if (!result.valid) return;
    const blob = new Blob([result.formatted], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zapkitly-formatted-payload.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
              result.valid
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
            }`}
          >
            {result.valid ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Valid JSON</span>
              </>
            ) : (
              <>
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Syntax Error</span>
              </>
            )}
          </span>

          {result.valid && (
            <span className="hidden text-xs text-slate-500 sm:inline dark:text-slate-400">
              {result.stats.bytes} bytes · {result.stats.keysCount} keys · Depth {result.stats.maxDepth}
            </span>
          )}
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
            onClick={handleCopy}
            disabled={!result.valid}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Formatted'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            disabled={!result.valid}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download JSON</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Raw Input */}
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Raw Input JSON
            </h2>
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setIndentSpaces(2)}
                className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  indentSpaces === 2
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                2 Spaces
              </button>
              <button
                type="button"
                onClick={() => setIndentSpaces(4)}
                className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  indentSpaces === 4
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                4 Spaces
              </button>
            </div>
          </div>

          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste raw JSON here..."
            rows={16}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs tabular-nums text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />

          {!result.valid && result.errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <p className="font-semibold">
                Syntax Error at Line {result.errorLine}, Column {result.errorColumn}:
              </p>
              <p className="mt-1 font-mono">{result.errorMessage}</p>
            </div>
          )}
        </div>

        {/* Output / Tree Viewer */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Formatted Output
            </h2>
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setViewMode('formatted')}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  viewMode === 'formatted'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                <FileCode className="h-3 w-3" />
                <span>Pretty Print</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('tree')}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  viewMode === 'tree'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                <FolderTree className="h-3 w-3" />
                <span>Tree Viewer</span>
              </button>
            </div>
          </div>

          <div className="h-[380px] overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
            {!result.valid ? (
              <div className="flex h-full items-center justify-center text-center text-xs text-slate-400">
                Fix JSON syntax errors on the left to inspect formatted output.
              </div>
            ) : viewMode === 'formatted' ? (
              <pre className="font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
                {result.formatted}
              </pre>
            ) : (
              <JsonTreeNode value={result.parsed} />
            )}
          </div>

          <LocalHistoryPanel
            entries={history}
            onRestore={(payload) => setRawText(payload)}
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
