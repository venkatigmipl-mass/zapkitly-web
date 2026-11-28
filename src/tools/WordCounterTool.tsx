import { useMemo, useState } from 'react';
import { Sparkles, Copy, Check, Trash2 } from 'lucide-react';
import { analyzeTextStats } from '../utils/toolCalculations';

const SAMPLE_TEXT = `Search engine optimization and high-converting product copywriting rely on crisp readability and intentional keyword density. Whether you are publishing an authoritative technical guide or refining a product landing page, concise sentences improve comprehension and reduce bounce rates.

ZapKitly analyzes word counts, character budgets for social platforms, average reading speed (238 WPM), and Flesch-Kincaid grade levels locally in your browser with zero server tracking.`;

export function WordCounterTool() {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => analyzeTextStats({ text }), [text]);

  const topKeywords = useMemo(() => {
    const words = text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4);
    const freq: Record<string, number> = {};
    for (const w of words) {
      freq[w] = (freq[w] || 0) + 1;
    }
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [text]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Real-time word count, readability grade, reading/speaking time, and keyword density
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
            onClick={() => setText('')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Words', value: stats.words },
          { label: 'Characters', value: stats.characters },
          { label: 'No Spaces', value: stats.charactersNoSpaces },
          { label: 'Sentences', value: stats.sentences },
          { label: 'Reading Time', value: `${stats.readingTimeMinutes} min` },
          { label: 'Grade Level', value: `Grade ${stats.fleschKincaidGrade}` },
        ].map((card) => (
          <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{card.label}</span>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <label htmlFor="word-counter-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Document Text
          </label>
          <textarea
            id="word-counter-input"
            rows={12}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste or type your article, essay, or social post here..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Platform Character Limits
          </h2>
          <div className="space-y-2 text-xs">
            {[
              { name: 'X / Twitter Post', limit: 280 },
              { name: 'Google Meta Description', limit: 160 },
              { name: 'LinkedIn Post', limit: 3000 },
            ].map((p) => (
              <div key={p.name} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950">
                <span className="font-medium text-slate-700 dark:text-slate-300">{p.name}</span>
                <span className={`font-mono font-bold ${stats.characters <= p.limit ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {stats.characters}/{p.limit}
                </span>
              </div>
            ))}
          </div>

          <h3 className="pt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
            Top Keywords (4+ chars)
          </h3>
          <div className="space-y-1.5 text-xs">
            {topKeywords.length === 0 ? (
              <p className="text-slate-500">Type words to see frequency metrics.</p>
            ) : (
              topKeywords.map(([word, count]) => (
                <div key={word} className="flex items-center justify-between font-mono text-slate-700 dark:text-slate-300">
                  <span>{word}</span>
                  <span className="rounded bg-indigo-50 px-2 py-0.5 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {count}× ({stats.words > 0 ? ((count / stats.words) * 100).toFixed(1) : '0.0'}%)
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
