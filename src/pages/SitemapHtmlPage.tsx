import { Link } from 'react-router-dom';
import { Layers, ArrowRight, CheckCircle, Clock } from 'lucide-react';
import { TOOLS_DIRECTORY, TOOL_CATEGORIES } from '../data/toolsDirectory';
import { SEOHead } from '../components/SEOHead';
import { AdSlot, SHOW_ADS } from '../components/AdSlot';

export function SitemapHtmlPage() {
  return (
    <div className="min-h-screen bg-slate-50 pb-20 dark:bg-slate-950">
      <SEOHead
        title="HTML Sitemap & Complete Tool Index Hub | ZapKitly"
        description="Browse all 50 enterprise-grade utilities on ZapKitly organized by E-Commerce, Finance, PDF & Docs, Developer, and Creator tool category hubs."
        path="/sitemap-html"
      />

      {SHOW_ADS && (
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <AdSlot variant="leaderboard" slotId="sitemap-top-leaderboard" />
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
            <Layers className="h-3.5 w-3.5" />
            <span>Discover Every Tool in 1 Click</span>
          </div>
          <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            ZapKitly Ecosystem Sitemap &amp; Hub
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
            A comprehensive hierarchical directory of all 50 client-side utilities designed for search engine crawlers and power users.
          </p>
        </div>

        <div className="mt-10 space-y-12">
          {TOOL_CATEGORIES.map((category) => {
            const toolsInCat = TOOLS_DIRECTORY.filter((t) => t.category === category);
            return (
              <section key={category} className="space-y-4">
                <div className="flex items-center gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {category} Tools
                  </h2>
                  <span className="rounded-full bg-slate-200 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {toolsInCat.length} utilities
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {toolsInCat.map((tool) => (
                    <Link
                      key={tool.id}
                      to={`/tools/${tool.slug}`}
                      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-all hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-400">
                            ZapKitly {category}
                          </span>
                          {tool.status === 'live' ? (
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                              <CheckCircle className="h-3 w-3" />
                              <span>LIVE</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                              <Clock className="h-3 w-3" />
                              <span>{tool.estimatedLatency}</span>
                            </span>
                          )}
                        </div>
                        <h3 className="font-display mt-2 text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                          {tool.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {tool.shortDesc}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-indigo-600 dark:border-slate-800 dark:text-indigo-400">
                        <span>{tool.status === 'live' ? 'Open live tool' : 'View roadmap'}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
