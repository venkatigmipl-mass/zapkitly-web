import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';

export function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 pb-20 dark:bg-slate-950">
      <SEOHead
        title="About ZapKitly — Private Browser Utilities & Creators"
        description="Learn about ZapKitly's engineering commitment to 100/100 Core Web Vitals performance, zero server-side storage, and complete client-side data privacy."
        path="/about"
      />
      <div className="mx-auto max-w-4xl px-4 pt-12 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          About ZapKitly
        </h1>
        <div className="mt-6 space-y-6 text-base leading-relaxed text-slate-700 dark:text-slate-300">
          <p>
            ZapKitly (zapkitly.com) is an enterprise-grade, ultra-fast multi-tool web platform engineered for e-commerce founders, US 1099 freelancers, print-on-demand creators, and software developers.
          </p>
          <p>
            Unlike traditional web apps that route sensitive financial ledgers, customer receipts, tax figures, and proprietary JSON payloads through remote cloud databases, ZapKitly executes 100% of calculations, validations, and conversions locally inside your browser runtime.
          </p>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white pt-4">
            Core Engineering Principles
          </h2>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Complete Client-Side Privacy:</strong> Your data never leaves your device. Calculations and parser results are stored strictly in your local browser storage (localStorage).</li>
            <li><strong>Zero-Latency Performance:</strong> Built with React, TypeScript, and Tailwind CSS to achieve 100/100 Core Web Vitals and lightning-fast execution speeds.</li>
            <li><strong>Authoritative SEO Architecture:</strong> Every tool features dedicated crawlable slugs, dynamic JSON-LD structured data, OpenGraph cards, and comprehensive step-by-step guides.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="min-h-screen bg-slate-50 pb-20 dark:bg-slate-950">
      <SEOHead
        title="Contact & Support | ZapKitly Browser Utility Suite"
        description="Get in touch with the ZapKitly engineering team for feedback, feature requests, custom tool solutions, or enterprise browser utility licensing assistance."
        path="/contact"
      />
      <div className="mx-auto max-w-4xl px-4 pt-12 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Contact &amp; Support
        </h1>
        <p className="mt-4 text-base text-slate-700 dark:text-slate-300">
          Have a feature request for any of our 50 client-side tools or need assistance with a workstation? We would love to hear from you.
        </p>
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">Support Email</p>
          <p className="mt-1 font-mono text-sm text-indigo-600 dark:text-indigo-400">support@zapkitly.com</p>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Response time: Usually within 24 hours on business days.
          </p>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 pb-20 dark:bg-slate-950">
      <SEOHead
        title="Privacy Policy & GDPR/CCPA Compliance | ZapKitly"
        description="Read ZapKitly's privacy policy. We process calculations 100% locally in your browser with zero remote server data logging or user data tracking."
        path="/privacy-policy"
      />
      <div className="mx-auto max-w-4xl px-4 pt-12 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: January 2026</p>

        <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              1. Information We Do Not Collect
            </h2>
            <p>
              ZapKitly operates on a strict client-side architecture. When you calculate Etsy profit margins, estimate US 1099 taxes, parse bank statements, check POD image resolutions, or validate JSON payloads, your data is processed entirely in your browser&apos;s JavaScript memory. We do not transmit, log, or store your financial figures, supplier costs, bank transactions, or source code on any remote database or server.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              2. Local Storage
            </h2>
            <p>
              To provide the LocalHistory feature (which saves your recent calculations for convenience), ZapKitly utilizes your browser&apos;s built-in <code className="font-mono text-xs">localStorage</code>. This data remains strictly on your device and can be cleared at any time using the &ldquo;Clear&rdquo; button within each tool.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              3. Google AdSense &amp; Cookies
            </h2>
            <p>
              We may display non-intrusive advertisements managed by Google AdSense to support the ongoing development of free utilities. Google and its partners use cookies to serve ads based on your prior visits to this and other websites. You can manage your ad personalization preferences via Google&apos;s Ad Settings.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 pb-20 dark:bg-slate-950">
      <SEOHead
        title="Terms of Service & User Agreement | ZapKitly Tools"
        description="Review ZapKitly's terms of service and acceptable use agreement for our collection of 50+ client-side browser utility tools and financial calculators."
        path="/terms"
      />
      <div className="mx-auto max-w-4xl px-4 pt-12 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Terms of Service
        </h1>
        <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <p>
            By accessing and using ZapKitly (zapkitly.com), you agree to be bound by these Terms of Service. If you do not agree, please refrain from using our tools.
          </p>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Use of Utilities
          </h2>
          <p>
            All calculators, validators, converters, and formatters are provided free of charge for personal and commercial productivity. You agree not to misuse or attempt to disrupt the client-side execution environment.
          </p>
        </div>
      </div>
    </div>
  );
}

export function DisclaimerPage() {
  return (
    <div className="min-h-screen bg-slate-50 pb-20 dark:bg-slate-950">
      <SEOHead
        title="Financial & Tax Disclaimer & Notices Hub | ZapKitly"
        description="ZapKitly provides educational estimates for e-commerce profits, taxes, and technical formatting. Review our full legal and financial disclaimer notice."
        path="/disclaimer"
      />
      <div className="mx-auto max-w-4xl px-4 pt-12 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Financial &amp; Tax Disclaimer
        </h1>
        <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <p>
            The calculators and estimation tools provided on ZapKitly (including the Etsy/Shopify Profit Calculator, US 1099 Self-Employment Tax Calculator, and POD DPI checkers) are designed for general educational and informational purposes only.
          </p>
          <p>
            ZapKitly is not a certified public accounting firm, financial advisor, or legal counsel. Tax laws, marketplace commission structures (Etsy, Shopify, Amazon), and IRS Form 1040-ES requirements are subject to change. Always consult a licensed CPA or legal professional before filing tax returns or making major pricing and business decisions.
          </p>
        </div>
      </div>
    </div>
  );
}
