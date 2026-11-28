import React, { useState } from 'react';
import { Copy, Check, Sparkles, Globe, Twitter, Share2 } from 'lucide-react';

export function MetaTagPreviewTool() {
  const [title, setTitle] = useState('ZapKitly — Enterprise-Grade Multi-Tool Platform');
  const [description, setDescription] = useState('Explore 50+ instant client-side utility tools for e-commerce sellers, finance, developers, and creators with zero server latency.');
  const [url, setUrl] = useState('https://zapkitly.com/tools/meta-tag-og-twitter-previewer');
  const [imageUrl, setImageUrl] = useState('https://zapkitly.com/og-cover.png');
  const [copied, setCopied] = useState(false);

  const titleLength = title.length;
  const descLength = description.length;

  const htmlTags = `<!-- Primary Meta Tags -->
<title>${title}</title>
<meta name="title" content="${title}">
<meta name="description" content="${description}">

<!-- Open Graph / Facebook -->
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${imageUrl}">

<!-- Twitter Card -->
<meta property="twitter:card" content="summary_large_image">
<meta property="twitter:url" content="${url}">
<meta property="twitter:title" content="${title}">
<meta property="twitter:description" content="${description}">
<meta property="twitter:image" content="${imageUrl}">`;

  const handleCopy = () => {
    navigator.clipboard.writeText(htmlTags);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadSample = () => {
    setTitle('Amazon FBA Profit & ROI Calculator | ZapKitly');
    setDescription('Calculate Amazon FBA fulfillment fees, referral percentages, PPC ad spend, and net ROI instantly with 100% browser privacy.');
    setUrl('https://zapkitly.com/tools/amazon-fba-profit-calculator');
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Google SERP, OpenGraph & Twitter/X Meta Tag Generator
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Test title and description character lengths in real-time and preview how links render on Google, X, and Facebook.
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

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Inputs */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Meta Title
                </label>
                <span className={`text-xs font-mono font-medium ${titleLength <= 60 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {titleLength}/60 chars {titleLength <= 60 ? '✓ Optimal' : '⚠️ Long'}
                </span>
              </div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <div className="flex justify-between items-center">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Meta Description
                </label>
                <span className={`text-xs font-mono font-medium ${descLength >= 120 && descLength <= 160 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {descLength}/160 chars {descLength >= 120 && descLength <= 160 ? '✓ Optimal' : '⚠️ Target 120-160'}
                </span>
              </div>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Canonical URL
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Social Card Image URL (OG Image)
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Live Previews */}
          <div className="space-y-6">
            {/* Google SERP Preview */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-indigo-500" />
                <span>Google Search Result Preview</span>
              </h3>
              <div className="rounded-lg bg-white p-4 shadow-xs dark:bg-slate-900">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 mb-1">
                  <div className="h-4 w-4 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold">Z</div>
                  <span className="truncate">{url}</span>
                </div>
                <h4 className="text-blue-600 dark:text-blue-400 font-medium text-base hover:underline cursor-pointer line-clamp-1">
                  {title}
                </h4>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {description}
                </p>
              </div>
            </div>

            {/* Twitter / X Card Preview */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                <Twitter className="h-4 w-4 text-sky-500" />
                <span>Twitter / X Large Image Card Preview</span>
              </h3>
              <div className="overflow-hidden rounded-xl bg-white border border-slate-200 shadow-xs dark:bg-slate-900 dark:border-slate-800">
                <div className="aspect-[1200/630] bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 text-xs font-medium relative">
                  <div className="absolute inset-0 bg-indigo-900/10 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400">
                    1200 × 630 OpenGraph Banner
                  </div>
                </div>
                <div className="p-3">
                  <span className="text-[11px] text-slate-500 uppercase">
                    {(() => {
                      try {
                        return new URL(url.startsWith('http') ? url : `https://${url || 'zapkitly.com'}`).hostname;
                      } catch {
                        return 'zapkitly.com';
                      }
                    })()}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 mt-0.5">{title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{description}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Generated HTML Output */}
        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-900 p-5 text-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase">Generated HTML & OpenGraph Tags</h3>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied to Clipboard' : 'Copy HTML Meta Tags'}</span>
            </button>
          </div>
          <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 font-mono text-xs text-emerald-400 leading-relaxed">
            {htmlTags}
          </pre>
        </div>
      </div>
    </div>
  );
}
