import { useEffect } from 'react';
import type { FaqItem } from '../data/flagshipSeoGuides';

interface SEOHeadProps {
  title: string;
  description: string;
  path: string;
  softwareApp?: {
    name: string;
    category: string;
    description: string;
  };
  faqs?: FaqItem[];
}

const BASE_DOMAIN = 'https://zapkitly.com';

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

export function SEOHead({ title, description, path, softwareApp, faqs }: SEOHeadProps) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${BASE_DOMAIN}${normalizedPath === '/' ? '/' : normalizedPath}`;

  useEffect(() => {
    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:site_name', 'ZapKitly');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertCanonical(canonicalUrl);

    // Build JSON-LD graph
    const graph: Record<string, unknown>[] = [];

    if (softwareApp) {
      graph.push({
        '@type': 'SoftwareApplication',
        name: softwareApp.name,
        applicationCategory: softwareApp.category,
        operatingSystem: 'Web Browser',
        url: canonicalUrl,
        description: softwareApp.description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        publisher: {
          '@type': 'Organization',
          name: 'ZapKitly',
          url: BASE_DOMAIN,
        },
      });
    } else {
      graph.push({
        '@type': 'WebPage',
        name: title,
        description,
        url: canonicalUrl,
        isPartOf: {
          '@type': 'WebSite',
          name: 'ZapKitly',
          url: BASE_DOMAIN,
        },
      });
    }

    if (faqs && faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    const scriptId = 'zapkitly-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [title, description, canonicalUrl, softwareApp, faqs]);

  return null;
}
