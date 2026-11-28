import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, ShieldCheck, Zap } from 'lucide-react';
import { getToolBySlug, getRelatedTools } from '../data/toolsDirectory';
import { FLAGSHIP_GUIDES, NEW_FLAGSHIP_GUIDES, FINANCE_FLAGSHIP_GUIDES } from '../data/flagshipSeoGuides';
import { PDF_FLAGSHIP_GUIDES } from '../data/pdfSeoGuides';
import { DEV_CREATOR_FLAGSHIP_GUIDES } from '../data/devCreatorSeoGuides';
import { SEOHead } from '../components/SEOHead';
import { AdSlot } from '../components/AdSlot';
import { ToolSeoSection } from '../components/ToolSeoSection';

import { EtsyShopifyProfitTool } from '../tools/EtsyShopifyProfitTool';
import { Us1099TaxTool } from '../tools/Us1099TaxTool';
import { PodDpiCheckerTool } from '../tools/PodDpiCheckerTool';
import { BankStatementCsvTool } from '../tools/BankStatementCsvTool';
import { JsonFormatterTool } from '../tools/JsonFormatterTool';

import { AmazonFbaTool } from '../tools/AmazonFbaTool';
import { ImageBgRemoverTool } from '../tools/ImageBgRemoverTool';
import { WebpConverterTool } from '../tools/WebpConverterTool';
import { ProductImageResizerTool } from '../tools/ProductImageResizerTool';
import { BulkWatermarkerTool } from '../tools/BulkWatermarkerTool';
import { QrBarcodeTool } from '../tools/QrBarcodeTool';
import { DimWeightTool } from '../tools/DimWeightTool';
import { EtsySeoAnalyzerTool } from '../tools/EtsySeoAnalyzerTool';
import { DiscountBundleTool } from '../tools/DiscountBundleTool';
import { ColorPaletteTool } from '../tools/ColorPaletteTool';

import { InvoicePdfTool } from '../tools/InvoicePdfTool';
import { StripePaypalFeeTool } from '../tools/StripePaypalFeeTool';
import { RoasRoiTool } from '../tools/RoasRoiTool';
import { SaasMrrTool } from '../tools/SaasMrrTool';
import { BusinessBreakEvenTool } from '../tools/BusinessBreakEvenTool';
import { LoanAmortizationTool } from '../tools/LoanAmortizationTool';
import { CompoundInterestTool } from '../tools/CompoundInterestTool';
import { HourlySalaryTool } from '../tools/HourlySalaryTool';
import { SalesTaxVatTool } from '../tools/SalesTaxVatTool';
import { MarkupMarginTool } from '../tools/MarkupMarginTool';

import { YoutubeThumbnailTool } from '../tools/YoutubeThumbnailTool';
import { MetaTagPreviewTool } from '../tools/MetaTagPreviewTool';
import { RobotsSitemapTool } from '../tools/RobotsSitemapTool';
import { JsonLdSchemaTool } from '../tools/JsonLdSchemaTool';
import { UtmBuilderTool } from '../tools/UtmBuilderTool';
import { RegexTesterTool } from '../tools/RegexTesterTool';
import { JwtDecoderTool } from '../tools/JwtDecoderTool';
import { Base64EncoderTool } from '../tools/Base64EncoderTool';
import { CodeFormatterTool } from '../tools/CodeFormatterTool';
import { SecureGenTool } from '../tools/SecureGenTool';
import { WcagContrastTool } from '../tools/WcagContrastTool';
import { UnixTimezoneTool } from '../tools/UnixTimezoneTool';
import { CssGeneratorTool } from '../tools/CssGeneratorTool';

import { PdfMergeTool } from '../tools/PdfMergeTool';
import { PdfSplitTool } from '../tools/PdfSplitTool';
import { PdfCompressTool } from '../tools/PdfCompressTool';
import { ImageToPdfTool } from '../tools/ImageToPdfTool';
import { PdfToImageTool } from '../tools/PdfToImageTool';
import { PdfRotateReorderTool } from '../tools/PdfRotateReorderTool';
import { PdfWatermarkTool } from '../tools/PdfWatermarkTool';
import { WordCounterTool } from '../tools/WordCounterTool';
import { MarkdownEditorTool } from '../tools/MarkdownEditorTool';
import { TextDiffTool } from '../tools/TextDiffTool';
import { CaseConverterTool } from '../tools/CaseConverterTool';
import { LoremDataGenTool } from '../tools/LoremDataGenTool';

export function ToolPage() {
  const { slug } = useParams<{ slug: string }>();
  const currentSlug = slug || '';
  const tool = getToolBySlug(currentSlug);
  const guide =
    FLAGSHIP_GUIDES[currentSlug] ||
    NEW_FLAGSHIP_GUIDES[currentSlug] ||
    FINANCE_FLAGSHIP_GUIDES[currentSlug] ||
    PDF_FLAGSHIP_GUIDES[currentSlug] ||
    DEV_CREATOR_FLAGSHIP_GUIDES[currentSlug];

  if (!tool) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <SEOHead
          title="Tool Not Found | ZapKitly"
          description="The requested utility tool could not be found on ZapKitly."
          path={window.location.pathname}
        />
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Tool Not Found
        </h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          The tool you are looking for does not exist or has been relocated in our directory.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Homepage</span>
        </Link>
      </div>
    );
  }

  const relatedTools = getRelatedTools(tool, 4);

  return (
    <div className="min-h-screen bg-slate-50 pb-20 dark:bg-slate-950">
      {guide ? (
        <SEOHead
          title={guide.seoTitle}
          description={guide.seoDescription}
          path={`/tools/${tool.slug}`}
          softwareApp={{
            name: tool.name,
            category: tool.category,
            description: tool.shortDesc,
          }}
          faqs={guide.faqs}
        />
      ) : (
        <SEOHead
          title={`${tool.name} | ZapKitly`}
          description={tool.shortDesc}
          path={`/tools/${tool.slug}`}
          softwareApp={{
            name: tool.name,
            category: tool.category,
            description: tool.shortDesc,
          }}
        />
      )}

      {/* AdSense Top Leaderboard Ad Slot (0.00 CLS) */}
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <AdSlot variant="leaderboard" slotId={`top-leaderboard-${tool.slug}`} />
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        {/* Breadcrumb & Header */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Link to="/" className="hover:text-slate-900 dark:hover:text-white">
              Home
            </Link>
            <span>/</span>
            <Link to="/sitemap-html" className="hover:text-slate-900 dark:hover:text-white">
              {tool.category}
            </Link>
            <span>/</span>
            <span className="text-slate-800 dark:text-slate-200">{tool.name}</span>
          </div>

          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  {tool.name}
                </h1>
                <span className="shrink-0 whitespace-nowrap rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold tracking-wide text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  LIVE TOOL
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{tool.shortDesc}</p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                <span>100% Client-Side</span>
              </span>
              <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span>Zero Server Logs</span>
              </span>
              <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-indigo-500" />
                <span>{tool.estimatedLatency}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Live Tool Workspaces */}
        <div className="mt-8">
          {tool.slug === 'etsy-shopify-profit-calculator' && <EtsyShopifyProfitTool />}
          {tool.slug === 'us-1099-freelance-tax-calculator' && <Us1099TaxTool />}
          {tool.slug === 'pod-300-dpi-checker' && <PodDpiCheckerTool />}
          {tool.slug === 'bank-statement-to-csv' && <BankStatementCsvTool />}
          {tool.slug === 'json-formatter-validator' && <JsonFormatterTool />}

          {tool.slug === 'amazon-fba-profit-calculator' && <AmazonFbaTool />}
          {tool.slug === 'image-background-remover' && <ImageBgRemoverTool />}
          {tool.slug === 'webp-avif-image-converter' && <WebpConverterTool />}
          {tool.slug === 'ecommerce-product-image-resizer' && <ProductImageResizerTool />}
          {tool.slug === 'bulk-image-watermarker' && <BulkWatermarkerTool />}
          {tool.slug === 'qr-code-barcode-generator' && <QrBarcodeTool />}
          {tool.slug === 'shipping-box-dim-weight-calculator' && <DimWeightTool />}
          {tool.slug === 'etsy-seo-tag-title-analyzer' && <EtsySeoAnalyzerTool />}
          {tool.slug === 'discount-bundle-pricing-calculator' && <DiscountBundleTool />}
          {tool.slug === 'image-color-palette-extractor' && <ColorPaletteTool />}

          {tool.slug === 'invoice-pdf-generator' && <InvoicePdfTool />}
          {tool.slug === 'stripe-paypal-fee-calculator' && <StripePaypalFeeTool />}
          {tool.slug === 'roas-ad-spend-roi-calculator' && <RoasRoiTool />}
          {tool.slug === 'saas-mrr-churn-ltv-calculator' && <SaasMrrTool />}
          {tool.slug === 'business-break-even-calculator' && <BusinessBreakEvenTool />}
          {tool.slug === 'loan-mortgage-amortization-calculator' && <LoanAmortizationTool />}
          {tool.slug === 'compound-interest-investment-calculator' && <CompoundInterestTool />}
          {tool.slug === 'hourly-to-salary-paycheck-calculator' && <HourlySalaryTool />}
          {tool.slug === 'sales-tax-vat-gst-calculator' && <SalesTaxVatTool />}
          {tool.slug === 'markup-vs-margin-calculator' && <MarkupMarginTool />}

          {tool.slug === 'youtube-thumbnail-downloader-previewer' && <YoutubeThumbnailTool />}
          {tool.slug === 'meta-tag-og-twitter-previewer' && <MetaTagPreviewTool />}
          {tool.slug === 'robots-txt-xml-sitemap-generator' && <RobotsSitemapTool />}
          {tool.slug === 'json-ld-schema-markup-generator' && <JsonLdSchemaTool />}
          {tool.slug === 'utm-campaign-url-builder' && <UtmBuilderTool />}
          {tool.slug === 'regex-tester-cheat-sheet' && <RegexTesterTool />}
          {tool.slug === 'jwt-token-decoder-inspector' && <JwtDecoderTool />}
          {tool.slug === 'base64-url-html-encoder-decoder' && <Base64EncoderTool />}
          {tool.slug === 'sql-html-css-code-formatter' && <CodeFormatterTool />}
          {tool.slug === 'uuid-password-api-key-generator' && <SecureGenTool />}
          {tool.slug === 'wcag-color-contrast-checker' && <WcagContrastTool />}
          {tool.slug === 'unix-timestamp-timezone-converter' && <UnixTimezoneTool />}
          {tool.slug === 'css-gradient-glassmorphism-generator' && <CssGeneratorTool />}

          {tool.slug === 'merge-pdf-files' && <PdfMergeTool />}
          {tool.slug === 'split-pdf-pages' && <PdfSplitTool />}
          {tool.slug === 'compress-pdf-size' && <PdfCompressTool />}
          {tool.slug === 'image-to-pdf-converter' && <ImageToPdfTool />}
          {tool.slug === 'pdf-to-jpg-png-converter' && <PdfToImageTool />}
          {tool.slug === 'rotate-reorder-pdf-pages' && <PdfRotateReorderTool />}
          {tool.slug === 'add-watermark-page-numbers-pdf' && <PdfWatermarkTool />}
          {tool.slug === 'word-character-reading-time-counter' && <WordCounterTool />}
          {tool.slug === 'markdown-to-html-pdf-editor' && <MarkdownEditorTool />}
          {tool.slug === 'text-diff-compare-checker' && <TextDiffTool />}
          {tool.slug === 'case-converter-text-cleaner' && <CaseConverterTool />}
          {tool.slug === 'lorem-ipsum-dummy-data-generator' && <LoremDataGenTool />}
        </div>

        {/* In-content AdSense Display Slot */}
        <div className="my-10">
          <AdSlot variant="leaderboard" slotId={`in-content-${tool.slug}`} />
        </div>

        {/* Authoritative SEO Guide, How-To, FAQs, and Related Tools */}
        {guide && <ToolSeoSection guide={guide} relatedTools={relatedTools} />}
      </div>
    </div>
  );
}
