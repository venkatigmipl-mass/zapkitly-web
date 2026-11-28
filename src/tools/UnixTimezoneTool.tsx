import React, { useState, useEffect } from 'react';
import { Clock, Copy, Check, Sparkles, RefreshCw } from 'lucide-react';

export function UnixTimezoneTool() {
  const [epochInput, setEpochInput] = useState(Math.floor(Date.now() / 1000).toString());
  const [currentEpoch, setCurrentEpoch] = useState(Math.floor(Date.now() / 1000));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentEpoch(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const rawNum = Number(epochInput.trim());
  const parsedSec = epochInput.trim() !== '' && Number.isFinite(rawNum) ? rawNum : currentEpoch;
  // Auto-detect milliseconds vs seconds if >= 1e12
  const msValue = Math.abs(parsedSec) >= 1e12 ? parsedSec : parsedSec * 1000;
  const dateObj = new Date(msValue);
  const isValidDate = !Number.isNaN(dateObj.getTime());

  const timezones = [
    { label: 'UTC (Coordinated Universal Time)', tz: 'UTC' },
    { label: 'US Eastern (New York / EST/EDT)', tz: 'America/New_York' },
    { label: 'US Pacific (Los Angeles / PST/PDT)', tz: 'America/Los_Angeles' },
    { label: 'India Standard Time (IST)', tz: 'Asia/Kolkata' },
    { label: 'Central European Time (CET/CEST)', tz: 'Europe/Paris' },
    { label: 'Japan Standard Time (JST)', tz: 'Asia/Tokyo' },
  ];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadCurrent = () => {
    setEpochInput(Math.floor(Date.now() / 1000).toString());
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Unix Epoch Timestamp & Global Timezone Converter
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Live ticking epoch clock and instant multi-timezone date/time conversion.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-indigo-50 px-3 py-1.5 font-mono text-xs font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
              Live Epoch: {currentEpoch}
            </span>
            <button
              onClick={loadCurrent}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Now</span>
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
              Enter Unix Epoch Timestamp (Seconds or Milliseconds)
            </label>
            <input
              type="text"
              value={epochInput}
              onChange={(e) => setEpochInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-mono text-base text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {timezones.map((item) => {
              let formattedTime = 'Invalid Timestamp';
              if (isValidDate) {
                try {
                  formattedTime = dateObj.toLocaleString('en-US', {
                    timeZone: item.tz,
                    dateStyle: 'full',
                    timeStyle: 'long',
                  });
                } catch {
                  formattedTime = dateObj.toUTCString();
                }
              }

              return (
                <div key={item.tz} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">{item.label}</h4>
                    <p className="mt-1 font-mono text-xs text-slate-800 dark:text-slate-200">{formattedTime}</p>
                  </div>
                  <button
                    onClick={() => handleCopy(formattedTime)}
                    className="rounded bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 shrink-0 ml-3"
                  >
                    Copy
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
