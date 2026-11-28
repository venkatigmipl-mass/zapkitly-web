import React, { useState } from 'react';
import { Sparkles, Code, Check } from 'lucide-react';

export function RegexTesterTool() {
  const [pattern, setPattern] = useState('([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})');
  const [flags, setFlags] = useState('g');
  const [testString, setTestString] = useState('Reach out to support@zapkitly.com or contact sales@example.org for enterprise inquiries.');
  const [copied, setCopied] = useState(false);

  let matches: { match: string; index: number; groups: string[] }[] = [];
  let regexError = '';

  try {
    const re = new RegExp(pattern, flags);
    let match;
    if (flags.includes('g')) {
      while ((match = re.exec(testString)) !== null) {
        matches.push({
          match: match[0],
          index: match.index,
          groups: match.slice(1),
        });
        if (match[0].length === 0) {
          re.lastIndex++;
        }
      }
    } else {
      match = re.exec(testString);
      if (match) {
        matches.push({
          match: match[0],
          index: match.index,
          groups: match.slice(1),
        });
      }
    }
  } catch (err: any) {
    regexError = err.message || 'Invalid Regular Expression';
  }

  const presets = [
    { label: 'Email Address', pattern: '([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})', sample: 'Contact us at alex@zapkitly.com or support@example.org.' },
    { label: 'URL / Domain', pattern: 'https?://[\\w\\-]+(\\.[\\w\\-]+)+[/#?]?.*', sample: 'Visit https://zapkitly.com/tools/regex-tester or http://localhost:3000 for docs.' },
    { label: 'US Phone Number', pattern: '\\b\\d{3}[-. ]?\\d{3}[-. ]?\\d{4}\\b', sample: 'Call our office at 415-555-2671 or 800 555 0199.' },
    { label: 'ISO Date (YYYY-MM-DD)', pattern: '\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])', sample: 'Scheduled for 2026-11-27 and reviewed on 2026-12-01.' },
  ];

  const handleCopy = () => {
    navigator.clipboard.writeText(`/${pattern}/${flags}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              ECMAScript Regex Tester & Match Highlighter
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Test regular expressions in real-time with match tables, capture groups, and common pattern presets.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p.label}
                onClick={() => {
                  setPattern(p.pattern);
                  setTestString(p.sample);
                }}
                className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 font-mono">/</span>
              <input
                type="text"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white pl-7 pr-16 py-2.5 font-mono text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <span className="absolute inset-y-0 right-3 flex items-center text-slate-400 font-mono">/{flags}</span>
            </div>
            <input
              type="text"
              value={flags}
              onChange={(e) => setFlags(e.target.value)}
              placeholder="g, i, m"
              className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Code className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Regex'}</span>
            </button>
          </div>

          {regexError && (
            <div className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300">
              Regex Error: {regexError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
              Test String
            </label>
            <textarea
              rows={4}
              value={testString}
              onChange={(e) => setTestString(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Match Summary ({matches.length} matches found)
              </h3>
              {matches.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No matches found for current pattern.</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {matches.map((m, idx) => (
                    <div key={idx} className="rounded-lg bg-white p-3 shadow-xs border border-slate-200 dark:bg-slate-900 dark:border-slate-800">
                      <div className="flex justify-between text-xs font-mono text-slate-500 mb-1">
                        <span>Match #{idx + 1} (Index: {m.index})</span>
                        <span className="text-emerald-600 font-bold">{m.match}</span>
                      </div>
                      {m.groups.length > 0 && (
                        <div className="mt-2 text-xs font-mono text-indigo-600 dark:text-indigo-400">
                          Groups: {m.groups.join(', ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Regex Cheatsheet Reference
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 font-mono">
                <li><code className="text-indigo-600 dark:text-indigo-400">\d</code> — Any digit [0-9]</li>
                <li><code className="text-indigo-600 dark:text-indigo-400">\w</code> — Word character [a-zA-Z0-9_]</li>
                <li><code className="text-indigo-600 dark:text-indigo-400">\s</code> — Any whitespace character</li>
                <li><code className="text-indigo-600 dark:text-indigo-400">^ / $</code> — Start / end of line anchors</li>
                <li><code className="text-indigo-600 dark:text-indigo-400">()</code> — Capture group</li>
                <li><code className="text-indigo-600 dark:text-indigo-400">flags: g</code> (global), <code className="text-indigo-600 dark:text-indigo-400">i</code> (case-insensitive)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
