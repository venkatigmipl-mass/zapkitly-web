import React, { useState } from 'react';
import { Copy, Check, FileText, Download, Sparkles } from 'lucide-react';

export function RobotsSitemapTool() {
  const [domain, setDomain] = useState('https://zapkitly.com');
  const [allowAll, setAllowAll] = useState(true);
  const [disallowAdmin, setDisallowAdmin] = useState(true);
  const [customRules, setCustomRules] = useState('Disallow: /api/\nDisallow: /private/');
  const [urlList, setUrlList] = useState('https://zapkitly.com/\nhttps://zapkitly.com/sitemap-html\nhttps://zapkitly.com/tools/etsy-shopify-profit-calculator\nhttps://zapkitly.com/tools/us-1099-freelance-tax-calculator\nhttps://zapkitly.com/tools/json-formatter-validator');
  const [copiedRobots, setCopiedRobots] = useState(false);
  const [copiedSitemap, setCopiedSitemap] = useState(false);

  const robotsTxt = `User-agent: *
${allowAll ? 'Allow: /' : 'Disallow: /'}
${disallowAdmin ? 'Disallow: /admin/\nDisallow: /dashboard/' : ''}
${customRules}

Sitemap: ${domain.replace(/\/$/, '')}/sitemap.xml`;

  const urls = urlList.split('\n').filter((u) => u.trim().length > 0);
  const currentDate = new Date().toISOString().split('T')[0];

  const xmlSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.trim()}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  const handleCopyRobots = () => {
    navigator.clipboard.writeText(robotsTxt);
    setCopiedRobots(true);
    setTimeout(() => setCopiedRobots(false), 2000);
  };

  const handleCopySitemap = () => {
    navigator.clipboard.writeText(xmlSitemap);
    setCopiedSitemap(true);
    setTimeout(() => setCopiedSitemap(false), 2000);
  };

  const loadSample = () => {
    setDomain('https://example.com');
    setUrlList('https://example.com/\nhttps://example.com/about\nhttps://example.com/pricing\nhttps://example.com/blog/seo-guide');
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Robots.txt & XML Sitemap Generator
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Build clean search engine crawl rules and compile bulk URL lists into standard XML sitemaps instantly.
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
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Website Domain URL
            </label>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Robots.txt Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="h-4 w-4 text-indigo-500" />
                <span>Robots.txt Configuration</span>
              </h3>

              <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowAll}
                    onChange={(e) => setAllowAll(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Allow all search engine crawlers (User-agent: *)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={disallowAdmin}
                    onChange={(e) => setDisallowAdmin(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Disallow /admin/ and /dashboard/ paths</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Custom Disallow / Allow Directives
                </label>
                <textarea
                  rows={3}
                  value={customRules}
                  onChange={(e) => setCustomRules(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-xs text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="rounded-xl bg-slate-900 p-4 text-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-semibold text-slate-400">robots.txt output</span>
                  <button
                    onClick={handleCopyRobots}
                    className="inline-flex items-center gap-1 rounded bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    {copiedRobots ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedRobots ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="overflow-x-auto font-mono text-xs text-emerald-400 leading-relaxed whitespace-pre-wrap">
                  {robotsTxt}
                </pre>
              </div>
            </div>

            {/* XML Sitemap Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-500" />
                <span>XML Sitemap Builder (Bulk URLs)</span>
              </h3>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Enter URLs (One per line)
                </label>
                <textarea
                  rows={6}
                  value={urlList}
                  onChange={(e) => setUrlList(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-xs text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="rounded-xl bg-slate-900 p-4 text-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-semibold text-slate-400">sitemap.xml output ({urls.length} URLs)</span>
                  <button
                    onClick={handleCopySitemap}
                    className="inline-flex items-center gap-1 rounded bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    {copiedSitemap ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedSitemap ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="max-h-48 overflow-y-auto font-mono text-[11px] text-emerald-400 leading-relaxed whitespace-pre-wrap">
                  {xmlSitemap}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
