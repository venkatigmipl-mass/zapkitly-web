import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  Zap,
  ShieldCheck,
  Cpu,
  Layers,
  Sparkles,
  DollarSign,
  FileSpreadsheet,
  CheckCircle,
} from 'lucide-react';
import {
  TOOLS_DIRECTORY,
  TOOL_CATEGORIES,
  type ToolCategory,
} from '../data/toolsDirectory';
import { SEOHead } from '../components/SEOHead';
import { AdSlot, SHOW_ADS } from '../components/AdSlot';
import { filterToolsFuzzy } from '../utils/fuzzySearch';

const FEATURED_FLAGSHIP_SLUGS = new Set([
  'etsy-shopify-profit-calculator',
  'us-1099-freelance-tax-calculator',
  'pod-300-dpi-checker',
  'bank-statement-to-csv',
  'json-formatter-validator',
]);

const FEATURED_FLAGSHIP_TOOLS = TOOLS_DIRECTORY.filter((t) =>
  FEATURED_FLAGSHIP_SLUGS.has(t.slug)
);

export function HomePage() {
  const [heroSearch, setHeroSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'All'>('All');
  const navigate = useNavigate();

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroSearch.trim()) return;
    const matches = filterToolsFuzzy(TOOLS_DIRECTORY, heroSearch);
    if (matches.length > 0) {
      navigate(`/tools/${matches[0].slug}`);
    }
  };

  const filteredDirectory =
    selectedCategory === 'All'
      ? TOOLS_DIRECTORY
      : TOOLS_DIRECTORY.filter((t) => t.category === selectedCategory);

  return (
    <div className="min-h-screen bg-slate-50 pb-20 dark:bg-slate-950">
      <SEOHead
        title="ZapKitly — Fast, Private Client-Side Tools for Creators & Founders"
        description="Enterprise-grade, zero-latency browser utilities for Etsy/Shopify margins, US 1099 freelance taxes, POD 300 DPI checks, bank statement CSV conversion, and JSON formatting."
        path="/"
      />

      {SHOW_ADS && (
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <AdSlot variant="leaderboard" slotId="home-top-leaderboard" />
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1 text-xs font-semibold text-indigo-800 backdrop-blur-xs dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>100% Client-Side Architecture · Zero Data Server Logging</span>
          </div>

          <h1 className="font-display mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl dark:text-white">
            Enterprise-Grade Utilities for <span className="text-indigo-600 dark:text-indigo-400">Creators &amp; Founders</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            ZapKitly delivers 50 ultra-fast, zero-lag browser tools engineered for Core Web Vitals performance, instant calculations, and complete data privacy.
          </p>

          {/* Hero Prominent Search Bar */}
          <form onSubmit={handleHeroSubmit} className="mx-auto mt-8 max-w-2xl">
            <div className="relative flex items-center rounded-2xl border border-slate-300 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <Search className="absolute left-4 h-5 w-5 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Search across all 50 tools (e.g., Etsy profit, 1099 tax, 300 DPI, CSV)..."
                aria-label="Search ZapKitly tools"
                className="w-full bg-transparent py-4 pl-12 pr-32 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
              />
              <button
                type="submit"
                className="absolute right-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                Search Tool
              </button>
            </div>
          </form>

          {/* Trust Badges */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-500" />
              <span>&lt; 50ms Client Execution</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>GDPR &amp; CCPA Compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-indigo-500" />
              <span>Local WebAssembly &amp; Regex</span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Flagship 5-Tool Showcase */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Live Flagship Workstations
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              The First 5 Flagship Tools
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Fully interactive calculators and parsers with LocalHistory and CSV export.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURED_FLAGSHIP_TOOLS.map((tool, idx) => (
            <Link
              key={tool.id}
              to={`/tools/${tool.slug}`}
              className={`group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 ${
                idx === 0 ? 'md:col-span-2 lg:col-span-2 bg-gradient-to-br from-white via-indigo-50/30 to-white dark:from-slate-900 dark:via-indigo-950/20 dark:to-slate-900' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {tool.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    <CheckCircle className="h-3 w-3" />
                    <span>LIVE TOOL</span>
                  </span>
                </div>

                <h3 className="font-display mt-3 text-lg font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                  {tool.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {tool.shortDesc}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-indigo-600 dark:border-slate-800 dark:text-indigo-400">
                <span>Launch live workstation</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {SHOW_ADS && (
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <AdSlot variant="leaderboard" slotId="home-mid-leaderboard" />
        </div>
      )}

      {/* 50-Tool Ecosystem Directory */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Ecosystem Index
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
              The 50-Tool Ecosystem Directory
            </h2>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              All ({TOOLS_DIRECTORY.length} Live)
            </button>
            {TOOL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDirectory.map((tool) => (
            <Link
              key={tool.id}
              to={`/tools/${tool.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-all hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">{tool.category}</span>
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    <CheckCircle className="h-3 w-3" />
                    <span>LIVE</span>
                  </span>
                </div>
                <h3 className="font-display mt-2 text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                  {tool.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {tool.shortDesc}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-indigo-600 dark:border-slate-800 dark:text-indigo-400">
                <span>Launch live tool</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/sitemap-html"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>Explore Complete HTML Sitemap &amp; Category Hub</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
