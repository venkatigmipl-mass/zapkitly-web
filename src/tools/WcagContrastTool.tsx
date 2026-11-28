import React, { useState } from 'react';
import { ShieldCheck, Check, Sparkles } from 'lucide-react';

export function WcagContrastTool() {
  const [fgColor, setFgColor] = useState('#ffffff');
  const [bgColor, setBgColor] = useState('#4f46e5');

  const getLuminance = (hex: string) => {
    let clean = hex.replace('#', '').trim();
    if (clean.length === 3) {
      clean = clean
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
      return 0;
    }
    const rgb = parseInt(clean, 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;

    const a = [r, g, b].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  };

  const l1 = getLuminance(fgColor);
  const l2 = getLuminance(bgColor);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  const contrastFormatted = Number.isFinite(ratio) ? ratio.toFixed(2) : '1.00';

  const passesAA = ratio >= 4.5;
  const passesAAA = ratio >= 7.0;
  const passesAALarge = ratio >= 3.0;

  const loadSample = () => {
    setFgColor('#0f172a');
    setBgColor('#f8fafc');
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              WCAG 2.1 AA/AAA Accessibility Color Contrast Checker
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Verify foreground and background text readability compliance for UI designs and brand guidelines.
            </p>
          </div>
          <button
            onClick={loadSample}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-400 dark:hover:bg-indigo-900/50"
          >
            <Sparkles className="h-4 w-4" />
            <span>Load Sample Palette</span>
          </button>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Foreground Text Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="h-10 w-12 rounded border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Background Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-10 w-12 rounded border border-slate-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Live Preview Box */}
            <div
              style={{ color: fgColor, backgroundColor: bgColor }}
              className="rounded-xl p-8 text-center shadow-inner border border-slate-300/20 transition-all"
            >
              <h3 className="text-2xl font-bold">Contrast Preview Text</h3>
              <p className="mt-2 text-sm opacity-90">
                This is how normal and bold body copy appears under your selected color combination.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
              <div className="text-center mb-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Contrast Ratio</span>
                <div className="text-4xl font-black font-display text-slate-900 dark:text-white mt-1">
                  {contrastFormatted}:1
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg bg-white p-3 shadow-xs border border-slate-200 dark:bg-slate-900 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">WCAG AA Normal Text (4.5:1)</span>
                  <span className={`rounded px-2.5 py-1 text-xs font-bold ${passesAA ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'}`}>
                    {passesAA ? 'PASS AA' : 'FAIL'}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-white p-3 shadow-xs border border-slate-200 dark:bg-slate-900 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">WCAG AAA Normal Text (7.0:1)</span>
                  <span className={`rounded px-2.5 py-1 text-xs font-bold ${passesAAA ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'}`}>
                    {passesAAA ? 'PASS AAA' : 'FAIL'}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-white p-3 shadow-xs border border-slate-200 dark:bg-slate-900 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">WCAG AA Large Text (3.0:1)</span>
                  <span className={`rounded px-2.5 py-1 text-xs font-bold ${passesAALarge ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'}`}>
                    {passesAALarge ? 'PASS LARGE' : 'FAIL'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
