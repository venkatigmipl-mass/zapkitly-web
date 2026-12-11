import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { TOOLS_DIRECTORY } from '../src/data/toolsDirectory';
import { FLAGSHIP_GUIDES, NEW_FLAGSHIP_GUIDES, FINANCE_FLAGSHIP_GUIDES } from '../src/data/flagshipSeoGuides';
import { PDF_FLAGSHIP_GUIDES } from '../src/data/pdfSeoGuides';
import { DEV_CREATOR_FLAGSHIP_GUIDES } from '../src/data/devCreatorSeoGuides';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

const templatePath = path.join(distDir, 'index.html');
if (!fs.existsSync(templatePath)) {
  console.error('Error: dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf-8');

const BASE_DOMAIN = 'https://zapkitly.com';

interface PageMeta {
  route: string;
  title: string;
  description: string;
  h1Text: string;
}

const staticPages: PageMeta[] = [
  {
    route: '/',
    title: 'ZapKitly — Fast Privacy-First Tools & Calculators',
    description: 'Enterprise-grade browser utilities for Etsy margins, US 1099 taxes, POD DPI checks, CSV conversion, and JSON formatting with zero server logging.',
    h1Text: 'Enterprise-Grade Utilities for Creators & Founders',
  },
  {
    route: '/sitemap-html',
    title: 'HTML Sitemap & Complete Tool Index Hub | ZapKitly',
    description: 'Browse all 50 enterprise-grade utilities on ZapKitly organized by E-Commerce, Finance, PDF & Docs, Developer, and Creator tool category hubs.',
    h1Text: 'ZapKitly Ecosystem Sitemap & Hub',
  },
  {
    route: '/about',
    title: 'About ZapKitly — Private Browser Utilities & Creators',
    description: "Learn about ZapKitly's engineering commitment to 100/100 Core Web Vitals performance, zero server-side storage, and complete client-side data privacy.",
    h1Text: 'About ZapKitly',
  },
  {
    route: '/contact',
    title: 'Contact & Support | ZapKitly Browser Utility Suite',
    description: 'Get in touch with the ZapKitly engineering team for feedback, feature requests, custom tool solutions, or enterprise browser utility licensing assistance.',
    h1Text: 'Contact & Support',
  },
  {
    route: '/privacy-policy',
    title: 'Privacy Policy & GDPR/CCPA Compliance | ZapKitly',
    description: "Read ZapKitly's privacy policy. We process calculations 100% locally in your browser with zero remote server data logging or user data tracking.",
    h1Text: 'Privacy Policy',
  },
  {
    route: '/terms',
    title: 'Terms of Service & User Agreement | ZapKitly Tools',
    description: "Review ZapKitly's terms of service and acceptable use agreement for our collection of 50+ client-side browser utility tools and financial calculators.",
    h1Text: 'Terms of Service',
  },
  {
    route: '/disclaimer',
    title: 'Financial & Tax Disclaimer & Notices Hub | ZapKitly',
    description: 'ZapKitly provides educational estimates for e-commerce profits, taxes, and technical formatting. Review our full legal and financial disclaimer notice.',
    h1Text: 'Financial & Tax Disclaimer',
  },
];

function renderPageHtml(meta: PageMeta) {
  const canonicalUrl = `${BASE_DOMAIN}${meta.route === '/' ? '/' : meta.route}`;
  
  let html = template
    .replace(/<title>.*?<\/title>/, `<title>${meta.title}</title>`)
    .replace(/<meta name="description" content=".*?"\s*\/?>/, `<meta name="description" content="${meta.description}" />`)
    .replace(/<meta property="og:title" content=".*?"\s*\/?>/, `<meta property="og:title" content="${meta.title}" />`)
    .replace(/<meta property="og:description" content=".*?"\s*\/?>/, `<meta property="og:description" content="${meta.description}" />`)
    .replace(/<meta property="og:url" content=".*?"\s*\/?>/, `<meta property="og:url" content="${canonicalUrl}" />`)
    .replace(/<link rel="canonical" href=".*?"\s*\/?>/, `<link rel="canonical" href="${canonicalUrl}" />`)
    .replace(/<meta name="twitter:title" content=".*?"\s*\/?>/, `<meta name="twitter:title" content="${meta.title}" />`)
    .replace(/<meta name="twitter:description" content=".*?"\s*\/?>/, `<meta name="twitter:description" content="${meta.description}" />`);

  const rootContent = `
    <div style="min-height:100vh;background:#f8fafc;color:#0f172a;font-family:system-ui,-apple-system,sans-serif;padding:2rem;">
      <header style="max-width:1152px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;padding-bottom:2rem;">
        <a href="/" style="font-weight:800;font-size:1.25rem;color:#4f46e5;text-decoration:none;">ZapKitly</a>
      </header>
      <main style="max-width:1152px;margin:0 auto;">
        <h1 style="font-size:2.25rem;font-weight:800;letter-spacing:-0.025em;color:#0f172a;margin-bottom:1rem;">${meta.h1Text}</h1>
        <p style="font-size:1.125rem;color:#475569;line-height:1.75;max-width:48rem;">${meta.description}</p>
      </main>
    </div>
  `;

  html = html.replace('<div id="root"></div>', `<div id="root">${rootContent}</div>`);
  return html;
}

// Generate static pages
for (const p of staticPages) {
  const html = renderPageHtml(p);
  if (p.route === '/') {
    fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf-8');
  } else {
    const cleanRoute = p.route.replace(/^\//, '');
    const outDir = path.join(distDir, cleanRoute);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf-8');
  }
  console.log(`Pre-rendered: ${p.route}`);
}

// Generate tool pages
for (const tool of TOOLS_DIRECTORY) {
  const guide =
    FLAGSHIP_GUIDES[tool.slug] ||
    NEW_FLAGSHIP_GUIDES[tool.slug] ||
    FINANCE_FLAGSHIP_GUIDES[tool.slug] ||
    PDF_FLAGSHIP_GUIDES[tool.slug] ||
    DEV_CREATOR_FLAGSHIP_GUIDES[tool.slug];

  const title = guide ? guide.seoTitle : `${tool.name} | ZapKitly`;
  const description = guide ? guide.seoDescription : tool.shortDesc;
  const h1Text = tool.name;

  const pageMeta: PageMeta = {
    route: `/tools/${tool.slug}`,
    title,
    description,
    h1Text,
  };

  const html = renderPageHtml(pageMeta);
  const outDir = path.join(distDir, 'tools', tool.slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf-8');
  console.log(`Pre-rendered tool: /tools/${tool.slug}`);
}

console.log('Static pre-rendering completed successfully.');
