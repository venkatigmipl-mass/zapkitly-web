import React, { useState } from 'react';
import { Copy, Check, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';

export function SecureGenTool() {
  const [genType, setGenType] = useState<'password' | 'uuid' | 'apikey'>('password');
  const [length, setLength] = useState(24);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [count, setCount] = useState(5);
  const [results, setResults] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generateItems = () => {
    const list: string[] = [];
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lower = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let chars = '';
    if (useUpper) chars += upper;
    if (useLower) chars += lower;
    if (useNumbers) chars += numbers;
    if (useSymbols) chars += symbols;
    if (!chars) chars = lower + numbers;

    for (let i = 0; i < count; i++) {
      if (genType === 'uuid') {
        // Generate UUID v4 using crypto.randomUUID if available or getRandomValues fallback
        if (typeof crypto !== 'undefined' && crypto.randomUUID) {
          list.push(crypto.randomUUID());
        } else {
          const arr = new Uint8Array(16);
          crypto.getRandomValues(arr);
          arr[6] = (arr[6] & 0x0f) | 0x40;
          arr[8] = (arr[8] & 0x3f) | 0x80;
          const hex = Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join('');
          list.push(`${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`);
        }
      } else if (genType === 'apikey') {
        const randomValues = new Uint8Array(32);
        crypto.getRandomValues(randomValues);
        const hex = Array.from(randomValues).map((b) => b.toString(16).padStart(2, '0')).join('');
        list.push(`zk_live_${hex}`);
      } else {
        const array = new Uint32Array(length);
        crypto.getRandomValues(array);
        let res = '';
        for (let j = 0; j < length; j++) {
          res += chars[array[j] % chars.length];
        }
        list.push(res);
      }
    }
    setResults(list);
  };

  React.useEffect(() => {
    generateItems();
  }, [genType, length, useUpper, useLower, useNumbers, useSymbols, count]);

  const handleCopyAll = () => {
    navigator.clipboard.writeText(results.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Cryptographically Secure Password, UUID v4 & API Secret Key Generator
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Powered by the Web Crypto API (<code className="font-mono text-xs">crypto.getRandomValues</code>) for maximum entropy.
            </p>
          </div>
          <button
            onClick={generateItems}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Regenerate Keys</span>
          </button>
        </div>

        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap gap-2">
            {(['password', 'uuid', 'apikey'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setGenType(t)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors border ${
                  genType === t
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {t === 'password' ? 'Secure Password' : t === 'uuid' ? 'UUID v4 Batch' : 'API Secret Key'}
              </button>
            ))}
          </div>

          {genType === 'password' && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  <span>Password Length: {length} chars</span>
                  <span className="text-emerald-600 font-bold">High Entropy</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={64}
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div className="flex flex-wrap gap-6 text-xs font-medium text-slate-700 dark:text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} className="rounded text-indigo-600" />
                  <span>Uppercase (A-Z)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={useLower} onChange={(e) => setUseLower(e.target.checked)} className="rounded text-indigo-600" />
                  <span>Lowercase (a-z)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={useNumbers} onChange={(e) => setUseNumbers(e.target.checked)} className="rounded text-indigo-600" />
                  <span>Numbers (0-9)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={useSymbols} onChange={(e) => setUseSymbols(e.target.checked)} className="rounded text-indigo-600" />
                  <span>Symbols (!@#$)</span>
                </label>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Generated Output ({results.length} items)</span>
            <button
              onClick={handleCopyAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied All to Clipboard' : 'Copy All'}</span>
            </button>
          </div>

          <div className="space-y-2">
            {results.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-950">
                <span className="text-slate-800 dark:text-slate-200 break-all">{item}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(item);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="rounded bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 shrink-0 ml-2"
                >
                  Copy
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
