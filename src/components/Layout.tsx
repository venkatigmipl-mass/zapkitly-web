import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sun, Moon, Menu, X } from 'lucide-react';
import { CommandSearchModal } from './CommandSearchModal';
import { LIVE_FLAGSHIP_TOOLS } from '../data/toolsDirectory';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = window.localStorage.getItem('zapkitly_theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      window.localStorage.setItem('zapkitly_theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('zapkitly_theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Clean single-line wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
          >
            ZapKitly
          </Link>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <Link
              to="/tools/etsy-shopify-profit-calculator"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4 dark:hover:text-white"
            >
              Margin Calc
            </Link>
            <Link
              to="/tools/us-1099-freelance-tax-calculator"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4 dark:hover:text-white"
            >
              1099 Tax
            </Link>
            <Link
              to="/tools/pod-300-dpi-checker"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4 dark:hover:text-white"
            >
              300 DPI
            </Link>
            <Link
              to="/sitemap-html"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4 dark:hover:text-white"
            >
              Directory
            </Link>
            <Link
              to="/about"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4 dark:hover:text-white"
            >
              About
            </Link>
          </nav>

          {/* Zone 3: Primary Search action + theme toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800"
            >
              <Search className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span>Search Tools</span>
              <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 sm:inline-block dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close mobile menu' : 'Open mobile menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 md:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-2 text-sm">
              {LIVE_FLAGSHIP_TOOLS.map((tool) => (
                <Link
                  key={tool.id}
                  to={`/tools/${tool.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-2 py-2 font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  {tool.name}
                </Link>
              ))}
              <Link
                to="/sitemap-html"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-2 py-2 font-medium text-indigo-600 hover:bg-slate-100 dark:text-indigo-400 dark:hover:bg-slate-900"
              >
                All 50 Tools Sitemap
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link
                to="/"
                className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white"
              >
                ZapKitly
              </Link>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Client-side calculators, parsers, and developer utilities built for speed and complete browser privacy.
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Flagship Tools</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                {LIVE_FLAGSHIP_TOOLS.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      to={`/tools/${tool.slug}`}
                      className="transition-colors hover:text-slate-900 dark:hover:text-white"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Platform</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <Link to="/sitemap-html" className="hover:text-slate-900 dark:hover:text-white">
                    HTML Sitemap & Index Hub
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-slate-900 dark:hover:text-white">
                    About ZapKitly
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-slate-900 dark:hover:text-white">
                    Contact & Support
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Legal & Trust</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <Link to="/privacy-policy" className="hover:text-slate-900 dark:hover:text-white">
                    Privacy Policy (GDPR / CCPA)
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-slate-900 dark:hover:text-white">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/disclaimer" className="hover:text-slate-900 dark:hover:text-white">
                    Financial & Tax Disclaimer
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center dark:border-slate-800 dark:text-slate-400">
            <p>© {new Date().getFullYear()} ZapKitly (zapkitly.com). All calculations run locally in your browser.</p>
            <div className="flex items-center gap-4">
              <Link to="/sitemap-html" className="hover:text-slate-900 dark:hover:text-white">
                Sitemap
              </Link>
              <Link to="/privacy-policy" className="hover:text-slate-900 dark:hover:text-white">
                Privacy
              </Link>
              <Link to="/terms" className="hover:text-slate-900 dark:hover:text-white">
                Terms
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <CommandSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
