import React, { useState } from 'react';
import { Copy, Check, Sparkles, RefreshCw } from 'lucide-react';

export function Base64EncoderTool() {
  const [input, setInput] = useState('Hello, ZapKitly developer ecosystem! 🚀');
  const [mode, setMode] = useState<'base64' | 'url' | 'html' | 'hex'>('base64');
  const [copied, setCopied] = useState(false);

  let encoded = '';
  let decoded = '';
  let error = '';

  try {
    if (mode === 'base64') {
      encoded = btoa(unescape(encodeURIComponent(input)));
      try {
        decoded = decodeURIComponent(escape(atob(input)));
      } catch {
        decoded = '(Input is not valid Base64 for decoding)';
      }
    } else if (mode === 'url') {
      encoded = encodeURIComponent(input);
      decoded = decodeURIComponent(input);
    } else if (mode === 'html') {
      encoded = input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
      decoded = input
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'");
    } else if (mode === 'hex') {
      encoded = Array.from(input)
        .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(' ');
      try {
        decoded = input
          .split(/\s+/)
          .map((h) => String.fromCharCode(parseInt(h, 16)))
          .join('');
      } catch {
        decoded = '(Input is not valid Hex)';
      }
    }
  } catch (err: any) {
    error = err.message || 'Conversion error';
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadSample = () => {
    setInput('<script>alert("XSS Vulnerability Test");</script>');
    setMode('html');
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              All-in-One Base64, URL, HTML Entities & Hex Converter
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Instant two-way string and binary transformation with zero server latency.
            </p>
          </div>
          <button
            onClick={loadSample}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-400 dark:hover:bg-indigo-900/50"
          >
            <Sparkles className="h-4 w-4" />
            <span>Load Sample Data</span>
          </button>
        </div>

        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap gap-2">
            {(['base64', 'url', 'html', 'hex'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors border ${
                  mode === m
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {m} Encoder
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
              Input Text / Payload
            </label>
            <textarea
              rows={3}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300">
              Notice: {error}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Encoded Result</h3>
                <button
                  onClick={() => handleCopy(encoded)}
                  className="inline-flex items-center gap-1 rounded bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </button>
              </div>
              <pre className="max-h-40 overflow-y-auto rounded-lg bg-slate-900 p-4 font-mono text-xs text-emerald-400 leading-relaxed whitespace-pre-wrap">
                {encoded}
              </pre>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Decoded Result</h3>
                <button
                  onClick={() => handleCopy(decoded)}
                  className="inline-flex items-center gap-1 rounded bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </button>
              </div>
              <pre className="max-h-40 overflow-y-auto rounded-lg bg-slate-900 p-4 font-mono text-xs text-indigo-300 leading-relaxed whitespace-pre-wrap">
                {decoded}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
