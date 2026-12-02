import React, { useState, useMemo } from 'react';
import { ToolLayout, RelatedToolItem } from '../components/ToolLayout';
import { INCOME_TAX_CONFIG, TaxSlabRow, TaxYearConfig } from '../data/config';
import { TOOLS_SEO_9 } from '../data/toolsSeo9';
import {
  Calculator,
  Copy,
  Check,
  RotateCcw,
  Sun,
  Moon,
  AlertTriangle,
  ExternalLink,
  GitCompare,
  SlidersHorizontal,
  Info,
} from 'lucide-react';

interface IncomeTaxCalculatorPageProps {
  onNavigate: (path: string) => void;
}

interface SlabBreakdownLine {
  id: string;
  rangeLabel: string;
  ratePercent: number;
  sliceTaxable: number;
  sliceTax: number;
  isActiveSlab: boolean;
}

interface TaxCalculationResult {
  annualTaxableIncome: number;
  baseIncomeTax: number;
  surchargeAmount: number;
  totalAnnualTax: number;
  monthlyTax: number;
  annualTakeHome: number;
  monthlyTakeHome: number;
  effectiveRatePercent: number;
  marginalRatePercent: number;
  matchedSlabLabel: string;
  slabBreakdown: SlabBreakdownLine[];
}

function formatPkr(amount: number): string {
  if (!Number.isFinite(amount)) return 'Rs 0';
  return `Rs ${Math.round(amount).toLocaleString('en-PK')}`;
}

function computePakistanSalariedTax(
  annualTaxableIncome: number,
  slabs: TaxSlabRow[],
  surchargeThreshold: number,
  surchargePercent: number
): TaxCalculationResult {
  const income = Math.max(0, annualTaxableIncome);
  const sortedSlabs = [...slabs].sort((a, b) => a.lowerBound - b.lowerBound);

  let baseIncomeTax = 0;
  let marginalRatePercent = 0;
  let matchedSlabLabel = 'Up to exempt limit';

  // Find progressive bracket match using official fixedAmount + percentage over lowerBound
  let matchedIdx = 0;
  for (let i = 0; i < sortedSlabs.length; i++) {
    const slab = sortedSlabs[i];
    const upper = slab.upperBound === null ? Infinity : slab.upperBound;
    if (income > slab.lowerBound && income <= upper) {
      matchedIdx = i;
      break;
    }
    if (income > upper) {
      matchedIdx = i;
    }
  }

  const matchedSlab = sortedSlabs[matchedIdx];
  if (matchedSlab && income > 0) {
    const excess = Math.max(0, income - matchedSlab.lowerBound);
    baseIncomeTax = matchedSlab.fixedAmount + (excess * matchedSlab.ratePercent) / 100;
    marginalRatePercent = matchedSlab.ratePercent;
    matchedSlabLabel =
      matchedSlab.upperBound === null
        ? `Above ${formatPkr(matchedSlab.lowerBound)}`
        : `${formatPkr(matchedSlab.lowerBound + (matchedSlab.lowerBound > 0 ? 1 : 0))} – ${formatPkr(matchedSlab.upperBound)}`;
  }

  // Also show slice-by-slice breakdown across slabs so the user sees tax contributed per tier
  const slabBreakdown: SlabBreakdownLine[] = sortedSlabs.map((slab, idx) => {
    const upper = slab.upperBound === null ? Infinity : slab.upperBound;
    const prevSlice = Math.max(0, Math.min(income, upper) - slab.lowerBound);
    const sliceTax = (prevSlice * slab.ratePercent) / 100;
    const rangeLabel =
      slab.upperBound === null
        ? `Above ${formatPkr(slab.lowerBound)}`
        : `${formatPkr(slab.lowerBound === 0 ? 0 : slab.lowerBound + 1)} – ${formatPkr(slab.upperBound)}`;

    return {
      id: slab.id || `slab-${idx}`,
      rangeLabel,
      ratePercent: slab.ratePercent,
      sliceTaxable: prevSlice,
      sliceTax,
      isActiveSlab: income > slab.lowerBound && (income <= upper || slab.upperBound === null),
    };
  });

  const surchargeAmount =
    income > surchargeThreshold && surchargePercent > 0
      ? (baseIncomeTax * surchargePercent) / 100
      : 0;

  const totalAnnualTax = baseIncomeTax + surchargeAmount;
  const monthlyTax = totalAnnualTax / 12;
  const annualTakeHome = Math.max(0, income - totalAnnualTax);
  const monthlyTakeHome = annualTakeHome / 12;
  const effectiveRatePercent = income > 0 ? (totalAnnualTax / income) * 100 : 0;

  return {
    annualTaxableIncome: income,
    baseIncomeTax,
    surchargeAmount,
    totalAnnualTax,
    monthlyTax,
    annualTakeHome,
    monthlyTakeHome,
    effectiveRatePercent,
    marginalRatePercent,
    matchedSlabLabel,
    slabBreakdown,
  };
}

export const IncomeTaxCalculatorPage: React.FC<IncomeTaxCalculatorPageProps> = ({ onNavigate }) => {
  const seo = TOOLS_SEO_9['/income-tax-calculator'];

  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() => {
    try {
      return (
        typeof window !== 'undefined' &&
        Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches)
      );
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<'calculator' | 'compare'>('calculator');
  const [selectedYearId, setSelectedYearId] = useState<string>(INCOME_TAX_CONFIG.years[0].id);
  const [payPeriod, setPayPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [salaryInput, setSalaryInput] = useState<string>('150000');
  const [bonusInput, setBonusInput] = useState<string>('0');
  const [allowanceInput, setAllowanceInput] = useState<string>('0');

  // Editable slabs & surcharge state (initialized from selected config year)
  const activeConfigYear: TaxYearConfig = useMemo(
    () =>
      INCOME_TAX_CONFIG.years.find((y) => y.id === selectedYearId) || INCOME_TAX_CONFIG.years[0],
    [selectedYearId]
  );

  const [customSlabsByYear, setCustomSlabsByYear] = useState<Record<string, TaxSlabRow[]>>({});
  const [customSurchargeByYear, setCustomSurchargeByYear] = useState<
    Record<string, { threshold: number; ratePercent: number }>
  >({});
  const [showSlabEditor, setShowSlabEditor] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const activeSlabs = customSlabsByYear[activeConfigYear.id] || activeConfigYear.slabs;
  const activeSurcharge = customSurchargeByYear[activeConfigYear.id] || {
    threshold: activeConfigYear.surchargeThreshold,
    ratePercent: activeConfigYear.surchargePercent,
  };

  // Validation
  const parsedSalary = Number(salaryInput);
  const parsedBonus = bonusInput.trim() === '' ? 0 : Number(bonusInput);
  const parsedAllowance = allowanceInput.trim() === '' ? 0 : Number(allowanceInput);

  const validationError = useMemo(() => {
    if (salaryInput.trim() === '' || Number.isNaN(parsedSalary) || parsedSalary < 0) {
      return 'Please enter a valid non-negative salary amount in PKR.';
    }
    if (Number.isNaN(parsedBonus) || parsedBonus < 0) {
      return 'Bonus amount must be zero or a positive number.';
    }
    if (Number.isNaN(parsedAllowance) || parsedAllowance < 0) {
      return 'Allowances amount must be zero or a positive number.';
    }
    if (parsedSalary > 10_000_000_000) {
      return 'Please enter a realistic annual or monthly PKR figure.';
    }
    return null;
  }, [salaryInput, parsedSalary, parsedBonus, parsedAllowance]);

  const annualTaxableIncome = useMemo(() => {
    if (validationError) return 0;
    const baseAnnual = payPeriod === 'monthly' ? parsedSalary * 12 : parsedSalary;
    const bonusAnnual = payPeriod === 'monthly' ? parsedBonus : parsedBonus; // bonuses entered as annual optional or clear label
    const allowanceAnnual = payPeriod === 'monthly' ? parsedAllowance * 12 : parsedAllowance;
    return Math.max(0, baseAnnual + bonusAnnual + allowanceAnnual);
  }, [validationError, payPeriod, parsedSalary, parsedBonus, parsedAllowance]);

  const result = useMemo(
    () =>
      computePakistanSalariedTax(
        annualTaxableIncome,
        activeSlabs,
        activeSurcharge.threshold,
        activeSurcharge.ratePercent
      ),
    [annualTaxableIncome, activeSlabs, activeSurcharge]
  );

  const yearComparisons = useMemo(() => {
    return INCOME_TAX_CONFIG.years.map((yr) => {
      const yrSlabs = customSlabsByYear[yr.id] || yr.slabs;
      const yrSurcharge = customSurchargeByYear[yr.id] || {
        threshold: yr.surchargeThreshold,
        ratePercent: yr.surchargePercent,
      };
      return {
        year: yr,
        calc: computePakistanSalariedTax(
          annualTaxableIncome,
          yrSlabs,
          yrSurcharge.threshold,
          yrSurcharge.ratePercent
        ),
      };
    });
  }, [annualTaxableIncome, customSlabsByYear, customSurchargeByYear]);

  const handleSlabFieldChange = (
    slabIndex: number,
    field: 'lowerBound' | 'upperBound' | 'fixedAmount' | 'ratePercent',
    rawVal: string
  ) => {
    const base = activeSlabs.map((s) => ({ ...s }));
    if (field === 'upperBound' && rawVal.trim() === '') {
      base[slabIndex].upperBound = null;
    } else {
      const num = Math.max(0, Number(rawVal) || 0);
      base[slabIndex][field] = num as never;
    }
    setCustomSlabsByYear((prev) => ({ ...prev, [activeConfigYear.id]: base }));
  };

  const handleResetAll = () => {
    setPayPeriod('monthly');
    setSalaryInput('150000');
    setBonusInput('0');
    setAllowanceInput('0');
    setSelectedYearId(INCOME_TAX_CONFIG.years[0].id);
    setCustomSlabsByYear({});
    setCustomSurchargeByYear({});
  };

  const handleCopySummary = async () => {
    if (validationError) return;
    const summaryText = [
      `Pakistan Salaried Income Tax (${activeConfigYear.label})`,
      `Annual Taxable Income: ${formatPkr(result.annualTaxableIncome)}`,
      `Annual Tax: ${formatPkr(result.totalAnnualTax)} (Base: ${formatPkr(result.baseIncomeTax)}, Surcharge: ${formatPkr(result.surchargeAmount)})`,
      `Monthly Tax: ${formatPkr(result.monthlyTax)}`,
      `Monthly Take-Home: ${formatPkr(result.monthlyTakeHome)}`,
      `Effective Tax Rate: ${result.effectiveRatePercent.toFixed(2)}%`,
      `Disclaimer: Estimate only — verify with FBR (fbr.gov.pk).`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  // Visual chart widths
  const taxSharePct =
    result.annualTaxableIncome > 0
      ? Math.min(100, Math.max(0, (result.totalAnnualTax / result.annualTaxableIncome) * 100))
      : 0;
  const takeHomeSharePct = 100 - taxSharePct;

  // Theme styles
  const shellSurface = isDarkTheme
    ? 'bg-slate-900 text-slate-100 border-slate-700'
    : 'bg-slate-50/80 text-slate-900 border-slate-200';
  const cardSurface = isDarkTheme
    ? 'bg-slate-800/95 border-slate-700 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const subSurface = isDarkTheme
    ? 'bg-slate-900/75 border-slate-700 text-slate-200'
    : 'bg-slate-50 border-slate-200 text-slate-800';
  const inputSurface = isDarkTheme
    ? 'bg-slate-950 border-slate-600 text-slate-100 placeholder-slate-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400';
  const mutedText = isDarkTheme ? 'text-slate-300' : 'text-slate-600';
  const subtleText = isDarkTheme ? 'text-slate-400' : 'text-slate-500';
  const focusRing =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600';

  const relatedTools: RelatedToolItem[] = [
    {
      name: 'Currency Converter (PKR)',
      path: '/currency-converter',
      description: 'Convert USD, SAR, AED, GBP & EUR to PKR with remittance helper.',
      icon: '💱',
    },
    {
      name: 'Electricity Bill Calculator',
      path: '/electricity-bill-calculator',
      description: 'Estimate monthly kWh units, appliance usage & electricity bill.',
      icon: '⚡',
    },
    {
      name: 'GPA & CGPA Calculator',
      path: '/gpa-calculator',
      description: 'Calculate semester GPA, cumulative CGPA & target grades.',
      icon: '🎓',
    },
  ];

  return (
    <ToolLayout
      title={seo.h1}
      badgeText={`FBR Salaried Guide · ${activeConfigYear.label}`}
      badgeIcon={<Calculator className="h-3.5 w-3.5 text-emerald-600" />}
      description="Calculate your annual and monthly Pakistan salaried income tax, monthly take-home pay, effective tax rate, and slab-by-slab tax breakdown with editable FBR slabs."
      howItWorks={{
        heading: 'How Pakistan Salaried Income Tax Works',
        text: 'Salaried income tax applies progressive tax slabs set in the Finance Act. Only the portion of income inside each higher slab is taxed at the higher marginal rate.',
        steps: [
          {
            number: 1,
            title: 'Enter Salary & Taxable Extras',
            description:
              'Choose monthly or annual entry, add optional annual bonuses and taxable allowances, and select your tax year.',
          },
          {
            number: 2,
            title: 'Inspect Take-Home & Breakdown',
            description:
              'View monthly take-home pay, annual tax, surcharge (if income exceeds Rs 10M), effective rate, and the take-home vs tax bar chart.',
          },
          {
            number: 3,
            title: 'Edit Slabs or Compare Years',
            description:
              'Override any slab threshold or rate in the UI if needed, or switch to "Compare years" to see year-on-year differences.',
          },
        ],
      }}
      tips={[
        'Keep salary slips and annual tax deduction certificates (under Section 149) from your employer for annual FBR return filing.',
        'If you receive tax-exempt allowances (such as medical allowance within statutory limits), enter only your taxable portion.',
        'All slab figures are kept in a single editable config file and can also be edited live below.',
      ]}
      faqs={seo.faqs}
      relatedTools={relatedTools}
      relatedHeading="Related Tools"
      relatedSubheading="Explore companion Pakistan finance, utility, and academic calculators."
      onNavigate={onNavigate}
      showResponsibleUse={false}
      toolPath="/income-tax-calculator"
    >
      <div className={`rounded-2xl border p-3.5 sm:p-6 space-y-5 transition-colors ${shellSurface}`}>
        {/* Top Header Row: Last Updated, Mode Tag, Light/Dark Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-extrabold">Salaried Individual Mode</span>
            <span className={`px-2 py-0.5 rounded-md border text-[11px] font-mono ${subSurface}`}>
              Config updated: {activeConfigYear.lastUpdated}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetAll}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors min-h-[36px] ${cardSurface} ${focusRing}`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDarkTheme((prev) => !prev)}
              aria-label={isDarkTheme ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors min-h-[36px] ${cardSurface} ${focusRing}`}
            >
              {isDarkTheme ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-slate-700" aria-hidden="true" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mandatory FBR Verification Banner */}
        <div
          role="note"
          className={`rounded-xl border p-3.5 text-xs leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
            isDarkTheme
              ? 'bg-amber-950/45 border-amber-700 text-amber-100'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong>Notice ({activeConfigYear.label}):</strong> Slabs may change every budget.
              Verify with FBR (fbr.gov.pk) before relying on the result.{' '}
              <span className="opacity-85">Config last updated: {INCOME_TAX_CONFIG.lastUpdated}.</span>
            </div>
          </div>
          <a
            href={INCOME_TAX_CONFIG.fbrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold underline shrink-0"
          >
            <span>fbr.gov.pk</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>

        {/* Tabs: Calculator vs Compare Years (shown when >1 year in config) */}
        {INCOME_TAX_CONFIG.years.length > 1 && (
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Tax calculator views">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'calculator'}
              onClick={() => setActiveTab('calculator')}
              className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                activeTab === 'calculator'
                  ? 'bg-red-600 text-white shadow-xs'
                  : `${cardSurface} border hover:border-red-400`
              } ${focusRing}`}
            >
              Tax Calculator
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'compare'}
              onClick={() => setActiveTab('compare')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                activeTab === 'compare'
                  ? 'bg-red-600 text-white shadow-xs'
                  : `${cardSurface} border hover:border-red-400`
              } ${focusRing}`}
            >
              <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Compare Years ({INCOME_TAX_CONFIG.years.length})</span>
            </button>
          </div>
        )}

        {/* Inputs Section */}
        <section className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${cardSurface}`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Tax Year Selector */}
            <div>
              <label htmlFor="tax-year-select" className="block text-xs font-bold mb-1.5">
                Tax Year (Config)
              </label>
              <select
                id="tax-year-select"
                value={selectedYearId}
                onChange={(e) => setSelectedYearId(e.target.value)}
                className={`w-full h-11 px-3 rounded-xl border text-xs sm:text-sm font-semibold ${inputSurface} ${focusRing}`}
              >
                {INCOME_TAX_CONFIG.years.map((yr) => (
                  <option key={yr.id} value={yr.id}>
                    {yr.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Salary Period Toggle */}
            <div>
              <span className="block text-xs font-bold mb-1.5">Salary Entry Period</span>
              <div className={`grid grid-cols-2 p-1 rounded-xl border h-11 ${subSurface}`}>
                <button
                  type="button"
                  onClick={() => setPayPeriod('monthly')}
                  className={`rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    payPeriod === 'monthly'
                      ? 'bg-slate-900 text-white dark:bg-red-600'
                      : `${mutedText}`
                  } ${focusRing}`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setPayPeriod('annual')}
                  className={`rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    payPeriod === 'annual'
                      ? 'bg-slate-900 text-white dark:bg-red-600'
                      : `${mutedText}`
                  } ${focusRing}`}
                >
                  Annual
                </button>
              </div>
            </div>

            {/* Base Salary Input */}
            <div>
              <label htmlFor="tax-salary-input" className="block text-xs font-bold mb-1.5">
                {payPeriod === 'monthly' ? 'Monthly Salary (PKR)' : 'Annual Salary (PKR)'}
              </label>
              <input
                id="tax-salary-input"
                type="number"
                min="0"
                step="1000"
                value={salaryInput}
                onChange={(e) => setSalaryInput(e.target.value)}
                placeholder={payPeriod === 'monthly' ? 'e.g. 150000' : 'e.g. 1800000'}
                className={`w-full h-11 px-3 rounded-xl border text-sm font-mono font-bold tabular-nums ${inputSurface} ${focusRing}`}
              />
            </div>

            {/* Mode Badge */}
            <div>
              <span className="block text-xs font-bold mb-1.5">Taxpayer Category</span>
              <div
                className={`h-11 px-3 rounded-xl border flex items-center justify-between text-xs font-semibold ${subSurface}`}
              >
                <span>Salaried Individual</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
                  Default
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="tax-bonus-input" className="block text-xs font-bold mb-1.5">
                Optional Annual Bonuses (PKR / year)
              </label>
              <input
                id="tax-bonus-input"
                type="number"
                min="0"
                step="1000"
                value={bonusInput}
                onChange={(e) => setBonusInput(e.target.value)}
                placeholder="0"
                className={`w-full h-10 px-3 rounded-xl border text-sm font-mono tabular-nums ${inputSurface} ${focusRing}`}
              />
            </div>

            <div>
              <label htmlFor="tax-allowance-input" className="block text-xs font-bold mb-1.5">
                Optional Taxable Allowances ({payPeriod === 'monthly' ? 'PKR / month' : 'PKR / year'})
              </label>
              <input
                id="tax-allowance-input"
                type="number"
                min="0"
                step="1000"
                value={allowanceInput}
                onChange={(e) => setAllowanceInput(e.target.value)}
                placeholder="0"
                className={`w-full h-10 px-3 rounded-xl border text-sm font-mono tabular-nums ${inputSurface} ${focusRing}`}
              />
            </div>
          </div>

          {validationError && (
            <p
              role="alert"
              className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl px-3 py-2"
            >
              {validationError}
            </p>
          )}
        </section>

        {/* Main Calculator Tab */}
        {activeTab === 'calculator' ? (
          <>
            {/* Summary Metric Cards */}
            <section aria-label="Tax calculation summary" className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                <div className={`p-3.5 rounded-xl border ${cardSurface}`}>
                  <div className={`text-[11px] font-semibold ${subtleText}`}>Annual Taxable</div>
                  <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums mt-1">
                    {formatPkr(result.annualTaxableIncome)}
                  </div>
                </div>

                <div className={`p-3.5 rounded-xl border ${cardSurface}`}>
                  <div className={`text-[11px] font-semibold ${subtleText}`}>Annual Tax</div>
                  <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-red-600 dark:text-red-400 mt-1">
                    {formatPkr(result.totalAnnualTax)}
                  </div>
                </div>

                <div className={`p-3.5 rounded-xl border ${cardSurface}`}>
                  <div className={`text-[11px] font-semibold ${subtleText}`}>Monthly Tax</div>
                  <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums text-red-600 dark:text-red-400 mt-1">
                    {formatPkr(result.monthlyTax)}
                  </div>
                </div>

                <div
                  className={`p-3.5 rounded-xl border ${
                    isDarkTheme
                      ? 'bg-emerald-950/50 border-emerald-700 text-emerald-100'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  }`}
                >
                  <div className="text-[11px] font-semibold opacity-80">Monthly Take-Home</div>
                  <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums mt-1">
                    {formatPkr(result.monthlyTakeHome)}
                  </div>
                </div>

                <div className={`p-3.5 rounded-xl border col-span-2 sm:col-span-1 ${cardSurface}`}>
                  <div className={`text-[11px] font-semibold ${subtleText}`}>Effective Tax Rate</div>
                  <div className="text-sm sm:text-base font-extrabold font-mono tabular-nums mt-1">
                    {result.effectiveRatePercent.toFixed(2)}%
                  </div>
                </div>
              </div>

              {/* Take-Home vs Tax Bar Chart */}
              <div className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-extrabold">Annual Take-Home vs Tax Split</h2>
                    <p className={`text-xs ${subtleText}`}>
                      Active slab: <strong>{result.matchedSlabLabel}</strong> (Marginal rate:{' '}
                      {result.marginalRatePercent}%)
                      {result.surchargeAmount > 0
                        ? ` + ${activeSurcharge.ratePercent}% surcharge`
                        : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      copied
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-red-600 dark:hover:bg-red-500'
                    } ${focusRing}`}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Result</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Stacked Bar */}
                <div
                  className="w-full h-7 rounded-xl overflow-hidden flex border border-slate-300 dark:border-slate-600"
                  role="img"
                  aria-label={`Take-home pay ${takeHomeSharePct.toFixed(1)}% vs Income tax ${taxSharePct.toFixed(1)}%`}
                >
                  <div
                    style={{ width: `${takeHomeSharePct}%` }}
                    className="bg-emerald-600 h-full transition-all duration-300 flex items-center justify-center text-[11px] font-bold text-white px-2 truncate"
                  >
                    {takeHomeSharePct >= 16 ? `Take-Home (${takeHomeSharePct.toFixed(1)}%)` : ''}
                  </div>
                  {taxSharePct > 0 && (
                    <div
                      style={{ width: `${taxSharePct}%` }}
                      className="bg-red-600 h-full transition-all duration-300 flex items-center justify-center text-[11px] font-bold text-white px-2 truncate"
                    >
                      {taxSharePct >= 14 ? `Tax (${taxSharePct.toFixed(1)}%)` : ''}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 rounded-xs bg-emerald-600" />
                    <span>
                      Annual Take-Home: <strong>{formatPkr(result.annualTakeHome)}</strong> (
                      {takeHomeSharePct.toFixed(2)}%)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 rounded-xs bg-red-600" />
                    <span>
                      Total Annual Tax: <strong>{formatPkr(result.totalAnnualTax)}</strong> (
                      {taxSharePct.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              </div>

              {/* Slab-by-Slab Breakdown Table */}
              <div className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-base font-extrabold">
                    Slab-by-Slab Breakdown ({activeConfigYear.label})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowSlabEditor((s) => !s)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${subSurface} ${focusRing}`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{showSlabEditor ? 'Hide Slab Editor' : 'Override Slabs in UI'}</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className={`border-b ${isDarkTheme ? 'border-slate-700' : 'border-slate-200'}`}>
                        <th className="py-2.5 pr-3 font-bold">Annual Income Bracket</th>
                        <th className="py-2.5 px-3 font-bold">Marginal Rate</th>
                        <th className="py-2.5 px-3 font-bold text-right">Income in Slab</th>
                        <th className="py-2.5 pl-3 font-bold text-right">Tax From Slab</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${isDarkTheme ? 'divide-slate-700/70' : 'divide-slate-100'}`}>
                      {result.slabBreakdown.map((row) => (
                        <tr
                          key={row.id}
                          className={
                            row.isActiveSlab
                              ? isDarkTheme
                                ? 'bg-red-950/35 font-semibold'
                                : 'bg-red-50/70 font-semibold'
                              : ''
                          }
                        >
                          <td className="py-2.5 pr-3 font-mono">{row.rangeLabel}</td>
                          <td className="py-2.5 px-3 font-mono">{row.ratePercent}%</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                            {formatPkr(row.sliceTaxable)}
                          </td>
                          <td className="py-2.5 pl-3 text-right font-mono tabular-nums">
                            {formatPkr(row.sliceTax)}
                          </td>
                        </tr>
                      ))}
                      {result.surchargeAmount > 0 && (
                        <tr className={isDarkTheme ? 'bg-amber-950/30' : 'bg-amber-50/70'}>
                          <td className="py-2.5 pr-3 font-semibold" colSpan={2}>
                            High-Income Surcharge ({activeSurcharge.ratePercent}% of tax above{' '}
                            {formatPkr(activeSurcharge.threshold)})
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono">—</td>
                          <td className="py-2.5 pl-3 text-right font-mono font-bold tabular-nums">
                            {formatPkr(result.surchargeAmount)}
                          </td>
                        </tr>
                      )}
                      <tr className="font-extrabold">
                        <td className="py-3 pr-3">Total Annual Income Tax</td>
                        <td className="py-3 px-3">{result.effectiveRatePercent.toFixed(2)}% eff.</td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums">
                          {formatPkr(result.annualTaxableIncome)}
                        </td>
                        <td className="py-3 pl-3 text-right font-mono tabular-nums text-red-600 dark:text-red-400">
                          {formatPkr(result.totalAnnualTax)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Live Editable Slab Table in UI */}
                {showSlabEditor && (
                  <div className={`mt-3 p-3.5 rounded-xl border space-y-3 ${subSurface}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold">
                        Custom Slab &amp; Surcharge Override ({activeConfigYear.label})
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomSlabsByYear((p) => {
                            const copy = { ...p };
                            delete copy[activeConfigYear.id];
                            return copy;
                          });
                          setCustomSurchargeByYear((p) => {
                            const copy = { ...p };
                            delete copy[activeConfigYear.id];
                            return copy;
                          });
                        }}
                        className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                      >
                        Restore config defaults
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr>
                            <th className="py-1.5 pr-2">Lower (Rs)</th>
                            <th className="py-1.5 px-2">Upper (blank = ∞)</th>
                            <th className="py-1.5 px-2">Fixed Tax (Rs)</th>
                            <th className="py-1.5 pl-2">Rate (%)</th>
                          </tr>
                        </thead>
                        <tbody className="space-y-1">
                          {activeSlabs.map((slab, idx) => (
                            <tr key={slab.id}>
                              <td className="py-1 pr-2">
                                <input
                                  type="number"
                                  min="0"
                                  value={slab.lowerBound}
                                  onChange={(e) =>
                                    handleSlabFieldChange(idx, 'lowerBound', e.target.value)
                                  }
                                  aria-label={`Slab ${idx + 1} lower bound`}
                                  className={`w-28 h-8 px-2 rounded-lg border font-mono text-xs ${inputSurface}`}
                                />
                              </td>
                              <td className="py-1 px-2">
                                <input
                                  type="number"
                                  min="0"
                                  value={slab.upperBound ?? ''}
                                  placeholder="No limit"
                                  onChange={(e) =>
                                    handleSlabFieldChange(idx, 'upperBound', e.target.value)
                                  }
                                  aria-label={`Slab ${idx + 1} upper bound`}
                                  className={`w-28 h-8 px-2 rounded-lg border font-mono text-xs ${inputSurface}`}
                                />
                              </td>
                              <td className="py-1 px-2">
                                <input
                                  type="number"
                                  min="0"
                                  value={slab.fixedAmount}
                                  onChange={(e) =>
                                    handleSlabFieldChange(idx, 'fixedAmount', e.target.value)
                                  }
                                  aria-label={`Slab ${idx + 1} fixed amount`}
                                  className={`w-24 h-8 px-2 rounded-lg border font-mono text-xs ${inputSurface}`}
                                />
                              </td>
                              <td className="py-1 pl-2">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.5"
                                  value={slab.ratePercent}
                                  onChange={(e) =>
                                    handleSlabFieldChange(idx, 'ratePercent', e.target.value)
                                  }
                                  aria-label={`Slab ${idx + 1} rate percentage`}
                                  className={`w-20 h-8 px-2 rounded-lg border font-mono text-xs ${inputSurface}`}
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label
                          htmlFor="surcharge-threshold-input"
                          className="block text-[11px] font-bold mb-1"
                        >
                          Surcharge Income Threshold (PKR)
                        </label>
                        <input
                          id="surcharge-threshold-input"
                          type="number"
                          min="0"
                          value={activeSurcharge.threshold}
                          onChange={(e) =>
                            setCustomSurchargeByYear((prev) => ({
                              ...prev,
                              [activeConfigYear.id]: {
                                ...activeSurcharge,
                                threshold: Math.max(0, Number(e.target.value) || 0),
                              },
                            }))
                          }
                          className={`w-full h-9 px-2.5 rounded-lg border font-mono text-xs ${inputSurface}`}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="surcharge-rate-input"
                          className="block text-[11px] font-bold mb-1"
                        >
                          Surcharge (% of tax above threshold)
                        </label>
                        <input
                          id="surcharge-rate-input"
                          type="number"
                          min="0"
                          max="100"
                          step="0.5"
                          value={activeSurcharge.ratePercent}
                          onChange={(e) =>
                            setCustomSurchargeByYear((prev) => ({
                              ...prev,
                              [activeConfigYear.id]: {
                                ...activeSurcharge,
                                ratePercent: Math.max(0, Number(e.target.value) || 0),
                              },
                            }))
                          }
                          className={`w-full h-9 px-2.5 rounded-lg border font-mono text-xs ${inputSurface}`}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          /* Compare Years Tab */
          <section className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${cardSurface}`}>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold">
                Compare Configured Tax Years
              </h2>
              <p className={`text-xs ${mutedText}`}>
                Comparing annual taxable income of{' '}
                <strong>{formatPkr(annualTaxableIncome)}</strong> across all tax years defined in{' '}
                <code className="font-mono">src/data/config.ts</code>.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className={`border-b ${isDarkTheme ? 'border-slate-700' : 'border-slate-200'}`}>
                    <th className="py-2.5 pr-3 font-bold">Tax Year</th>
                    <th className="py-2.5 px-3 font-bold text-right">Annual Tax</th>
                    <th className="py-2.5 px-3 font-bold text-right">Monthly Tax</th>
                    <th className="py-2.5 px-3 font-bold text-right">Monthly Take-Home</th>
                    <th className="py-2.5 pl-3 font-bold text-right">Effective Rate</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDarkTheme ? 'divide-slate-700/70' : 'divide-slate-100'}`}>
                  {yearComparisons.map(({ year, calc }) => (
                    <tr key={year.id}>
                      <td className="py-3 pr-3 font-bold">
                        {year.label}
                        <span className={`block text-[10px] font-normal ${subtleText}`}>
                          Updated: {year.lastUpdated}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-red-600 dark:text-red-400">
                        {formatPkr(calc.totalAnnualTax)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono">
                        {formatPkr(calc.monthlyTax)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {formatPkr(calc.monthlyTakeHome)}
                      </td>
                      <td className="py-3 pl-3 text-right font-mono">
                        {calc.effectiveRatePercent.toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Scope Limitations & Honest Estimate Disclaimer */}
        <div
          className={`rounded-xl border p-3.5 text-xs leading-relaxed flex items-start gap-2.5 ${subSurface}`}
        >
          <Info className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
          <p className={mutedText}>
            <strong>Not covered:</strong> business income, property income, capital gains, or tax
            credits. Results are planning estimates only and not formal tax or legal advice—always
            confirm applicable SROs, exemptions, and budget amendments with FBR (fbr.gov.pk) or a
            qualified tax advisor.
          </p>
        </div>
      </div>
    </ToolLayout>
  );
};
