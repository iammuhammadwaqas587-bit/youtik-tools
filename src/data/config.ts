// =============================================================================
// YouTikTools Centralized Editable Configuration
// Update tax slabs, electricity tariff examples, currency settings, passport
// photo presets, and YouTube RPM sample ranges in this single file.
// =============================================================================

export interface TaxSlabRow {
  id: string;
  lowerBound: number;
  upperBound: number | null; // null = no upper limit
  fixedAmount: number;
  ratePercent: number; // % applied to (taxableIncome - lowerBound)
}

export interface TaxYearConfig {
  id: string;
  label: string;
  lastUpdated: string;
  surchargeThreshold: number;
  surchargePercent: number;
  slabs: TaxSlabRow[];
}

export const INCOME_TAX_CONFIG: {
  lastUpdated: string;
  fbrUrl: string;
  years: TaxYearConfig[];
} = {
  lastUpdated: '2025-07-01',
  fbrUrl: 'https://www.fbr.gov.pk/',
  years: [
    {
      id: 'fy-2025-26',
      label: 'FY 2025-26 (Salaried)',
      lastUpdated: '2025-07-01',
      surchargeThreshold: 10_000_000,
      surchargePercent: 10,
      slabs: [
        { id: 's1', lowerBound: 0, upperBound: 600_000, fixedAmount: 0, ratePercent: 0 },
        { id: 's2', lowerBound: 600_000, upperBound: 1_200_000, fixedAmount: 0, ratePercent: 1 },
        { id: 's3', lowerBound: 1_200_000, upperBound: 2_200_000, fixedAmount: 6_000, ratePercent: 11 },
        { id: 's4', lowerBound: 2_200_000, upperBound: 3_200_000, fixedAmount: 116_000, ratePercent: 23 },
        { id: 's5', lowerBound: 3_200_000, upperBound: 4_100_000, fixedAmount: 346_000, ratePercent: 30 },
        { id: 's6', lowerBound: 4_100_000, upperBound: null, fixedAmount: 616_000, ratePercent: 35 },
      ],
    },
    {
      id: 'fy-2024-25',
      label: 'FY 2024-25 (Prior Year Reference)',
      lastUpdated: '2024-07-01',
      surchargeThreshold: 10_000_000,
      surchargePercent: 10,
      slabs: [
        { id: 'p1', lowerBound: 0, upperBound: 600_000, fixedAmount: 0, ratePercent: 0 },
        { id: 'p2', lowerBound: 600_000, upperBound: 1_200_000, fixedAmount: 0, ratePercent: 5 },
        { id: 'p3', lowerBound: 1_200_000, upperBound: 2_200_000, fixedAmount: 30_000, ratePercent: 15 },
        { id: 'p4', lowerBound: 2_200_000, upperBound: 3_200_000, fixedAmount: 180_000, ratePercent: 25 },
        { id: 'p5', lowerBound: 3_200_000, upperBound: 4_100_000, fixedAmount: 430_000, ratePercent: 30 },
        { id: 'p6', lowerBound: 4_100_000, upperBound: null, fixedAmount: 700_000, ratePercent: 35 },
      ],
    },
  ],
};

// -----------------------------------------------------------------------------
// Tool 2: Electricity Bill / Unit Calculator (Example Tariff Configuration)
// -----------------------------------------------------------------------------
export interface ElectricitySlabRow {
  id: string;
  fromUnit: number; // inclusive
  toUnit: number | null; // null = infinity
  ratePerUnit: number; // PKR per kWh (example placeholder)
}

export interface ElectricityExtraCharges {
  fixedCharge: number; // PKR/month
  fpaPerUnit: number; // Fuel Price Adjustment PKR/unit
  quarterlyAdjPerUnit: number; // Quarterly Tariff Adjustment PKR/unit
  electricityDutyPercent: number; // % of energy charge
  gstPercent: number; // % GST
  otherCharges: number; // TV fee / NJS / other fixed PKR
}

export interface AppliancePreset {
  id: string;
  name: string;
  defaultWatts: number;
  defaultHoursPerDay: number;
  category: 'Cooling' | 'Lighting' | 'Kitchen' | 'Heavy' | 'Electronics';
}

export const ELECTRICITY_CONFIG: {
  lastUpdated: string;
  exampleWarning: string;
  protectedSlabsExample: ElectricitySlabRow[];
  unprotectedSlabsExample: ElectricitySlabRow[];
  defaultExtraCharges: ElectricityExtraCharges;
  appliances: AppliancePreset[];
} = {
  lastUpdated: '2026-11-21',
  exampleWarning: 'EXAMPLE – replace with the rates printed on your latest bill',
  protectedSlabsExample: [
    { id: 'prot-1', fromUnit: 1, toUnit: 100, ratePerUnit: 10 },
    { id: 'prot-2', fromUnit: 101, toUnit: 200, ratePerUnit: 14 },
  ],
  unprotectedSlabsExample: [
    { id: 'unprot-1', fromUnit: 1, toUnit: 100, ratePerUnit: 22 },
    { id: 'unprot-2', fromUnit: 101, toUnit: 200, ratePerUnit: 28 },
    { id: 'unprot-3', fromUnit: 201, toUnit: 300, ratePerUnit: 34 },
    { id: 'unprot-4', fromUnit: 301, toUnit: 700, ratePerUnit: 42 },
    { id: 'unprot-5', fromUnit: 701, toUnit: null, ratePerUnit: 49 },
  ],
  defaultExtraCharges: {
    fixedCharge: 200,
    fpaPerUnit: 2.5,
    quarterlyAdjPerUnit: 1.5,
    electricityDutyPercent: 1.5,
    gstPercent: 18,
    otherCharges: 35,
  },
  appliances: [
    { id: 'led-bulb', name: 'LED Bulb', defaultWatts: 12, defaultHoursPerDay: 6, category: 'Lighting' },
    { id: 'tube-light', name: 'LED Tube Light', defaultWatts: 20, defaultHoursPerDay: 6, category: 'Lighting' },
    { id: 'ceiling-fan', name: 'Ceiling Fan', defaultWatts: 75, defaultHoursPerDay: 14, category: 'Cooling' },
    { id: 'pedestal-fan', name: 'Pedestal Fan', defaultWatts: 95, defaultHoursPerDay: 8, category: 'Cooling' },
    { id: 'inverter-ac', name: 'Inverter AC (1.5 Ton avg)', defaultWatts: 1200, defaultHoursPerDay: 8, category: 'Cooling' },
    { id: 'non-inv-ac', name: 'Non-Inverter AC (1.5 Ton)', defaultWatts: 2100, defaultHoursPerDay: 6, category: 'Cooling' },
    { id: 'fridge', name: 'Refrigerator (running avg)', defaultWatts: 160, defaultHoursPerDay: 14, category: 'Kitchen' },
    { id: 'freezer', name: 'Deep Freezer (running avg)', defaultWatts: 220, defaultHoursPerDay: 14, category: 'Kitchen' },
    { id: 'iron', name: 'Electric Iron', defaultWatts: 1200, defaultHoursPerDay: 0.5, category: 'Heavy' },
    { id: 'washing-machine', name: 'Washing Machine', defaultWatts: 500, defaultHoursPerDay: 1, category: 'Heavy' },
    { id: 'water-pump', name: 'Water Pump Motor (1 HP)', defaultWatts: 750, defaultHoursPerDay: 1, category: 'Heavy' },
    { id: 'tv', name: 'LED TV', defaultWatts: 85, defaultHoursPerDay: 5, category: 'Electronics' },
    { id: 'laptop', name: 'Laptop', defaultWatts: 65, defaultHoursPerDay: 6, category: 'Electronics' },
    { id: 'charger', name: 'Phone Charger', defaultWatts: 20, defaultHoursPerDay: 3, category: 'Electronics' },
    { id: 'microwave', name: 'Microwave Oven', defaultWatts: 1200, defaultHoursPerDay: 0.3, category: 'Kitchen' },
    { id: 'geyser', name: 'Electric Geyser', defaultWatts: 2000, defaultHoursPerDay: 2, category: 'Heavy' },
  ],
};

// -----------------------------------------------------------------------------
// Tool 3 & Tool 9: Currency Exchange Rate Configuration
// -----------------------------------------------------------------------------
export interface CurrencyMeta {
  code: string;
  name: string;
  symbol: string;
}

export const CURRENCY_CONFIG: {
  lastUpdated: string;
  apiEndpoint: string;
  cacheKey: string;
  cacheTtlMs: number;
  attributionName: string;
  attributionUrl: string;
  featuredCurrencies: CurrencyMeta[];
  fallbackUsdRates: Record<string, number>;
} = {
  lastUpdated: '2026-11-21',
  apiEndpoint: 'https://open.er-api.com/v6/latest/USD',
  cacheKey: 'youtiktools_er_api_usd_cache_v1',
  cacheTtlMs: 6 * 60 * 60 * 1000, // 6 hours
  attributionName: 'Exchange Rate API',
  attributionUrl: 'https://www.exchangerate-api.com',
  featuredCurrencies: [
    { code: 'PKR', name: 'Pakistani Rupee', symbol: 'Rs' },
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR' },
    { code: 'AED', name: 'UAE Dirham', symbol: 'AED' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
    { code: 'TRY', name: 'Turkish Lira', symbol: '₺' },
    { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM' },
    { code: 'QAR', name: 'Qatari Riyal', symbol: 'QAR' },
    { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'KWD' },
    { code: 'OMR', name: 'Omani Rial', symbol: 'OMR' },
    { code: 'BHD', name: 'Bahraini Dinar', symbol: 'BHD' },
  ],
  // Used strictly as an offline placeholder only when both live fetch and cache fail
  fallbackUsdRates: {
    USD: 1,
    PKR: 278.5,
    SAR: 3.75,
    AED: 3.6725,
    GBP: 0.79,
    EUR: 0.92,
    CAD: 1.39,
    AUD: 1.53,
    CNY: 7.23,
    JPY: 154.2,
    INR: 84.4,
    TRY: 34.4,
    MYR: 4.46,
    QAR: 3.64,
    KWD: 0.307,
    OMR: 0.385,
    BHD: 0.376,
  },
};

// -----------------------------------------------------------------------------
// Tool 6: Passport / CNIC Photo Maker Presets
// -----------------------------------------------------------------------------
export type PhotoUnit = 'mm' | 'in' | 'cm' | 'px';

export interface PhotoSizePreset {
  id: string;
  label: string;
  width: number;
  height: number;
  unit: PhotoUnit;
  note: string;
}

export interface PrintSheetPreset {
  id: string;
  label: string;
  widthInches: number;
  heightInches: number;
}

export const PASSPORT_PHOTO_CONFIG: {
  lastUpdated: string;
  defaultDpi: number;
  presets: PhotoSizePreset[];
  backgroundOptions: { id: string; label: string; hex: string | null }[];
  printSheets: PrintSheetPreset[];
} = {
  lastUpdated: '2026-11-21',
  defaultDpi: 300,
  presets: [
    { id: '35x45mm', label: '35 × 45 mm', width: 35, height: 45, unit: 'mm', note: 'Common standard vertical ID ratio (7:9)' },
    { id: '2x2in', label: '2 × 2 inch (51 × 51 mm)', width: 2, height: 2, unit: 'in', note: 'Common square 1:1 photo ratio' },
    { id: '40x60mm', label: '40 × 60 mm', width: 40, height: 60, unit: 'mm', note: 'Tall 2:3 vertical portrait format' },
    { id: '25x35mm', label: '25 × 35 mm', width: 25, height: 35, unit: 'mm', note: 'Compact 5:7 ID card format' },
    { id: '3.5x4.5cm', label: '3.5 × 4.5 cm', width: 3.5, height: 4.5, unit: 'cm', note: 'Centimeter equivalent of 35 × 45 mm' },
    { id: '4x6cm', label: '4 × 6 cm', width: 4, height: 6, unit: 'cm', note: 'Common card / form portrait size' },
    { id: '300x400px', label: '300 × 400 px (3:4)', width: 300, height: 400, unit: 'px', note: 'Digital portal upload preset (3:4)' },
    { id: '413x531px', label: '413 × 531 px', width: 413, height: 531, unit: 'px', note: '35 × 45 mm digital equivalent at 300 DPI' },
  ],
  backgroundOptions: [
    { id: 'original', label: 'Keep Original', hex: null },
    { id: 'white', label: 'Pure White', hex: '#FFFFFF' },
    { id: 'offwhite', label: 'Off-White', hex: '#F8FAFC' },
    { id: 'lightblue', label: 'Light Blue', hex: '#DCEEFF' },
    { id: 'lightgrey', label: 'Light Grey', hex: '#E5E7EB' },
  ],
  printSheets: [
    { id: '4x6', label: '4 × 6 inch (Photo Card)', widthInches: 4, heightInches: 6 },
    { id: '5x7', label: '5 × 7 inch', widthInches: 5, heightInches: 7 },
    { id: 'a4', label: 'A4 (8.27 × 11.69 inch)', widthInches: 8.27, heightInches: 11.69 },
  ],
};

// -----------------------------------------------------------------------------
// Tool 9: YouTube Earnings Calculator (Sample Placeholder RPM Presets)
// -----------------------------------------------------------------------------
export type VideoFormatType = 'long' | 'shorts';

export interface CountryRpmPreset {
  id: string;
  label: string;
  longRpmUsd: { low: number; mid: number; high: number };
  shortsRpmUsd: { low: number; mid: number; high: number };
}

export const YOUTUBE_EARNINGS_CONFIG: {
  lastUpdated: string;
  officialMonetizationHelpUrl: string;
  rpmDisclaimer: string;
  countryGroups: CountryRpmPreset[];
} = {
  lastUpdated: '2026-11-21',
  officialMonetizationHelpUrl: 'https://support.google.com/youtube/answer/72851',
  rpmDisclaimer:
    'Sample estimates, not official YouTube numbers. Your own RPM is shown in YouTube Studio > Analytics > Revenue, so enter it for accurate results.',
  countryGroups: [
    {
      id: 'pk-south-asia',
      label: 'Pakistan / South Asia',
      longRpmUsd: { low: 0.3, mid: 0.75, high: 1.5 },
      shortsRpmUsd: { low: 0.01, mid: 0.03, high: 0.07 },
    },
    {
      id: 'middle-east',
      label: 'Middle East (UAE, KSA, Qatar)',
      longRpmUsd: { low: 1.0, mid: 2.2, high: 4.5 },
      shortsRpmUsd: { low: 0.02, mid: 0.06, high: 0.12 },
    },
    {
      id: 'europe',
      label: 'Europe',
      longRpmUsd: { low: 1.8, mid: 3.8, high: 7.5 },
      shortsRpmUsd: { low: 0.03, mid: 0.08, high: 0.16 },
    },
    {
      id: 'tier1-west',
      label: 'USA / Canada / UK / Australia',
      longRpmUsd: { low: 3.0, mid: 6.5, high: 14.0 },
      shortsRpmUsd: { low: 0.05, mid: 0.12, high: 0.25 },
    },
    {
      id: 'mixed',
      label: 'Mixed Global Audience',
      longRpmUsd: { low: 0.8, mid: 2.0, high: 4.5 },
      shortsRpmUsd: { low: 0.02, mid: 0.05, high: 0.11 },
    },
  ],
};
