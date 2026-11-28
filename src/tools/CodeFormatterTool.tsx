import React, { useState } from 'react';
import { Copy, Check, Sparkles, Code } from 'lucide-react';

export function CodeFormatterTool() {
  const [mode, setMode] = useState<'sql' | 'html' | 'css'>('sql');
  const [input, setInput] = useState('select id, name, email from users where active = true order by created_at desc;');
  const [copied, setCopied] = useState(false);

  let formatted = '';
  if (mode === 'sql') {
    formatted = input
      .replace(/\s+/g, ' ')
      .replace(/select/gi, '\nSELECT')
      .replace(/from/gi, '\nFROM')
      .replace(/where/gi, '\nWHERE')
      .replace(/and/gi, '\n  AND')
      .replace(/order by/gi, '\nORDER BY')
      .replace(/group by/gi, '\nGROUP BY')
      .trim();
  } else if (mode === 'html') {
    formatted = input
      .replace(/></g, '>\n<')
      .split('\n')
      .map((line, i) => '  '.repeat(Math.max(0, line.startsWith('</') ? 0 : 0)) + line.trim())
      .join('\n');
  } else {
    formatted = input
      .replace(/\s+/g, ' ')
      .replace(/\{\s*/g, ' {\n  ')
      .replace(/;\s*/g, ';\n  ')
      .replace(/\s*\}/g, '\n}\n')
      .trim();
  }

  const savings = input.length > 0 ? Math.max(0, Math.round(((input.length - formatted.length) / input.length) * 100)) : 0;

  const handleCopy = () => {
    navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadSample = () => {
    if (mode === 'sql') {
      setInput('select u.id, u.name, o.total_amount from users u join orders o on u.id = o.user_id where o.status = "completed" group by u.id order by o.total_amount desc limit 10;');
    } else if (mode === 'html') {
      setInput('<div class="card"><h1>ZapKitly</h1><p>Enterprise tools suite.</p></div>');
    } else {
      setInput('.card{background:#ffffff;border:1px solid #e2e8f0;padding:24px;border-radius:12px;}');
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              SQL Query, HTML & CSS Beautifier / Formatter
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Indent and format messy SQL queries, HTML tags, and CSS stylesheets instantly in-browser.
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
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2">
              {(['sql', 'html', 'css'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors border ${
                    mode === m
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-500'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {m.toUpperCase()} Formatter
                </button>
              ))}
            </div>
            <span className="text-xs font-medium text-slate-500">
              Original: {input.length} chars | Formatted: {formatted.length} chars
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
              Raw Code Input
            </label>
            <textarea
              rows={4}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="rounded-xl bg-slate-900 p-5 text-slate-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase">Beautified Output</h3>
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied Formatted Code' : 'Copy Formatted Code'}</span>
              </button>
            </div>
            <pre className="max-h-80 overflow-y-auto rounded-lg bg-slate-950 p-4 font-mono text-xs text-emerald-400 leading-relaxed whitespace-pre-wrap">
              {formatted}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
