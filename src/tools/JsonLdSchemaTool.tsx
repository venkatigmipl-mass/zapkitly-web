import React, { useState } from 'react';
import { Copy, Check, Code, Sparkles } from 'lucide-react';

export function JsonLdSchemaTool() {
  const [schemaType, setSchemaType] = useState<'FAQPage' | 'SoftwareApplication' | 'Product' | 'LocalBusiness'>('FAQPage');
  const [name, setName] = useState('ZapKitly Platform');
  const [description, setDescription] = useState('Enterprise multi-tool suite for e-commerce, finance, and developers.');
  const [url, setUrl] = useState('https://zapkitly.com');
  const [copied, setCopied] = useState(false);

  let schemaObj: any = {};

  if (schemaType === 'FAQPage') {
    schemaObj = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Are all tools free to use?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes, all tools execute 100% client-side in your browser with zero usage fees.',
          },
        },
        {
          '@type': 'Question',
          name: 'Is my data secure?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes, no files or financial records are ever sent to an external server.',
          },
        },
      ],
    };
  } else if (schemaType === 'SoftwareApplication') {
    schemaObj = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: name,
      operatingSystem: 'All',
      applicationCategory: 'BusinessApplication',
      description: description,
      url: url,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    };
  } else if (schemaType === 'Product') {
    schemaObj = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: name,
      description: description,
      brand: {
        '@type': 'Brand',
        name: 'ZapKitly',
      },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'USD',
        price: '49.00',
        availability: 'https://schema.org/InStock',
      },
    };
  } else {
    schemaObj = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: name,
      image: `${url}/logo.png`,
      '@id': url,
      url: url,
      telephone: '+1-555-839-2041',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '100 Tech Boulevard, Suite 400',
        addressLocality: 'San Francisco',
        addressRegion: 'CA',
        postalCode: '94105',
        addressCountry: 'US',
      },
    };
  }

  const jsonString = JSON.stringify(schemaObj, null, 2);
  const scriptTag = `<script type="application/ld+json">\n${jsonString}\n</script>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(scriptTag);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadSample = () => {
    setSchemaType('SoftwareApplication');
    setName('Amazon FBA Profit Calculator');
    setDescription('Calculate Amazon FBA fulfillment and net ROI instantly.');
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Google Rich Snippets JSON-LD Schema Generator
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Generate validated Schema.org structured data for FAQ, SoftwareApplication, Product, and LocalBusiness.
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

        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                Schema Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['FAQPage', 'SoftwareApplication', 'Product', 'LocalBusiness'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setSchemaType(t)}
                    className={`rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors text-left border ${
                      schemaType === t
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-500'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Entity Name / Title
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 shadow-xs focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Description
              </label>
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
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Code className="h-4 w-4 text-emerald-500" />
                <span>Generated JSON-LD Snippet</span>
              </h3>
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied Script Tag' : 'Copy Schema Tag'}</span>
              </button>
            </div>

            <div className="rounded-xl bg-slate-900 p-4 text-slate-100">
              <pre className="max-h-96 overflow-y-auto font-mono text-xs text-emerald-400 leading-relaxed whitespace-pre-wrap">
                {scriptTag}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
