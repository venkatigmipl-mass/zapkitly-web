import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEcommerceProfit,
  calculate1099Taxes,
  calculatePodDpiMetrics,
  parseBankStatementText,
  transactionsToCsv,
  processJsonInput,
  analyzeTextStats,
  convertMarkdownToHtml,
  compareTextDiff,
  cleanAndConvertText,
  generateDummyData,
  calculateFbaProfit,
  calculatePaymentFees,
  calculateAmortization,
  parsePageRanges,
} from './toolCalculations';
import { filterToolsFuzzy } from './fuzzySearch';

test('Etsy profit calculation computes 6.5% transaction, 3%+$0.25 payment, offsite ads, and net margin', () => {
  const res = calculateEcommerceProfit({
    platform: 'etsy',
    itemPrice: 40,
    shippingCharged: 5,
    productCost: 12,
    shippingCost: 4.5,
    adSpend: 3,
    etsyOffsiteAds: 'standard_15',
    etsyIncludeListingFee: true,
    shopifyPlan: 'basic',
    shopifyThirdPartyGateway: false,
  });

  // Gross = 45
  assert.equal(res.grossRevenue, 45);
  // Etsy transaction = 45 * 0.065 = 2.93 (2.925 rounded)
  assert.equal(res.platformFees, 2.93);
  // Etsy payment = 45 * 0.03 + 0.25 = 1.60
  assert.equal(res.paymentProcessingFees, 1.6);
  // Offsite ads 15% = 6.75
  assert.equal(res.offsiteAdsOrGatewayFees, 6.75);
  assert.equal(res.listingFees, 0.2);
  assert.equal(res.totalFees, 11.48);
  assert.equal(res.netProfit, 14.02);
});

test('Shopify profit calculation respects plan fee tiers', () => {
  const res = calculateEcommerceProfit({
    platform: 'shopify',
    itemPrice: 100,
    shippingCharged: 0,
    productCost: 30,
    shippingCost: 6,
    adSpend: 15,
    etsyOffsiteAds: 'none',
    etsyIncludeListingFee: false,
    shopifyPlan: 'basic',
    shopifyThirdPartyGateway: true,
  });
  assert.equal(res.paymentProcessingFees, 3.2);
  assert.equal(res.offsiteAdsOrGatewayFees, 2);
  assert.equal(res.netProfit, 43.8);
});

test('US 1099 tax calculator computes 15.3% SE tax base, QBI deduction, quarterly payments, and hourly target', () => {
  const res = calculate1099Taxes({
    grossAnnualIncome: 110000,
    businessExpenses: 10000,
    filingStatus: 'single',
    stateTaxRatePct: 5,
    billableHoursPerWeek: 30,
    weeksWorkedPerYear: 48,
    targetTakeHomeAnnual: 90000,
  });

  assert.equal(res.netBusinessProfit, 100000);
  assert.equal(res.taxableSeBase, 92350);
  assert.equal(res.selfEmploymentTax, 14129.55);
  assert.ok(res.qbiDeductionEstimate > 0);
  assert.equal(res.estimatedQuarterlyPayment, Math.round((res.totalAnnualTax / 4) * 100) / 100);
  assert.ok(res.requiredGrossForTarget > 110000);
  assert.ok(res.requiredBillableHourlyRate > 75);
});

test('POD 300 DPI checker computes exact print inches and pass/fail statuses', () => {
  const res = calculatePodDpiMetrics(4500, 5400);
  assert.equal(res.maxPrint300.widthIn, 15);
  assert.equal(res.maxPrint300.heightIn, 18);
  assert.equal(res.maxPrint150.widthIn, 30);
  assert.equal(res.aspectRatioText, '5:6');

  const tshirt = res.productChecks.find((p) => p.id === 'tshirt');
  const posterLarge = res.productChecks.find((p) => p.id === 'poster_24x36');
  assert.equal(tshirt?.status, 'pass_300');
  assert.equal(posterLarge?.status, 'pass_150');
});

test('Bank statement parser extracts Date, Description, Amount, Type and generates valid CSV', () => {
  const raw = `
Date Description Amount Balance
01/14/2026 AWS Cloud Services -$48.90 $4,120.10
01/15/2026 Stripe Payout ACH Credit $1,240.00 $5,360.10
2026-01-16 Figma Organization ($45.00)
  `;
  const rows = parseBankStatementText(raw);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].date, '01/14/2026');
  assert.equal(rows[0].type, 'debit');
  assert.equal(rows[0].amount, 48.9);
  assert.equal(rows[1].type, 'credit');
  assert.equal(rows[1].amount, 1240);
  assert.equal(rows[2].description, 'Figma Organization');
  assert.equal(rows[2].type, 'debit');

  const csv = transactionsToCsv(rows);
  assert.ok(csv.startsWith('Date,Description,Amount,Type,Signed Amount'));
  assert.ok(csv.includes('AWS Cloud Services,48.90,Debit,-48.90'));
});

test('JSON processor validates, formats, minifies, and reports line/column on syntax errors', () => {
  const valid = processJsonInput('{"zap":true,"items":[1,2]}', 2);
  assert.equal(valid.valid, true);
  assert.equal(valid.minified, '{"zap":true,"items":[1,2]}');
  assert.equal(valid.stats.keysCount, 2);

  const invalid = processJsonInput('{\n  "name": "ZapKitly",\n  "broken": \n}', 2);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errorLine !== null && invalid.errorLine >= 1);
  assert.ok(invalid.errorMessage !== null);
});

test('Fuzzy search ranks live tools and matches partial queries', () => {
  const sampleTools = [
    {
      id: '1',
      slug: 'us-1099-freelance-tax-calculator',
      name: 'US 1099 Self-Employment Tax & Hourly Rate Calculator',
      shortDesc: 'Estimate IRS 1099 taxes',
      category: 'Finance',
      keywords: ['irs', 'freelance', 'quarterly'],
      status: 'live' as const,
    },
    {
      id: '2',
      slug: 'json-formatter-validator',
      name: 'JSON Formatter & Validator',
      shortDesc: 'Format JSON',
      category: 'Developer',
      keywords: ['minify', 'tree'],
      status: 'live' as const,
    },
  ];
  const results = filterToolsFuzzy(sampleTools, '1099 tax');
  assert.equal(results.length, 1);
  assert.equal(results[0].slug, 'us-1099-freelance-tax-calculator');
});

test('analyzeTextStats handles empty input without NaN and counts non-empty text accurately', () => {
  const empty = analyzeTextStats({ text: '' });
  assert.equal(empty.words, 0);
  assert.equal(empty.fleschKincaidGrade, 0);
  assert.ok(Number.isFinite(empty.readingTimeMinutes));

  const sample = analyzeTextStats({ text: 'Hello world. ZapKitly runs locally!\n\nSecond paragraph here.' });
  assert.equal(sample.words, 8);
  assert.equal(sample.sentences, 3);
  assert.equal(sample.paragraphs, 2);
  assert.ok(Number.isFinite(sample.fleschKincaidGrade));
});

test('Markdown, TextDiff, CaseConverter, and DummyData utilities execute cleanly', () => {
  const html = convertMarkdownToHtml('# Heading\n**Bold** and `code`');
  assert.ok(html.includes('<h1'));
  assert.ok(html.includes('<strong>Bold</strong>'));

  const diff = compareTextDiff('line1\nline2', 'line1\nline2-edit');
  assert.equal(diff.length, 3);
  assert.equal(diff[0].type, 'same');
  assert.equal(diff[1].type, 'removed');
  assert.equal(diff[2].type, 'added');

  assert.equal(cleanAndConvertText('Hello World', 'snake'), 'hello_world');
  assert.equal(cleanAndConvertText('a\na\nb', 'removeduplicates'), 'a\nb');
  assert.equal(cleanAndConvertText('<p>Hi</p>', 'striptags'), 'Hi');

  const jsonDummy = JSON.parse(generateDummyData(3, 'json'));
  assert.equal(jsonDummy.length, 3);
  const zeroCsv = generateDummyData(0, 'csv');
  assert.ok(zeroCsv.includes('id,name,email'));
});

test('parsePageRanges parses single pages, ranges, reverse ranges, and bounds into 0-based indices', () => {
  assert.deepEqual(parsePageRanges('1-3, 5, 8-10', 10), [0, 1, 2, 4, 7, 8, 9]);
  assert.deepEqual(parsePageRanges('3-1, 99', 4), [0, 1, 2]);
  assert.deepEqual(parsePageRanges('', 5), []);
});

test('Financial calculators remain finite when passed NaN inputs', () => {
  const fba = calculateFbaProfit({
    itemPrice: Number.NaN,
    landedCost: Number.NaN,
    shippingToAmazon: 0,
    prepFee: 0,
    referralFeePct: 15,
    fbaFulfillmentFee: 3,
    monthlyStorageFee: 0,
    ppcAdSpend: 0,
  });
  assert.ok(Number.isFinite(fba.netProfit));
  assert.ok(Number.isFinite(fba.roiPct));

  const fee = calculatePaymentFees({
    targetAmount: Number.NaN,
    processor: 'stripe',
    isInternational: false,
    mode: 'reverse',
  });
  assert.ok(Number.isFinite(fee.grossAmount));

  const loan = calculateAmortization({
    principal: Number.NaN,
    annualInterestRatePct: Number.NaN,
    termYears: 0,
  });
  assert.ok(Number.isFinite(loan.monthlyPayment));
});
