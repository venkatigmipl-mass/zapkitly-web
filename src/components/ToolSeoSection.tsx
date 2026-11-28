import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowRight } from 'lucide-react';
import type { FlagshipGuideData } from '../data/flagshipSeoGuides';
import type { ToolItem } from '../data/toolsDirectory';

interface ToolSeoSectionProps {
  guide: FlagshipGuideData;
  relatedTools: ToolItem[];
}

export function ToolSeoSection({ guide, relatedTools }: ToolSeoSectionProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="mt-12 space-y-10">
      {/* Step-by-step How-To & Formulas */}
      <section className="grid gap-8 border-t border-slate-200 pt-10 lg:grid-cols-2 dark:border-slate-800">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            How to Use This Tool
          </h2>
          <ol className="mt-4 space-y-3">
            {guide.howToSteps.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white font-mono text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {guide.formulaHeading}
          </h2>
          <ul className="mt-4 space-y-2.5">
            {guide.formulaLines.map((line, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
              >
                {line}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Authoritative 400+ word SEO Guide */}
      <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          In-Depth Guide &amp; Best Practices
        </h2>
        <div className="mt-4 space-y-4 text-[15px] leading-7 text-slate-700 dark:text-slate-300">
          {guide.guideParagraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </article>

      {/* 4-Question Accordion FAQ */}
      <section aria-labelledby="faq-heading">
        <h2
          id="faq-heading"
          className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          Frequently Asked Questions
        </h2>
        <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {guide.faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <span className="text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-100">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Related Tools Internal Linking */}
      <section aria-labelledby="related-tools-heading">
        <div className="flex items-center justify-between">
          <h2
            id="related-tools-heading"
            className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Related ZapKitly Tools
          </h2>
          <Link
            to="/sitemap-html"
            className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            View all 50 tools
          </Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {relatedTools.map((rt) => (
            <Link
              key={rt.id}
              to={`/tools/${rt.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{rt.category}</span>
                  <span>{rt.status === 'live' ? 'LIVE' : rt.estimatedLatency}</span>
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
                  {rt.name}
                </h3>
              </div>
              <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                <span>{rt.status === 'live' ? 'Open tool' : 'View roadmap'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
