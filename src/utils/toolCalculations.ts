export type EcommercePlatform = 'etsy' | 'shopify';
export type ShopifyPlan = 'basic' | 'shopify' | 'advanced';
export type EtsyOffsiteAdsMode = 'none' | 'standard_15' | 'high_volume_12';

export interface EcommerceProfitInput {
  platform: EcommercePlatform;
  itemPrice: number;
  shippingCharged: number;
  productCost: number; // COGS
  shippingCost: number; // Actual label cost
  adSpend: number;
  etsyOffsiteAds: EtsyOffsiteAdsMode;
  etsyIncludeListingFee: boolean;
  shopifyPlan: ShopifyPlan;
  shopifyThirdPartyGateway: boolean;
}

export interface EcommerceProfitResult {
  grossRevenue: number;
  platformFees: number;
  paymentProcessingFees: number;
  offsiteAdsOrGatewayFees: number;
  listingFees: number;
  totalFees: number;
  totalCogsAndShipping: number;
  adSpend: number;
  netProfit: number;
  profitMarginPct: number;
  roiPct: number;
  breakEvenRoas: number | null;
  breakdownSegments: Array<{
    label: string;
    amount: number;
    pctOfRevenue: number;
    tone: 'emerald' | 'indigo' | 'amber' | 'rose' | 'slate';
  }>;
}

const SHOPIFY_RATES: Record<ShopifyPlan, { pct: number; fixed: number; thirdPartyPct: number }> = {
  basic: { pct: 0.029, fixed: 0.3, thirdPartyPct: 0.02 },
  shopify: { pct: 0.027, fixed: 0.3, thirdPartyPct: 0.01 },
  advanced: { pct: 0.025, fixed: 0.3, thirdPartyPct: 0.006 },
};

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clampNonNegative(n: number): number {
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

export function calculateEcommerceProfit(raw: EcommerceProfitInput): EcommerceProfitResult {
  const itemPrice = clampNonNegative(raw.itemPrice);
  const shippingCharged = clampNonNegative(raw.shippingCharged);
  const productCost = clampNonNegative(raw.productCost);
  const shippingCost = clampNonNegative(raw.shippingCost);
  const adSpend = clampNonNegative(raw.adSpend);

  const grossRevenue = round2(itemPrice + shippingCharged);

  let platformFees = 0;
  let paymentProcessingFees = 0;
  let offsiteAdsOrGatewayFees = 0;
  let listingFees = 0;

  if (grossRevenue > 0) {
    if (raw.platform === 'etsy') {
      // Etsy 6.5% transaction fee applies to item price + shipping charged
      platformFees = round2(grossRevenue * 0.065);
      // Etsy Payments (US): 3.0% + $0.25
      paymentProcessingFees = round2(grossRevenue * 0.03 + 0.25);
      // Optional Etsy Offsite Ads (15% < $10k/yr or 12% >= $10k/yr)
      if (raw.etsyOffsiteAds === 'standard_15') {
        offsiteAdsOrGatewayFees = round2(grossRevenue * 0.15);
      } else if (raw.etsyOffsiteAds === 'high_volume_12') {
        offsiteAdsOrGatewayFees = round2(grossRevenue * 0.12);
      }
      // Standard $0.20 Etsy listing renewal fee
      if (raw.etsyIncludeListingFee) {
        listingFees = 0.2;
      }
    } else {
      const plan = SHOPIFY_RATES[raw.shopifyPlan];
      paymentProcessingFees = round2(grossRevenue * plan.pct + plan.fixed);
      if (raw.shopifyThirdPartyGateway) {
        offsiteAdsOrGatewayFees = round2(grossRevenue * plan.thirdPartyPct);
      }
    }
  }

  const totalFees = round2(platformFees + paymentProcessingFees + offsiteAdsOrGatewayFees + listingFees);
  const totalCogsAndShipping = round2(productCost + shippingCost);
  const netProfit = round2(grossRevenue - totalFees - totalCogsAndShipping - adSpend);
  const profitMarginPct = grossRevenue > 0 ? round2((netProfit / grossRevenue) * 100) : 0;

  const totalOutlay = round2(totalCogsAndShipping + adSpend + totalFees);
  const roiPct = totalOutlay > 0 ? round2((netProfit / totalOutlay) * 100) : 0;

  const preAdMargin = grossRevenue - totalFees - totalCogsAndShipping;
  const breakEvenRoas = preAdMargin > 0 ? round2(grossRevenue / preAdMargin) : null;

  const denom = grossRevenue > 0 ? grossRevenue : 1;
  const breakdownSegments: EcommerceProfitResult['breakdownSegments'] = [
    {
      label: 'Net Profit',
      amount: Math.max(0, netProfit),
      pctOfRevenue: Math.max(0, round2((Math.max(0, netProfit) / denom) * 100)),
      tone: 'emerald',
    },
    {
      label: 'COGS & Shipping',
      amount: totalCogsAndShipping,
      pctOfRevenue: round2((totalCogsAndShipping / denom) * 100),
      tone: 'slate',
    },
    {
      label: 'Platform & Processing Fees',
      amount: totalFees,
      pctOfRevenue: round2((totalFees / denom) * 100),
      tone: 'indigo',
    },
    {
      label: 'Ad Spend',
      amount: adSpend,
      pctOfRevenue: round2((adSpend / denom) * 100),
      tone: 'amber',
    },
  ];

  if (netProfit < 0) {
    breakdownSegments[0] = {
      label: 'Net Loss',
      amount: Math.abs(netProfit),
      pctOfRevenue: round2((Math.abs(netProfit) / denom) * 100),
      tone: 'rose',
    };
  }

  return {
    grossRevenue,
    platformFees,
    paymentProcessingFees,
    offsiteAdsOrGatewayFees,
    listingFees,
    totalFees,
    totalCogsAndShipping,
    adSpend,
    netProfit,
    profitMarginPct,
    roiPct,
    breakEvenRoas,
    breakdownSegments,
  };
}

/* ============================================================================
 * 2. US 1099 Self-Employment Tax & Hourly Rate Calculator
 * ========================================================================== */

export type FilingStatus = 'single' | 'married_joint';

export interface Tax1099Input {
  grossAnnualIncome: number;
  businessExpenses: number;
  filingStatus: FilingStatus;
  stateTaxRatePct: number;
  billableHoursPerWeek: number;
  weeksWorkedPerYear: number;
  targetTakeHomeAnnual: number;
}

export interface Tax1099Result {
  netBusinessProfit: number;
  taxableSeBase: number; // 92.35% of net profit
  socialSecurityTax: number; // 12.4% up to $176,100
  medicareTax: number; // 2.9% + 0.9% over threshold
  selfEmploymentTax: number; // total 15.3% structure
  deductibleHalfSeTax: number;
  standardDeduction: number;
  qbiDeductionEstimate: number; // 20% QBI deduction
  federalTaxableIncome: number;
  federalIncomeTax: number;
  stateIncomeTax: number;
  totalAnnualTax: number;
  effectiveTaxRatePct: number;
  estimatedQuarterlyPayment: number;
  netTakeHomeAnnual: number;
  currentEffectiveHourlyRate: number;
  requiredGrossForTarget: number;
  requiredBillableHourlyRate: number;
}

const SOCIAL_SECURITY_WAGE_CAP = 176100; // 2025/2026 baseline IRS cap

const FEDERAL_BRACKETS: Record<FilingStatus, Array<{ upTo: number; rate: number }>> = {
  single: [
    { upTo: 11925, rate: 0.1 },
    { upTo: 48475, rate: 0.12 },
    { upTo: 103350, rate: 0.22 },
    { upTo: 197300, rate: 0.24 },
    { upTo: 250525, rate: 0.32 },
    { upTo: 626350, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  married_joint: [
    { upTo: 23850, rate: 0.1 },
    { upTo: 96950, rate: 0.12 },
    { upTo: 206700, rate: 0.22 },
    { upTo: 394600, rate: 0.24 },
    { upTo: 501050, rate: 0.32 },
    { upTo: 751600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
};

function computeProgressiveTax(taxableIncome: number, status: FilingStatus): number {
  if (taxableIncome <= 0) return 0;
  let remaining = taxableIncome;
  let prevCap = 0;
  let tax = 0;
  for (const bracket of FEDERAL_BRACKETS[status]) {
    const slice = Math.min(remaining, bracket.upTo - prevCap);
    if (slice > 0) {
      tax += slice * bracket.rate;
      remaining -= slice;
    }
    prevCap = bracket.upTo;
    if (remaining <= 0) break;
  }
  return round2(tax);
}

function computeTaxesForNetProfit(
  netBusinessProfit: number,
  filingStatus: FilingStatus,
  stateTaxRatePct: number
) {
  if (netBusinessProfit <= 0) {
    return {
      taxableSeBase: 0,
      socialSecurityTax: 0,
      medicareTax: 0,
      selfEmploymentTax: 0,
      deductibleHalfSeTax: 0,
      standardDeduction: filingStatus === 'married_joint' ? 30000 : 15000,
      qbiDeductionEstimate: 0,
      federalTaxableIncome: 0,
      federalIncomeTax: 0,
      stateIncomeTax: 0,
      totalAnnualTax: 0,
      netTakeHomeAnnual: netBusinessProfit,
    };
  }

  // Schedule SE: 92.35% of net profit
  const taxableSeBase = round2(netBusinessProfit * 0.9235);
  const socialSecurityTax =
    taxableSeBase >= 400 ? round2(Math.min(taxableSeBase, SOCIAL_SECURITY_WAGE_CAP) * 0.124) : 0;

  const additionalMedicareThreshold = filingStatus === 'married_joint' ? 250000 : 200000;
  const baseMedicare = taxableSeBase >= 400 ? taxableSeBase * 0.029 : 0;
  const extraMedicare =
    taxableSeBase > additionalMedicareThreshold
      ? (taxableSeBase - additionalMedicareThreshold) * 0.009
      : 0;
  const medicareTax = round2(baseMedicare + extraMedicare);

  const selfEmploymentTax = round2(socialSecurityTax + medicareTax);
  const deductibleHalfSeTax = round2(selfEmploymentTax * 0.5);
  const standardDeduction = filingStatus === 'married_joint' ? 30000 : 15000;

  const agiMinusStandard = Math.max(0, netBusinessProfit - deductibleHalfSeTax - standardDeduction);
  // QBI deduction: up to 20% of qualified business income, capped at 20% of taxable income before QBI
  const rawQbi = round2((netBusinessProfit - deductibleHalfSeTax) * 0.2);
  const qbiCap = round2(agiMinusStandard * 0.2);
  const qbiDeductionEstimate = Math.max(0, Math.min(rawQbi, qbiCap));

  const federalTaxableIncome = round2(Math.max(0, agiMinusStandard - qbiDeductionEstimate));
  const federalIncomeTax = computeProgressiveTax(federalTaxableIncome, filingStatus);
  const stateIncomeTax = round2(
    Math.max(0, netBusinessProfit - deductibleHalfSeTax) * (clampNonNegative(stateTaxRatePct) / 100)
  );
  const totalAnnualTax = round2(selfEmploymentTax + federalIncomeTax + stateIncomeTax);
  const netTakeHomeAnnual = round2(netBusinessProfit - totalAnnualTax);

  return {
    taxableSeBase,
    socialSecurityTax,
    medicareTax,
    selfEmploymentTax,
    deductibleHalfSeTax,
    standardDeduction,
    qbiDeductionEstimate,
    federalTaxableIncome,
    federalIncomeTax,
    stateIncomeTax,
    totalAnnualTax,
    netTakeHomeAnnual,
  };
}

export function calculate1099Taxes(raw: Tax1099Input): Tax1099Result {
  const grossAnnualIncome = clampNonNegative(raw.grossAnnualIncome);
  const businessExpenses = clampNonNegative(raw.businessExpenses);
  const stateTaxRatePct = Math.min(15, clampNonNegative(raw.stateTaxRatePct));
  const billableHoursPerWeek = Math.max(1, clampNonNegative(raw.billableHoursPerWeek));
  const weeksWorkedPerYear = Math.min(52, Math.max(1, clampNonNegative(raw.weeksWorkedPerYear)));
  const targetTakeHomeAnnual = clampNonNegative(raw.targetTakeHomeAnnual);

  const netBusinessProfit = round2(Math.max(0, grossAnnualIncome - businessExpenses));
  const taxBreakdown = computeTaxesForNetProfit(netBusinessProfit, raw.filingStatus, stateTaxRatePct);

  const effectiveTaxRatePct =
    netBusinessProfit > 0 ? round2((taxBreakdown.totalAnnualTax / netBusinessProfit) * 100) : 0;
  const estimatedQuarterlyPayment = round2(taxBreakdown.totalAnnualTax / 4);

  const totalAnnualBillableHours = billableHoursPerWeek * weeksWorkedPerYear;
  const currentEffectiveHourlyRate =
    totalAnnualBillableHours > 0
      ? round2(taxBreakdown.netTakeHomeAnnual / totalAnnualBillableHours)
      : 0;

  // Binary search for gross annual revenue needed to hit targetTakeHomeAnnual + businessExpenses
  let low = targetTakeHomeAnnual;
  let high = Math.max(targetTakeHomeAnnual * 2.5 + businessExpenses + 50000, 100000);
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    const simNetProfit = Math.max(0, mid - businessExpenses);
    const sim = computeTaxesForNetProfit(simNetProfit, raw.filingStatus, stateTaxRatePct);
    if (sim.netTakeHomeAnnual < targetTakeHomeAnnual) {
      low = mid;
    } else {
      high = mid;
    }
  }
  const requiredGrossForTarget = round2((low + high) / 2);
  const requiredBillableHourlyRate =
    totalAnnualBillableHours > 0
      ? round2(requiredGrossForTarget / totalAnnualBillableHours)
      : 0;

  return {
    netBusinessProfit,
    ...taxBreakdown,
    effectiveTaxRatePct,
    estimatedQuarterlyPayment,
    currentEffectiveHourlyRate,
    requiredGrossForTarget,
    requiredBillableHourlyRate,
  };
}

/* ============================================================================
 * 3. Print-on-Demand (POD) 300 DPI Image Resolution & Print Size Checker
 * ========================================================================== */

export interface PodProductCheck {
  id: string;
  name: string;
  targetWidthIn: number;
  targetHeightIn: number;
  requiredPx300: string;
  requiredPx150: string;
  status: 'pass_300' | 'pass_150' | 'fail';
  statusLabel: string;
  effectiveDpiAtTarget: number;
}

export interface CropGuideOption {
  label: string;
  ratioLabel: string;
  cropWidthPx: number;
  cropHeightPx: number;
  maxInchesAt300Dpi: string;
}

export interface PodDpiResult {
  widthPx: number;
  heightPx: number;
  megapixels: number;
  aspectRatioText: string;
  maxPrint300: { widthIn: number; heightIn: number };
  maxPrint150: { widthIn: number; heightIn: number };
  productChecks: PodProductCheck[];
  cropGuides: CropGuideOption[];
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

const POD_TEMPLATES = [
  { id: 'tshirt', name: 'Standard T-Shirt Front (15 × 18 in)', widthIn: 15, heightIn: 18 },
  { id: 'hoodie', name: 'Hoodie / Large Tee (14 × 16 in)', widthIn: 14, heightIn: 16 },
  { id: 'mug_11oz', name: '11oz Ceramic Mug Wrap (8.5 × 3.5 in)', widthIn: 8.5, heightIn: 3.5 },
  { id: 'tote', name: 'Canvas Tote Bag (12 × 12 in)', widthIn: 12, heightIn: 12 },
  { id: 'poster_18x24', name: 'Wall Poster Medium (18 × 24 in)', widthIn: 18, heightIn: 24 },
  { id: 'poster_24x36', name: 'Wall Poster Large (24 × 36 in)', widthIn: 24, heightIn: 36 },
];

function computeMaxCrop(w: number, h: number, ratioW: number, ratioH: number) {
  const targetRatio = ratioW / ratioH;
  const currentRatio = w / h;
  if (currentRatio > targetRatio) {
    const cropH = h;
    const cropW = Math.floor(h * targetRatio);
    return { cropW, cropH };
  }
  const cropW = w;
  const cropH = Math.floor(w / targetRatio);
  return { cropW, cropH };
}

export function calculatePodDpiMetrics(widthRaw: number, heightRaw: number): PodDpiResult {
  const widthPx = Math.max(1, Math.round(clampNonNegative(widthRaw)));
  const heightPx = Math.max(1, Math.round(clampNonNegative(heightRaw)));
  const megapixels = round2((widthPx * heightPx) / 1_000_000);

  const divisor = gcd(widthPx, heightPx);
  const ratioW = Math.round(widthPx / divisor);
  const ratioH = Math.round(heightPx / divisor);
  const aspectRatioText =
    ratioW <= 32 && ratioH <= 32
      ? `${ratioW}:${ratioH}`
      : `${(widthPx / heightPx).toFixed(2)}:1`;

  const maxPrint300 = {
    widthIn: round2(widthPx / 300),
    heightIn: round2(heightPx / 300),
  };
  const maxPrint150 = {
    widthIn: round2(widthPx / 150),
    heightIn: round2(heightPx / 150),
  };

  const productChecks: PodProductCheck[] = POD_TEMPLATES.map((tpl) => {
    const dpiW = widthPx / tpl.widthIn;
    const dpiH = heightPx / tpl.heightIn;
    // Also test rotated fit for rectangular wall art / mugs
    const dpiWRot = heightPx / tpl.widthIn;
    const dpiHRot = widthPx / tpl.heightIn;
    const normalDpi = Math.min(dpiW, dpiH);
    const rotatedDpi = Math.min(dpiWRot, dpiHRot);
    const effectiveDpiAtTarget = Math.floor(Math.max(normalDpi, rotatedDpi));

    let status: PodProductCheck['status'] = 'fail';
    let statusLabel = 'Too Small (<150 DPI)';
    if (effectiveDpiAtTarget >= 300) {
      status = 'pass_300';
      statusLabel = 'Crisp 300+ DPI';
    } else if (effectiveDpiAtTarget >= 150) {
      status = 'pass_150';
      statusLabel = 'Acceptable (150–299 DPI)';
    }

    return {
      id: tpl.id,
      name: tpl.name,
      targetWidthIn: tpl.widthIn,
      targetHeightIn: tpl.heightIn,
      requiredPx300: `${Math.round(tpl.widthIn * 300)} × ${Math.round(tpl.heightIn * 300)} px`,
      requiredPx150: `${Math.round(tpl.widthIn * 150)} × ${Math.round(tpl.heightIn * 150)} px`,
      status,
      statusLabel,
      effectiveDpiAtTarget,
    };
  });

  const cropSpecs = [
    { label: 'T-Shirt (15×18")', ratioLabel: '5:6', rw: 5, rh: 6 },
    { label: 'Poster (18×24")', ratioLabel: '3:4', rw: 3, rh: 4 },
    { label: 'Poster (24×36")', ratioLabel: '2:3', rw: 2, rh: 3 },
    { label: 'Square Tote', ratioLabel: '1:1', rw: 1, rh: 1 },
    { label: '11oz Mug Wrap', ratioLabel: '17:7', rw: 17, rh: 7 },
  ];

  const cropGuides: CropGuideOption[] = cropSpecs.map((spec) => {
    const { cropW, cropH } = computeMaxCrop(widthPx, heightPx, spec.rw, spec.rh);
    return {
      label: spec.label,
      ratioLabel: spec.ratioLabel,
      cropWidthPx: cropW,
      cropHeightPx: cropH,
      maxInchesAt300Dpi: `${(cropW / 300).toFixed(1)}" × ${(cropH / 300).toFixed(1)}"`,
    };
  });

  return {
    widthPx,
    heightPx,
    megapixels,
    aspectRatioText,
    maxPrint300,
    maxPrint150,
    productChecks,
    cropGuides,
  };
}

/* ============================================================================
 * 4. Bank Statement & Receipt Text to Clean CSV Converter
 * ========================================================================== */

export interface BankTransaction {
  id: string;
  date: string;
  description: string;
  amount: number; // Always positive magnitude
  type: 'debit' | 'credit';
}

const DATE_START_REGEX =
  /^(\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:,?\s+\d{2,4})?)\b/i;

const AMOUNT_TOKEN_REGEX =
  /([+-]?\s*\(?\$?\s*\d{1,3}(?:,\d{3})*(?:\.\d{2})|\(?\$?\s*\d+\.\d{2}\)?(?:\s*(?:CR|DR))?)/gi;

export function parseBankStatementText(rawText: string): BankTransaction[] {
  if (!rawText || !rawText.trim()) return [];
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const transactions: BankTransaction[] = [];
  let rowIndex = 0;

  for (const line of lines) {
    // Skip common statement header lines
    if (/^(date|posted|trans(action)?\s+date|description|amount|balance)\b/i.test(line)) {
      continue;
    }

    const dateMatch = line.match(DATE_START_REGEX);
    if (!dateMatch) continue;

    const rawDate = dateMatch[1].trim();
    const rest = line.slice(dateMatch[0].length).trim();

    const amountMatches = [...rest.matchAll(AMOUNT_TOKEN_REGEX)];
    if (amountMatches.length === 0) continue;

    // If there are two amounts at the end (e.g., Transaction Amount + Running Balance), take the first amount match as transaction amount
    const chosenMatch = amountMatches[0];
    const rawAmountStr = chosenMatch[0];
    const matchStart = chosenMatch.index ?? rest.length;

    let description = rest.slice(0, matchStart).trim();
    // Clean up trailing separators or duplicate whitespace
    description = description.replace(/[\t|]+/g, ' ').replace(/\s{2,}/g, ' ').replace(/[-–—]+$/, '').trim();
    if (!description) {
      description = 'Uncategorized Transaction';
    }

    const upperAmt = rawAmountStr.toUpperCase();
    const isParenthetical = rawAmountStr.includes('(') && rawAmountStr.includes(')');
    const hasMinus = rawAmountStr.includes('-');
    const hasPlus = rawAmountStr.includes('+');
    const hasCr = /\bCR\b/.test(upperAmt);
    const hasDr = /\bDR\b/.test(upperAmt);

    const numericValue = parseFloat(rawAmountStr.replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(numericValue)) continue;

    let type: 'debit' | 'credit' = 'debit';
    if (hasCr || hasPlus) {
      type = 'credit';
    } else if (hasDr || isParenthetical || hasMinus) {
      type = 'debit';
    } else if (/\b(deposit|payroll|refund|credit|transfer in|stripe payout|ach credit|direct dep)\b/i.test(description)) {
      type = 'credit';
    }

    rowIndex += 1;
    transactions.push({
      id: `tx-${rowIndex}`,
      date: rawDate,
      description,
      amount: round2(numericValue),
      type,
    });
  }

  return transactions;
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function transactionsToCsv(transactions: BankTransaction[]): string {
  const header = ['Date', 'Description', 'Amount', 'Type', 'Signed Amount'];
  const rows = transactions.map((tx) => {
    const signed = tx.type === 'debit' ? -Math.abs(tx.amount) : Math.abs(tx.amount);
    return [
      escapeCsvCell(tx.date),
      escapeCsvCell(tx.description),
      tx.amount.toFixed(2),
      tx.type === 'credit' ? 'Credit' : 'Debit',
      signed.toFixed(2),
    ].join(',');
  });
  return [header.join(','), ...rows].join('\n');
}

/* ============================================================================
 * 5. JSON Formatter, Validator, Tree Viewer & Minifier
 * ========================================================================== */

export interface JsonProcessResult {
  valid: boolean;
  formatted: string;
  minified: string;
  parsed: unknown;
  errorMessage: string | null;
  errorLine: number | null;
  errorColumn: number | null;
  stats: {
    bytes: number;
    keysCount: number;
    maxDepth: number;
  };
}

function getLineColFromOffset(input: string, offset: number): { line: number; column: number } {
  const safeOffset = Math.max(0, Math.min(offset, input.length));
  const slice = input.slice(0, safeOffset);
  const lines = slice.split('\n');
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  };
}

function countJsonStats(value: unknown, depth = 1): { keysCount: number; maxDepth: number } {
  if (value === null || typeof value !== 'object') {
    return { keysCount: 0, maxDepth: depth };
  }
  if (Array.isArray(value)) {
    let keysCount = 0;
    let maxDepth = depth;
    for (const item of value) {
      const sub = countJsonStats(item, depth + 1);
      keysCount += sub.keysCount;
      maxDepth = Math.max(maxDepth, sub.maxDepth);
    }
    return { keysCount, maxDepth };
  }
  const entries = Object.entries(value as Record<string, unknown>);
  let keysCount = entries.length;
  let maxDepth = depth;
  for (const [, val] of entries) {
    const sub = countJsonStats(val, depth + 1);
    keysCount += sub.keysCount;
    maxDepth = Math.max(maxDepth, sub.maxDepth);
  }
  return { keysCount, maxDepth };
}

export function processJsonInput(raw: string, indentSpaces: 2 | 4 = 2): JsonProcessResult {
  const bytes = new TextEncoder().encode(raw).length;
  if (!raw.trim()) {
    return {
      valid: false,
      formatted: '',
      minified: '',
      parsed: null,
      errorMessage: 'Input is empty. Paste JSON or load sample data.',
      errorLine: 1,
      errorColumn: 1,
      stats: { bytes, keysCount: 0, maxDepth: 0 },
    };
  }

  try {
    const parsed = JSON.parse(raw);
    const formatted = JSON.stringify(parsed, null, indentSpaces);
    const minified = JSON.stringify(parsed);
    const { keysCount, maxDepth } = countJsonStats(parsed);

    return {
      valid: true,
      formatted,
      minified,
      parsed,
      errorMessage: null,
      errorLine: null,
      errorColumn: null,
      stats: { bytes, keysCount, maxDepth },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON syntax';
    let errorLine: number | null = null;
    let errorColumn: number | null = null;

    // V8 / Node / Chrome format: "... at position 42 (line 3 column 5)" or "at line 3 column 5"
    const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
    if (lineColMatch) {
      errorLine = parseInt(lineColMatch[1], 10);
      errorColumn = parseInt(lineColMatch[2], 10);
    } else {
      const posMatch = message.match(/position\s+(\d+)/i);
      if (posMatch) {
        const lc = getLineColFromOffset(raw, parseInt(posMatch[1], 10));
        errorLine = lc.line;
        errorColumn = lc.column;
      } else {
        errorLine = 1;
        errorColumn = 1;
      }
    }

    return {
      valid: false,
      formatted: '',
      minified: '',
      parsed: null,
      errorMessage: message,
      errorLine,
      errorColumn,
      stats: { bytes, keysCount: 0, maxDepth: 0 },
    };
  }
}

/* ============================================================================
 * 6. Amazon FBA Profit & Fee Calculator
 * ========================================================================== */

export interface FbaInput {
  itemPrice: number;
  landedCost: number;
  shippingToAmazon: number;
  prepFee: number;
  referralFeePct: number; // e.g. 15%
  fbaFulfillmentFee: number;
  monthlyStorageFee: number;
  ppcAdSpend: number;
}

export interface FbaResult {
  grossRevenue: number;
  referralFeeAmt: number;
  totalFees: number;
  totalCogsAndFulfillment: number;
  netProfit: number;
  marginPct: number;
  roiPct: number;
  breakEvenRoas: number | null;
}

export function calculateFbaProfit(raw: FbaInput): FbaResult {
  const itemPrice = clampNonNegative(raw.itemPrice);
  const landedCost = clampNonNegative(raw.landedCost);
  const shippingToAmazon = clampNonNegative(raw.shippingToAmazon);
  const prepFee = clampNonNegative(raw.prepFee);
  const referralFeePct = Math.min(50, clampNonNegative(raw.referralFeePct)) / 100;
  const fbaFulfillmentFee = clampNonNegative(raw.fbaFulfillmentFee);
  const monthlyStorageFee = clampNonNegative(raw.monthlyStorageFee);
  const ppcAdSpend = clampNonNegative(raw.ppcAdSpend);

  const referralFeeAmt = round2(itemPrice * referralFeePct);
  const totalFees = round2(referralFeeAmt + fbaFulfillmentFee + monthlyStorageFee);
  const totalCogsAndFulfillment = round2(landedCost + shippingToAmazon + prepFee);
  const netProfit = round2(itemPrice - totalFees - totalCogsAndFulfillment - ppcAdSpend);
  const marginPct = itemPrice > 0 ? round2((netProfit / itemPrice) * 100) : 0;
  const totalOutlay = round2(totalCogsAndFulfillment + ppcAdSpend + totalFees);
  const roiPct = totalOutlay > 0 ? round2((netProfit / totalOutlay) * 100) : 0;

  const preAdMargin = itemPrice - totalFees - totalCogsAndFulfillment;
  const breakEvenRoas = preAdMargin > 0 ? round2(itemPrice / preAdMargin) : null;

  return {
    grossRevenue: itemPrice,
    referralFeeAmt,
    totalFees,
    totalCogsAndFulfillment,
    netProfit,
    marginPct,
    roiPct,
    breakEvenRoas,
  };
}

/* ============================================================================
 * 7. Dimensional (DIM) Weight & Shipping Box Optimizer
 * ========================================================================== */

export interface DimWeightInput {
  lengthIn: number;
  widthIn: number;
  heightIn: number;
  actualWeightLbs: number;
  dimDivisor: number; // e.g. 139 for UPS/FedEx, 166 for USPS Priority
}

export interface DimWeightResult {
  cubicInches: number;
  dimensionalWeightLbs: number;
  billableWeightLbs: number;
  isDimWeighted: boolean;
}

export function calculateDimWeight(raw: DimWeightInput): DimWeightResult {
  const l = clampNonNegative(raw.lengthIn);
  const w = clampNonNegative(raw.widthIn);
  const h = clampNonNegative(raw.heightIn);
  const actual = clampNonNegative(raw.actualWeightLbs);
  const divisor = Math.max(1, clampNonNegative(raw.dimDivisor));

  const cubicInches = round2(l * w * h);
  const dimensionalWeightLbs = round2(cubicInches / divisor);
  const billableWeightLbs = Math.max(actual, dimensionalWeightLbs);

  return {
    cubicInches,
    dimensionalWeightLbs,
    billableWeightLbs,
    isDimWeighted: dimensionalWeightLbs > actual,
  };
}

/* ============================================================================
 * 8. Etsy Listing Title & 13-Tag SEO Analyzer
 * ========================================================================== */

export interface EtsySeoInput {
  title: string;
  tagsText: string; // Comma separated tags
}

export interface EtsySeoResult {
  titleLength: number;
  titleValid: boolean;
  tags: string[];
  tagCount: number;
  duplicateTags: string[];
  longTailScore: number; // 0-100
  recommendations: string[];
}

export function analyzeEtsySeo(raw: EtsySeoInput): EtsySeoResult {
  const title = (raw.title || '').trim();
  const titleLength = title.length;
  const titleValid = titleLength >= 40 && titleLength <= 140;

  const tags = raw.tagsText
    .split(/[,;\n]/)
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  const tagSet = new Set<string>();
  const duplicateTags: string[] = [];
  for (const tag of tags) {
    if (tagSet.has(tag)) {
      if (!duplicateTags.includes(tag)) duplicateTags.push(tag);
    } else {
      tagSet.add(tag);
    }
  }

  const uniqueTagsCount = tagSet.size;
  let longTailCount = 0;
  for (const tag of tagSet) {
    if (tag.split(/\s+/).length >= 2) {
      longTailCount++;
    }
  }

  let longTailScore = uniqueTagsCount > 0 ? Math.round((longTailCount / uniqueTagsCount) * 100) : 0;
  if (uniqueTagsCount < 13) {
    longTailScore = Math.round(longTailScore * (uniqueTagsCount / 13));
  }

  const recommendations: string[] = [];
  if (titleLength < 40) {
    recommendations.push('Listing title is too short. Aim for 70–140 characters with strong keyword phrases at the beginning.');
  } else if (titleLength > 140) {
    recommendations.push('Listing title exceeds 140 characters and will be truncated by Etsy search.');
  }
  if (uniqueTagsCount < 13) {
    recommendations.push(`You are using ${uniqueTagsCount} of 13 available Etsy tags. Fill all 13 tags to maximize search exposure.`);
  }
  if (duplicateTags.length > 0) {
    recommendations.push(`Remove duplicate tags: "${duplicateTags.join(', ')}". Etsy indexing rewards unique keyword combinations.`);
  }
  if (longTailScore < 60) {
    recommendations.push('Include more multi-word long-tail phrases (e.g. "personalized leather wallet") instead of single broad words.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Excellent Etsy SEO structure! Title length and all 13 tags are optimized for Etsy search algorithm.');
  }

  return {
    titleLength,
    titleValid,
    tags: Array.from(tagSet),
    tagCount: uniqueTagsCount,
    duplicateTags,
    longTailScore,
    recommendations,
  };
}

/* ============================================================================
 * 9. Discount & Bundle Pricing Margin Protector
 * ========================================================================== */

export interface DiscountBundleInput {
  basePrice: number;
  productCogs: number;
  shippingCost: number;
  discountType: 'percentage' | 'fixed_off' | 'bogo_half';
  discountValue: number; // e.g. 20 for 20% off
}

export interface DiscountBundleResult {
  discountedPrice: number;
  totalCost: number;
  netProfit: number;
  marginPct: number;
  isProfitable: boolean;
}

export function calculateDiscountMargin(raw: DiscountBundleInput): DiscountBundleResult {
  const basePrice = clampNonNegative(raw.basePrice);
  const cogs = clampNonNegative(raw.productCogs);
  const shipping = clampNonNegative(raw.shippingCost);
  const discountVal = clampNonNegative(raw.discountValue);

  let discountedPrice = basePrice;
  if (raw.discountType === 'percentage') {
    const pct = Math.min(100, discountVal) / 100;
    discountedPrice = round2(basePrice * (1 - pct));
  } else if (raw.discountType === 'fixed_off') {
    discountedPrice = round2(Math.max(0, basePrice - discountVal));
  } else if (raw.discountType === 'bogo_half') {
    // Buy one get one 50% off across 2 units
    const blended = (basePrice + basePrice * 0.5) / 2;
    discountedPrice = round2(blended);
  }

  const totalCost = round2(cogs + shipping);
  const netProfit = round2(discountedPrice - totalCost);
  const marginPct = discountedPrice > 0 ? round2((netProfit / discountedPrice) * 100) : 0;

  return {
    discountedPrice,
    totalCost,
    netProfit,
    marginPct,
    isProfitable: netProfit > 0,
  };
}

/* ============================================================================
 * 10. Stripe, PayPal & Square Fee Calculator (Forward & Reverse)
 * ========================================================================== */

export interface PaymentFeeInput {
  targetAmount: number;
  processor: 'stripe' | 'paypal' | 'square';
  isInternational: boolean;
  mode: 'forward' | 'reverse'; // forward: fee deducted from amount; reverse: gross up to receive target net
}

export interface PaymentFeeResult {
  grossAmount: number;
  processorFee: number;
  netAmount: number;
  effectiveFeePct: number;
}

export function calculatePaymentFees(raw: PaymentFeeInput): PaymentFeeResult {
  const amt = clampNonNegative(raw.targetAmount);
  let pct = 0.029;
  let fixed = 0.30;

  if (raw.processor === 'stripe') {
    pct = raw.isInternational ? 0.039 : 0.029;
    fixed = 0.30;
  } else if (raw.processor === 'paypal') {
    pct = raw.isInternational ? 0.044 : 0.034;
    fixed = 0.49;
  } else if (raw.processor === 'square') {
    pct = raw.isInternational ? 0.033 : 0.026;
    fixed = 0.10;
  }

  if (raw.mode === 'forward') {
    const processorFee = round2(amt * pct + fixed);
    const netAmount = round2(amt - processorFee);
    const effectiveFeePct = amt > 0 ? round2((processorFee / amt) * 100) : 0;
    return { grossAmount: amt, processorFee, netAmount, effectiveFeePct };
  } else {
    // Reverse: we want netAmount to equal amt
    // net = gross - (gross * pct + fixed) => net + fixed = gross * (1 - pct) => gross = (net + fixed) / (1 - pct)
    const grossAmount = round2((amt + fixed) / (1 - pct));
    const processorFee = round2(grossAmount * pct + fixed);
    const effectiveFeePct = grossAmount > 0 ? round2((processorFee / grossAmount) * 100) : 0;
    return { grossAmount, processorFee, netAmount: amt, effectiveFeePct };
  }
}

/* ============================================================================
 * 11. ROAS, CPA & Break-Even Margin Calculator
 * ========================================================================== */

export interface RoasInput {
  adSpend: number;
  cpc: number;
  conversionRatePct: number;
  aov: number;
  productCogs: number;
}

export interface RoasResult {
  clicks: number;
  orders: number;
  grossRevenue: number;
  cpa: number;
  netProfit: number;
  roas: number;
  breakEvenRoas: number;
}

export function calculateRoasMetrics(raw: RoasInput): RoasResult {
  const adSpend = clampNonNegative(raw.adSpend);
  const cpc = Math.max(0.01, clampNonNegative(raw.cpc));
  const convRate = Math.min(100, clampNonNegative(raw.conversionRatePct)) / 100;
  const aov = clampNonNegative(raw.aov);
  const cogs = clampNonNegative(raw.productCogs);

  const clicks = cpc > 0 ? Math.round(adSpend / cpc) : 0;
  const orders = Math.round(clicks * convRate);
  const grossRevenue = round2(orders * aov);
  const cpa = orders > 0 ? round2(adSpend / orders) : 0;
  const totalCogs = orders * cogs;
  const netProfit = round2(grossRevenue - adSpend - totalCogs);
  const roas = adSpend > 0 ? round2(grossRevenue / adSpend) : 0;

  const contributionMargin = aov - cogs;
  const breakEvenRoas = contributionMargin > 0 ? round2(aov / contributionMargin) : 0;

  return { clicks, orders, grossRevenue, cpa, netProfit, roas, breakEvenRoas };
}

/* ============================================================================
 * 12. SaaS MRR, ARR & LTV Calculator
 * ========================================================================== */

export interface SaasInput {
  currentMrr: number;
  arpu: number;
  monthlyChurnPct: number;
  monthlyGrowthPct: number;
  grossMarginPct: number;
}

export interface SaasMonthProjection {
  month: number;
  mrr: number;
  arr: number;
  activeCustomers: number;
}

export interface SaasResult {
  startingArr: number;
  endingArr: number;
  ltv: number;
  projectedMonths: SaasMonthProjection[];
}

export function calculateSaasMetrics(raw: SaasInput): SaasResult {
  const mrr = clampNonNegative(raw.currentMrr);
  const arpu = Math.max(1, clampNonNegative(raw.arpu));
  const churn = Math.min(100, clampNonNegative(raw.monthlyChurnPct)) / 100;
  const growth = Math.min(100, clampNonNegative(raw.monthlyGrowthPct)) / 100;
  const grossMargin = Math.min(100, clampNonNegative(raw.grossMarginPct)) / 100;

  const startingArr = round2(mrr * 12);
  const ltv = churn > 0 ? round2((arpu * grossMargin) / churn) : round2(arpu * 60);

  const projectedMonths: SaasMonthProjection[] = [];
  let current = mrr;

  for (let m = 1; m <= 12; m++) {
    const netGrowth = current * growth - current * churn;
    current = Math.max(0, round2(current + netGrowth));
    const activeCustomers = Math.round(current / arpu);
    projectedMonths.push({
      month: m,
      mrr: current,
      arr: round2(current * 12),
      activeCustomers,
    });
  }

  return {
    startingArr,
    endingArr: projectedMonths[11].arr,
    ltv,
    projectedMonths,
  };
}

/* ============================================================================
 * 13. Business Break-Even Point & Unit Economics Calculator
 * ========================================================================== */

export interface BreakEvenInput {
  fixedCostsAnnual: number;
  pricePerUnit: number;
  variableCostPerUnit: number;
}

export interface BreakEvenResult {
  contributionMarginPerUnit: number;
  contributionMarginRatio: number;
  breakEvenUnitsAnnual: number;
  breakEvenRevenueAnnual: number;
}

export function calculateBreakEven(raw: BreakEvenInput): BreakEvenResult {
  const fixed = clampNonNegative(raw.fixedCostsAnnual);
  const price = clampNonNegative(raw.pricePerUnit);
  const variable = clampNonNegative(raw.variableCostPerUnit);

  const contributionMarginPerUnit = round2(price - variable);
  const contributionMarginRatio = price > 0 ? round2(contributionMarginPerUnit / price) : 0;
  const breakEvenUnitsAnnual = contributionMarginPerUnit > 0 ? Math.ceil(fixed / contributionMarginPerUnit) : 0;
  const breakEvenRevenueAnnual = round2(breakEvenUnitsAnnual * price);

  return {
    contributionMarginPerUnit,
    contributionMarginRatio,
    breakEvenUnitsAnnual,
    breakEvenRevenueAnnual,
  };
}

/* ============================================================================
 * 14. Loan & Mortgage Amortization Calculator
 * ========================================================================== */

export interface LoanInput {
  principal: number;
  annualInterestRatePct: number;
  termYears: number;
}

export interface AmortizationResult {
  monthlyPayment: number;
  totalInterest: number;
  totalPaid: number;
  schedule: Array<{ month: number; payment: number; principal: number; interest: number; balance: number }>;
}

export function calculateAmortization(raw: LoanInput): AmortizationResult {
  const p = clampNonNegative(raw.principal);
  const r = clampNonNegative(raw.annualInterestRatePct) / 100 / 12;
  const n = Math.max(1, Math.min(600, Math.round(clampNonNegative(raw.termYears) * 12)));

  let monthlyPayment = 0;
  if (r > 0) {
    monthlyPayment = round2((p * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1));
  } else {
    monthlyPayment = round2(p / n);
  }

  let balance = p;
  let totalInterest = 0;
  const schedule: AmortizationResult['schedule'] = [];

  for (let m = 1; m <= n; m++) {
    const interest = round2(balance * r);
    const principalPaid = round2(monthlyPayment - interest);
    balance = round2(Math.max(0, balance - principalPaid));
    totalInterest += interest;

    if (m <= 36 || m % 12 === 0) {
      schedule.push({
        month: m,
        payment: monthlyPayment,
        principal: principalPaid,
        interest,
        balance,
      });
    }
  }

  return {
    monthlyPayment,
    totalInterest: round2(totalInterest),
    totalPaid: round2(p + totalInterest),
    schedule,
  };
}

/* ============================================================================
 * 15. Compound Interest & Investment Growth Calculator
 * ========================================================================== */

export interface InvestmentInput {
  initialPrincipal: number;
  monthlyContribution: number;
  annualReturnPct: number;
  years: number;
}

export interface InvestmentResult {
  finalBalance: number;
  totalContributions: number;
  totalInterestEarned: number;
  yearlyBreakdown: Array<{ year: number; balance: number; contributions: number; interest: number }>;
}

export function calculateInvestmentGrowth(raw: InvestmentInput): InvestmentResult {
  let balance = clampNonNegative(raw.initialPrincipal);
  const monthlyContrib = clampNonNegative(raw.monthlyContribution);
  const r = clampNonNegative(raw.annualReturnPct) / 100 / 12;
  const totalMonths = Math.max(1, Math.min(1200, Math.round(clampNonNegative(raw.years) * 12)));

  let totalContributions = balance;
  const yearlyBreakdown: InvestmentResult['yearlyBreakdown'] = [];

  for (let m = 1; m <= totalMonths; m++) {
    balance = (balance + monthlyContrib) * (1 + r);
    totalContributions += monthlyContrib;

    if (m % 12 === 0) {
      const year = m / 12;
      yearlyBreakdown.push({
        year,
        balance: round2(balance),
        contributions: round2(totalContributions),
        interest: round2(balance - totalContributions),
      });
    }
  }

  return {
    finalBalance: round2(balance),
    totalContributions: round2(totalContributions),
    totalInterestEarned: round2(balance - totalContributions),
    yearlyBreakdown,
  };
}

/* ============================================================================
 * 16. Hourly Wage to Salary & Paycheck Estimator
 * ========================================================================== */

export interface HourlyPaycheckInput {
  hourlyWage: number;
  hoursPerWeek: number;
  weeksPerYear: number;
  estimatedTaxRatePct: number;
}

export interface HourlyPaycheckResult {
  grossAnnual: number;
  grossMonthly: number;
  grossBiWeekly: number;
  grossWeekly: number;
  estimatedNetAnnual: number;
  estimatedNetBiWeekly: number;
}

export function calculateHourlyPaycheck(raw: HourlyPaycheckInput): HourlyPaycheckResult {
  const wage = clampNonNegative(raw.hourlyWage);
  const hours = clampNonNegative(raw.hoursPerWeek);
  const weeks = Math.max(1, Math.min(52, clampNonNegative(raw.weeksPerYear)));
  const taxRate = Math.min(60, clampNonNegative(raw.estimatedTaxRatePct)) / 100;

  const grossAnnual = round2(wage * hours * weeks);
  const grossMonthly = round2(grossAnnual / 12);
  const grossBiWeekly = round2(grossAnnual / 26);
  const grossWeekly = round2(grossAnnual / 52);

  const netAnnual = round2(grossAnnual * (1 - taxRate));
  const netBiWeekly = round2(grossBiWeekly * (1 - taxRate));

  return {
    grossAnnual,
    grossMonthly,
    grossBiWeekly,
    grossWeekly,
    estimatedNetAnnual: netAnnual,
    estimatedNetBiWeekly: netBiWeekly,
  };
}

/* ============================================================================
 * 17. Sales Tax, VAT & GST Calculator (Inclusive/Exclusive)
 * ========================================================================== */

export interface SalesTaxInput {
  amount: number;
  taxRatePct: number;
  mode: 'exclusive' | 'inclusive'; // exclusive: add tax; inclusive: extract tax
}

export interface SalesTaxResult {
  netAmount: number;
  taxAmount: number;
  grossAmount: number;
}

export function calculateSalesTax(raw: SalesTaxInput): SalesTaxResult {
  const amt = clampNonNegative(raw.amount);
  const rate = clampNonNegative(raw.taxRatePct) / 100;

  if (raw.mode === 'exclusive') {
    const taxAmount = round2(amt * rate);
    const grossAmount = round2(amt + taxAmount);
    return { netAmount: amt, taxAmount, grossAmount };
  } else {
    // Inclusive: gross is amt, net = gross / (1 + rate)
    const netAmount = round2(amt / (1 + rate));
    const taxAmount = round2(amt - netAmount);
    return { netAmount, taxAmount, grossAmount: amt };
  }
}

/* ============================================================================
 * 18. Wholesale Markup % vs Gross Profit Margin % Converter
 * ========================================================================== */

export interface MarkupMarginInput {
  cost: number;
  markupPct: number;
}

export interface MarkupMarginResult {
  sellingPrice: number;
  grossProfit: number;
  marginPct: number;
  markupPct: number;
  matrix: Array<{ markup: number; price: number; margin: number }>;
}

export function calculateMarkupMargin(raw: MarkupMarginInput): MarkupMarginResult {
  const cost = clampNonNegative(raw.cost);
  const markup = clampNonNegative(raw.markupPct);

  const sellingPrice = round2(cost * (1 + markup / 100));
  const grossProfit = round2(sellingPrice - cost);
  const marginPct = sellingPrice > 0 ? round2((grossProfit / sellingPrice) * 100) : 0;

  const matrix: MarkupMarginResult['matrix'] = [];
  for (let m = 10; m <= 100; m += 10) {
    const p = round2(cost * (1 + m / 100));
    const prof = round2(p - cost);
    const marg = p > 0 ? round2((prof / p) * 100) : 0;
    matrix.push({ markup: m, price: p, margin: marg });
  }

  return { sellingPrice, grossProfit, marginPct, markupPct: markup, matrix };
}

/* ============================================================================
 * 19. Word, Character & Reading Time Analyzer
 * ========================================================================== */

export interface TextStatsInput {
  text: string;
}

export interface TextStatsResult {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeMinutes: number;
  speakingTimeMinutes: number;
  fleschKincaidGrade: number;
}

export function analyzeTextStats(raw: TextStatsInput): TextStatsResult {
  const text = raw.text || '';
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, '').length;
  const sentences = words === 0 ? 0 : Math.max(1, text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length);
  const paragraphs = text.split(/\r?\n\s*\r?\n/).filter((p) => p.trim().length > 0).length || (text.trim() ? 1 : 0);

  if (words === 0) {
    return {
      words: 0,
      characters,
      charactersNoSpaces,
      sentences: 0,
      paragraphs: 0,
      readingTimeMinutes: 0,
      speakingTimeMinutes: 0,
      fleschKincaidGrade: 0,
    };
  }

  const readingTimeMinutes = Math.max(0.1, round2(words / 238));
  const speakingTimeMinutes = Math.max(0.1, round2(words / 130));

  const syllables = words * 1.5;
  const fk = 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59;
  const fleschKincaidGrade = Math.max(0, round2(fk));

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingTimeMinutes,
    speakingTimeMinutes,
    fleschKincaidGrade,
  };
}

/* ============================================================================
 * 20. Markdown to HTML Converter
 * ========================================================================== */

export function convertMarkdownToHtml(md: string): string {
  if (!md) return '';
  let html = md
    .replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold mt-4 mb-2">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold mt-6 mb-3">$1</h2>')
    .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-extrabold mt-8 mb-4">$1</h1>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    .replace(/`([^`]+)`/gim, '<code class="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-mono text-xs">$1</code>')
    .replace(/^\* (.*$)/gim, '<ul class="list-disc pl-5 my-2"><li>$1</li></ul>')
    .replace(/\n\n/gim, '</p><p class="my-3">');

  return `<p class="my-3">${html}</p>`;
}

/* ============================================================================
 * 21. Text Diff Compare Checker
 * ========================================================================== */

export function compareTextDiff(original: string, modified: string) {
  const origLines = (original || '').split(/\r?\n/);
  const modLines = (modified || '').split(/\r?\n/);
  const maxLines = Math.max(origLines.length, modLines.length);

  const diffRows: Array<{ type: 'same' | 'added' | 'removed'; lineNo: number; content: string }> = [];

  for (let i = 0; i < maxLines; i++) {
    const o = origLines[i];
    const m = modLines[i];
    if (o === m) {
      if (o !== undefined) diffRows.push({ type: 'same', lineNo: i + 1, content: o });
    } else {
      if (o !== undefined) diffRows.push({ type: 'removed', lineNo: i + 1, content: `- ${o}` });
      if (m !== undefined) diffRows.push({ type: 'added', lineNo: i + 1, content: `+ ${m}` });
    }
  }

  return diffRows;
}

/* ============================================================================
 * 22. Text Case Converter & Cleaner
 * ========================================================================== */

export function cleanAndConvertText(text: string, mode: string): string {
  if (!text) return '';
  switch (mode) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'title':
      return text.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
    case 'sentence':
      return text.toLowerCase().replace(/(^\s*[\w])|([.!?]\s*[\w])/g, (c) => c.toUpperCase());
    case 'snake':
      return text.trim().toLowerCase().replace(/\s+/g, '_');
    case 'camel':
      return text.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => index === 0 ? word.toLowerCase() : word.toUpperCase()).replace(/\s+/g, '');
    case 'striptags':
      return text.replace(/<[^>]*>?/gm, '');
    case 'removeduplicates':
      return Array.from(new Set(text.split(/\r?\n/))).join('\n');
    default:
      return text;
  }
}

/* ============================================================================
 * 23. Dummy Data & Lorem Ipsum Generator
 * ========================================================================== */

const FIRST_NAMES = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Sam', 'Casey', 'Riley', 'Avery', 'Jamie', 'Logan'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Wilson', 'Anderson', 'Taylor'];
const CITIES = ['New York', 'San Francisco', 'Austin', 'Chicago', 'Seattle', 'Boston', 'Denver', 'Miami', 'Portland', 'Atlanta'];

export function generateDummyData(count = 5, format: 'json' | 'csv' | 'text') {
  const safeCount = Math.max(1, Math.min(500, Number.isFinite(count) ? Math.floor(count) : 1));
  const records = [];
  for (let i = 1; i <= safeCount; i++) {
    const fn = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const ln = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    const city = CITIES[Math.floor(Math.random() * CITIES.length)];
    records.push({
      id: i,
      name: `${fn} ${ln}`,
      email: `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@example.com`,
      city,
      signupDate: new Date(Date.now() - Math.random() * 10000000000).toISOString().slice(0, 10),
      active: Math.random() > 0.2,
    });
  }

  if (format === 'json') {
    return JSON.stringify(records, null, 2);
  } else if (format === 'csv') {
    const header = Object.keys(records[0]).join(',');
    const rows = records.map((r) => Object.values(r).join(','));
    return [header, ...rows].join('\n');
  } else {
    return records.map((r) => `${r.name} (${r.email}) from ${r.city}`).join('\n\n');
  }
}

/**
 * Parses ranges like "1-3, 5, 8-10" into 0-based sorted unique page indices.
 */
export function parsePageRanges(rangeStr: string, totalPages: number): number[] {
  if (!rangeStr.trim() || totalPages <= 0) return [];
  const selected = new Set<number>();
  const parts = rangeStr.split(',').map((p) => p.trim()).filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const [startRaw, endRaw] = part.split('-').map((n) => parseInt(n.trim(), 10));
      if (!Number.isNaN(startRaw) && !Number.isNaN(endRaw)) {
        const start = Math.max(1, Math.min(startRaw, endRaw));
        const end = Math.min(totalPages, Math.max(startRaw, endRaw));
        for (let p = start; p <= end; p++) {
          selected.add(p - 1);
        }
      }
    } else {
      const num = parseInt(part, 10);
      if (!Number.isNaN(num) && num >= 1 && num <= totalPages) {
        selected.add(num - 1);
      }
    }
  }

  return Array.from(selected).sort((a, b) => a - b);
}
