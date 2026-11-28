import { useState } from 'react';
import { Sparkles, Copy, Check } from 'lucide-react';
import { cleanAndConvertText } from '../utils/toolCalculations';

const SAMPLE_TEXT = `<p>ZapKitly Enterprise Toolkit</p>
etsy profit calculator
etsy profit calculator
us 1099 freelance tax`;

export function CaseConverterTool() {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [copied, setCopied] = useState(false);

  const actions = [
    { id: 'upper', label: 'UPPERCASE' },
    { id: 'lower', label: 'lowercase' },
    { id: 'title', label: 'Title Case' },
    { id: 'sentence', label: 'Sentence case' },
    { id: 'camel', label: 'camelCase' },
    { id: 'snake', label: 'snake_case' },
    { id: 'striptags', label: 'Strip HTML Tags' },
    { id: 'removeduplicates', label: 'Remove Duplicate Lines' },
  ];

  const applyTransform = (mode: string) => {
    setText((prev) => cleanAndConvertText(prev, mode));
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          One-click casing transforms, duplicate line removal, and HTML tag stripping
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setText(SAMPLE_TEXT)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Load Sample Data</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Output'}</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-2">
          {actions.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => applyTransform(act.id)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-indigo-950"
            >
              {act.label}
            </button>
          ))}
        </div>

        <textarea
          aria-label="Text to convert and clean"
          rows={11}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste text lines, messy HTML, or variable names here..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        />
      </div>
    </div>
  );
}
