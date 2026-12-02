import React, { useState, useMemo } from 'react';
import { ToolLayout, RelatedToolItem } from '../components/ToolLayout';
import {
  ELECTRICITY_CONFIG,
  ElectricitySlabRow,
  ElectricityExtraCharges,
} from '../data/config';
import { TOOLS_SEO_9 } from '../data/toolsSeo9';
import {
  Zap,
  AlertTriangle,
  Copy,
  Check,
  RotateCcw,
  Plus,
  Trash2,
  Sun,
  Moon,
  SlidersHorizontal,
  Lightbulb,
  Search,
} from 'lucide-react';

interface ElectricityBillCalculatorPageProps {
  onNavigate: (path: string) => void;
}

interface ApplianceRow {
  rowId: string;
  name: string;
  watts: number;
  qty: number;
  hoursPerDay: number;
  daysPerMonth: number;
}

interface BillBreakdown {
  units: number;
  energyCharge: number;
  fixedCharge: number;
  fpaCharge: number;
  quarterlyAdjCharge: number;
  electricityDuty: number;
  gstAmount: number;
  otherCharges: number;
  totalBill: number;
  avgCostPerUnit: number;
  slabLines: {
    id: string;
    label: string;
    unitsInSlab: number;
    ratePerUnit: number;
    cost: number;
  }[];
}

function formatPkr(value: number): string {
  if (!Number.isFinite(value)) return 'Rs 0';
  return `Rs ${Math.round(value).toLocaleString('en-PK')}`;
}

function calculateBillFromUnits(
  unitsRaw: number,
  slabs: ElectricitySlabRow[],
  extras: ElectricityExtraCharges
): BillBreakdown {
  const units = Math.max(0, unitsRaw);
  const sorted = [...slabs].sort((a, b) => a.fromUnit - b.fromUnit);

  let energyCharge = 0;
  const slabLines = sorted.map((slab) => {
    const startZeroBased = Math.max(0, slab.fromUnit - 1);
    const endZeroBased = slab.toUnit === null ? Infinity : Math.max(startZeroBased, slab.toUnit);
    const unitsInSlab = Math.max(0, Math.min(units, endZeroBased) - startZeroBased);
    const cost = unitsInSlab * slab.ratePerUnit;
    energyCharge += cost;
    const label =
      slab.toUnit === null ? `${slab.fromUnit}+ units` : `${slab.fromUnit} – ${slab.toUnit} units`;
    return {
      id: slab.id,
      label,
      unitsInSlab,
      ratePerUnit: slab.ratePerUnit,
      cost,
    };
  });

  const fixedCharge = Math.max(0, extras.fixedCharge);
  const fpaCharge = units * Math.max(0, extras.fpaPerUnit);
  const quarterlyAdjCharge = units * Math.max(0, extras.quarterlyAdjPerUnit);
  const electricityDuty = (energyCharge * Math.max(0, extras.electricityDutyPercent)) / 100;
  const taxableBase = energyCharge + fixedCharge + fpaCharge + quarterlyAdjCharge + electricityDuty;
  const gstAmount = (taxableBase * Math.max(0, extras.gstPercent)) / 100;
  const otherCharges = Math.max(0, extras.otherCharges);
  const totalBill = taxableBase + gstAmount + otherCharges;
  const avgCostPerUnit = units > 0 ? totalBill / units : 0;

  return {
    units,
    energyCharge,
    fixedCharge,
    fpaCharge,
    quarterlyAdjCharge,
    electricityDuty,
    gstAmount,
    otherCharges,
    totalBill,
    avgCostPerUnit,
    slabLines,
  };
}

function estimateUnitsFromBillAmount(
  targetBill: number,
  slabs: ElectricitySlabRow[],
  extras: ElectricityExtraCharges
): number {
  const baseZero = calculateBillFromUnits(0, slabs, extras).totalBill;
  if (targetBill <= baseZero) return 0;

  let low = 0;
  let high = 25000;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    const calc = calculateBillFromUnits(mid, slabs, extras).totalBill;
    if (calc < targetBill) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return Math.round((low + high) / 2);
}

const DEFAULT_APPLIANCE_ROWS: ApplianceRow[] = [
  { rowId: 'a1', name: 'Ceiling Fan', watts: 75, qty: 3, hoursPerDay: 14, daysPerMonth: 30 },
  { rowId: 'a2', name: 'LED Bulb', watts: 12, qty: 6, hoursPerDay: 6, daysPerMonth: 30 },
  { rowId: 'a3', name: 'Refrigerator (running avg)', watts: 160, qty: 1, hoursPerDay: 14, daysPerMonth: 30 },
  { rowId: 'a4', name: 'Inverter AC (1.5 Ton avg)', watts: 1200, qty: 1, hoursPerDay: 6, daysPerMonth: 30 },
];

export const ElectricityBillCalculatorPage: React.FC<ElectricityBillCalculatorPageProps> = ({
  onNavigate,
}) => {
  const seo = TOOLS_SEO_9['/electricity-bill-calculator'];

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

  const [mode, setMode] = useState<'estimator' | 'appliances' | 'reverse'>('estimator');
  const [consumerCategory, setConsumerCategory] = useState<'unprotected' | 'protected'>(
    'unprotected'
  );
  const [unitsInput, setUnitsInput] = useState<string>('250');

  // Editable slabs & extra charges per consumer category
  const [protectedSlabs, setProtectedSlabs] = useState<ElectricitySlabRow[]>(() =>
    ELECTRICITY_CONFIG.protectedSlabsExample.map((s) => ({ ...s }))
  );
  const [unprotectedSlabs, setUnprotectedSlabs] = useState<ElectricitySlabRow[]>(() =>
    ELECTRICITY_CONFIG.unprotectedSlabsExample.map((s) => ({ ...s }))
  );
  const [extras, setExtras] = useState<ElectricityExtraCharges>(() => ({
    ...ELECTRICITY_CONFIG.defaultExtraCharges,
  }));
  const [showTariffEditor, setShowTariffEditor] = useState<boolean>(false);

  // Mode B: Appliances
  const [applianceRows, setApplianceRows] = useState<ApplianceRow[]>(DEFAULT_APPLIANCE_ROWS);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    ELECTRICITY_CONFIG.appliances[0].id
  );
  const [customApplianceName, setCustomApplianceName] = useState<string>('');
  const [customApplianceWatts, setCustomApplianceWatts] = useState<string>('500');

  // Reverse Estimator
  const [targetBillInput, setTargetBillInput] = useState<string>('12000');

  const [copied, setCopied] = useState<boolean>(false);

  const activeSlabs = consumerCategory === 'protected' ? protectedSlabs : unprotectedSlabs;
  const setActiveSlabs =
    consumerCategory === 'protected' ? setProtectedSlabs : setUnprotectedSlabs;

  // Mode A calculations
  const parsedUnits = Number(unitsInput);
  const unitsError =
    unitsInput.trim() === '' || Number.isNaN(parsedUnits) || parsedUnits < 0 || parsedUnits > 100000
      ? 'Please enter a valid number of kWh units (0 to 100,000).'
      : null;

  const billResult = useMemo(
    () => calculateBillFromUnits(unitsError ? 0 : parsedUnits, activeSlabs, extras),
    [unitsError, parsedUnits, activeSlabs, extras]
  );

  // Mode B calculations
  const applianceCalculations = useMemo(() => {
    const withEnergy = applianceRows.map((row) => {
      const watts = Math.max(0, row.watts);
      const qty = Math.max(0, row.qty);
      const hrs = Math.max(0, Math.min(24, row.hoursPerDay));
      const days = Math.max(0, Math.min(31, row.daysPerMonth));
      const dailyKwh = (watts * qty * hrs) / 1000;
      const monthlyKwh = dailyKwh * days;
      return { ...row, dailyKwh, monthlyKwh };
    });

    const totalMonthlyKwh = withEnergy.reduce((acc, r) => acc + r.monthlyKwh, 0);
    const totalDailyKwh = withEnergy.reduce((acc, r) => acc + r.dailyKwh, 0);
    const estimatedBill = calculateBillFromUnits(totalMonthlyKwh, activeSlabs, extras);

    const ranked = [...withEnergy]
      .sort((a, b) => b.monthlyKwh - a.monthlyKwh)
      .map((r) => {
        const sharePct = totalMonthlyKwh > 0 ? (r.monthlyKwh / totalMonthlyKwh) * 100 : 0;
        const estimatedShareCost = (estimatedBill.totalBill * sharePct) / 100;
        return { ...r, sharePct, estimatedShareCost };
      });

    return { withEnergy, ranked, totalMonthlyKwh, totalDailyKwh, estimatedBill };
  }, [applianceRows, activeSlabs, extras]);

  // Saving tips tailored to top consumers
  const savingTips = useMemo(() => {
    const top = applianceCalculations.ranked.slice(0, 3);
    if (!top.length || applianceCalculations.totalMonthlyKwh <= 0) {
      return [
        'Add your home appliances above to see personalized reduction tips based on top energy users.',
        'Replace legacy incandescent bulbs or older fans with LED lighting and inverter-motor appliances.',
        'Run heavy resistive loads (iron, water pump, geyser) outside peak evening tariff hours.',
      ];
    }

    return top.map((item) => {
      const lowerName = item.name.toLowerCase();
      if (lowerName.includes('ac')) {
        return `${item.name} accounts for ${item.sharePct.toFixed(0)}% (${item.monthlyKwh.toFixed(1)} kWh). Raising the thermostat from 20°C to 26°C and cleaning filters monthly can noticeably reduce compressor runtime.`;
      }
      if (lowerName.includes('geyser') || lowerName.includes('iron') || lowerName.includes('microwave')) {
        return `${item.name} uses ${item.sharePct.toFixed(0)}% (${item.monthlyKwh.toFixed(1)} kWh). Batch ironing or limiting geyser heating cycles to actual usage windows avoids standby losses.`;
      }
      if (lowerName.includes('refrigerator') || lowerName.includes('freezer')) {
        return `${item.name} uses ${item.sharePct.toFixed(0)}% (${item.monthlyKwh.toFixed(1)} kWh). Check door gaskets, keep coils dust-free, and allow hot food to cool before refrigerating.`;
      }
      if (lowerName.includes('fan')) {
        return `${item.name} consumes ${item.sharePct.toFixed(0)}% (${item.monthlyKwh.toFixed(1)} kWh). Switching older AC-motor ceiling fans to 30W inverter BLDC fans can trim fan electricity significantly.`;
      }
      return `${item.name} represents ${item.sharePct.toFixed(0)}% (${item.monthlyKwh.toFixed(1)} kWh) of your total usage. Cutting daily runtime by even 1 hour saves ${(
        (item.watts * item.qty * item.daysPerMonth) /
        1000
      ).toFixed(1)} kWh per month.`;
    });
  }, [applianceCalculations]);

  // Reverse estimator
  const parsedTargetBill = Number(targetBillInput);
  const reverseUnits = useMemo(() => {
    if (targetBillInput.trim() === '' || Number.isNaN(parsedTargetBill) || parsedTargetBill < 0) {
      return 0;
    }
    return estimateUnitsFromBillAmount(parsedTargetBill, activeSlabs, extras);
  }, [targetBillInput, parsedTargetBill, activeSlabs, extras]);

  const reverseBreakdown = useMemo(
    () => calculateBillFromUnits(reverseUnits, activeSlabs, extras),
    [reverseUnits, activeSlabs, extras]
  );

  const handleSlabUpdate = (
    idx: number,
    field: 'fromUnit' | 'toUnit' | 'ratePerUnit',
    val: string
  ) => {
    const next = activeSlabs.map((s) => ({ ...s }));
    if (field === 'toUnit' && val.trim() === '') {
      next[idx].toUnit = null;
    } else {
      next[idx][field] = Math.max(0, Number(val) || 0) as never;
    }
    setActiveSlabs(next);
  };

  const handleAddSlabRow = () => {
    const last = activeSlabs[activeSlabs.length - 1];
    const nextStart = last && last.toUnit !== null ? last.toUnit + 1 : (last?.fromUnit || 0) + 100;
    setActiveSlabs([
      ...activeSlabs,
      {
        id: `slab-${Date.now()}`,
        fromUnit: nextStart,
        toUnit: null,
        ratePerUnit: last ? last.ratePerUnit + 5 : 25,
      },
    ]);
  };

  const handleAddPresetAppliance = () => {
    const preset = ELECTRICITY_CONFIG.appliances.find((a) => a.id === selectedPresetId);
    if (!preset) return;
    setApplianceRows((prev) => [
      ...prev,
      {
        rowId: `app-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: preset.name,
        watts: preset.defaultWatts,
        qty: 1,
        hoursPerDay: preset.defaultHoursPerDay,
        daysPerMonth: 30,
      },
    ]);
  };

  const handleAddCustomAppliance = (e: React.FormEvent) => {
    e.preventDefault();
    const watts = Number(customApplianceWatts);
    if (!customApplianceName.trim() || Number.isNaN(watts) || watts <= 0) return;
    setApplianceRows((prev) => [
      ...prev,
      {
        rowId: `cust-${Date.now()}`,
        name: customApplianceName.trim(),
        watts,
        qty: 1,
        hoursPerDay: 2,
        daysPerMonth: 30,
      },
    ]);
    setCustomApplianceName('');
  };

  const handleResetAll = () => {
    setConsumerCategory('unprotected');
    setUnitsInput('250');
    setProtectedSlabs(ELECTRICITY_CONFIG.protectedSlabsExample.map((s) => ({ ...s })));
    setUnprotectedSlabs(ELECTRICITY_CONFIG.unprotectedSlabsExample.map((s) => ({ ...s })));
    setExtras({ ...ELECTRICITY_CONFIG.defaultExtraCharges });
    setApplianceRows(DEFAULT_APPLIANCE_ROWS);
    setTargetBillInput('12000');
  };

  const handleCopySummary = async () => {
    const targetResult =
      mode === 'appliances' ? applianceCalculations.estimatedBill : billResult;
    const text = [
      `Electricity Bill Estimate (${consumerCategory.toUpperCase()} example slabs)`,
      `Units: ${targetResult.units.toFixed(1)} kWh`,
      `Energy Charge: ${formatPkr(targetResult.energyCharge)}`,
      `Total Estimated Bill: ${formatPkr(targetResult.totalBill)}`,
      `Average Cost/Unit: Rs ${targetResult.avgCostPerUnit.toFixed(2)}/kWh`,
      `Warning: ${ELECTRICITY_CONFIG.exampleWarning}.`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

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
      name: 'Income Tax Calculator',
      path: '/income-tax-calculator',
      description: 'Calculate Pakistan FY 2025-26 salaried tax & monthly take-home.',
      icon: '💵',
    },
    {
      name: 'Currency Converter (PKR)',
      path: '/currency-converter',
      description: 'Convert USD, SAR, AED, GBP & EUR to PKR with remittance helper.',
      icon: '💱',
    },
    {
      name: 'Land Area Converter',
      path: '/land-area-converter',
      description: 'Convert Marla, Kanal, Acre & Sq Ft with PKR plot valuation.',
      icon: '🗺️',
    },
  ];

  return (
    <ToolLayout
      title={seo.h1}
      badgeText="Editable Example Tariff Estimator"
      badgeIcon={<Zap className="h-3.5 w-3.5 text-amber-600" />}
      description="Estimate electricity bills from kWh units or home appliances, customize tariff slabs and taxes to match your latest bill, or reverse-estimate units from a PKR bill total."
      howItWorks={{
        heading: 'How to Estimate Electricity Units and Bill Costs',
        text: 'Because utility slabs, fuel adjustments, and quarterly surcharges change frequently, this tool keeps every slab editable so you can plug in the exact numbers from your latest paper or duplicate bill.',
        steps: [
          {
            number: 1,
            title: 'Select Protected or Unprotected Slabs',
            description:
              'Replace the pre-filled example rates with the unit slabs, fixed charges, FPA, QTR, and taxes printed on your bill.',
          },
          {
            number: 2,
            title: 'Enter Units or Build Appliance List',
            description:
              'Type monthly kWh directly in Bill Estimator, or list fans, ACs, lights, and motors to calculate appliance kWh shares.',
          },
          {
            number: 3,
            title: 'Inspect Cost Breakdown & Tips',
            description:
              'Review average cost per unit, rank top electricity consumers, or reverse-lookup units from a PKR bill amount.',
          },
        ],
      }}
      tips={[
        'Always replace the example slab rows with the current tariff table printed on your own DISCO bill before relying on estimates.',
        'Crossing key slab thresholds (such as 200 or 300 units) can change per-unit charges significantly—use Mode B to trim high-load appliances.',
        'Check your actual LESCO duplicate bill directly using our LESCO Bill Check page.',
      ]}
      faqs={seo.faqs}
      relatedTools={relatedTools}
      relatedHeading="Related Tools"
      relatedSubheading="Explore companion Pakistan salary, exchange rate, and property calculators."
      onNavigate={onNavigate}
      showResponsibleUse={false}
      toolPath="/electricity-bill-calculator"
    >
      <div className={`rounded-2xl border p-3.5 sm:p-6 space-y-5 transition-colors ${shellSurface}`}>
        {/* Top Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-extrabold">Tariff Config</span>
            <span className={`px-2 py-0.5 rounded-md border text-[11px] font-mono ${subSurface}`}>
              Last updated: {ELECTRICITY_CONFIG.lastUpdated}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetAll}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer min-h-[36px] ${cardSurface} ${focusRing}`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDarkTheme((prev) => !prev)}
              aria-label={isDarkTheme ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer min-h-[36px] ${cardSurface} ${focusRing}`}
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

        {/* Example Tariff Warning Banner */}
        <div
          role="note"
          className={`rounded-xl border p-3.5 text-xs leading-relaxed flex items-start gap-2.5 ${
            isDarkTheme
              ? 'bg-amber-950/45 border-amber-700 text-amber-100'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>{ELECTRICITY_CONFIG.exampleWarning}.</strong> Utility tariffs, FPA, QTR, and
            duties change frequently and vary by DISCO and slab rules. Edit the slab table below to
            match your actual bill.
          </p>
        </div>

        {/* Mode Switcher + Protected / Unprotected Consumer Toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Calculator mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'estimator'}
              onClick={() => setMode('estimator')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                mode === 'estimator'
                  ? 'bg-red-600 text-white'
                  : `${cardSurface} border hover:border-red-400`
              } ${focusRing}`}
            >
              Mode A: Bill Estimator
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'appliances'}
              onClick={() => setMode('appliances')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                mode === 'appliances'
                  ? 'bg-red-600 text-white'
                  : `${cardSurface} border hover:border-red-400`
              } ${focusRing}`}
            >
              Mode B: Appliance Usage
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'reverse'}
              onClick={() => setMode('reverse')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                mode === 'reverse'
                  ? 'bg-red-600 text-white'
                  : `${cardSurface} border hover:border-red-400`
              } ${focusRing}`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Units From Bill Amount</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold ${mutedText}`}>Consumer Type:</span>
            <div className={`inline-flex p-1 rounded-xl border ${subSurface}`}>
              <button
                type="button"
                onClick={() => setConsumerCategory('protected')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  consumerCategory === 'protected'
                    ? 'bg-emerald-600 text-white'
                    : mutedText
                } ${focusRing}`}
              >
                Protected
              </button>
              <button
                type="button"
                onClick={() => setConsumerCategory('unprotected')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  consumerCategory === 'unprotected'
                    ? 'bg-slate-900 text-white dark:bg-red-600'
                    : mutedText
                } ${focusRing}`}
              >
                Unprotected
              </button>
            </div>
          </div>
        </div>

        {/* Mode A: Bill Estimator */}
        {mode === 'estimator' && (
          <section className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${cardSurface}`}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex-1 max-w-xs">
                <label htmlFor="bill-units-input" className="block text-xs font-bold mb-1.5">
                  Monthly Units Consumed (kWh)
                </label>
                <input
                  id="bill-units-input"
                  type="number"
                  min="0"
                  max="100000"
                  step="1"
                  value={unitsInput}
                  onChange={(e) => setUnitsInput(e.target.value)}
                  className={`w-full h-11 px-3.5 rounded-xl border text-base font-mono font-bold tabular-nums ${inputSurface} ${focusRing}`}
                />
              </div>

              <button
                type="button"
                onClick={() => setShowTariffEditor((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 h-11 rounded-xl border text-xs font-bold cursor-pointer ${subSurface} ${focusRing}`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showTariffEditor ? 'Hide Slabs & Taxes' : 'Edit Example Slabs & Taxes'}</span>
              </button>
            </div>

            {unitsError && (
              <p
                role="alert"
                className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl px-3 py-2"
              >
                {unitsError}
              </p>
            )}

            {/* Result Summary */}
            <div className={`rounded-xl border p-4 space-y-3 ${subSurface}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                    {ELECTRICITY_CONFIG.exampleWarning}
                  </span>
                  <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums mt-0.5">
                    Estimated Total: {formatPkr(billResult.totalBill)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${cardSurface}`}>
                    Avg/Unit: <strong>Rs {billResult.avgCostPerUnit.toFixed(2)}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                      copied ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-white dark:bg-red-600'
                    } ${focusRing}`}
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* Line-by-line bill breakdown */}
              <div className="overflow-x-auto pt-1">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className={`border-b ${isDarkTheme ? 'border-slate-700' : 'border-slate-200'}`}>
                      <th className="py-2 pr-3 font-bold">Bill Line Item</th>
                      <th className="py-2 px-3 font-bold">Calculation Basis</th>
                      <th className="py-2 pl-3 font-bold text-right">Amount (PKR)</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDarkTheme ? 'divide-slate-700/70' : 'divide-slate-200/70'}`}>
                    {billResult.slabLines.map((line) => (
                      <tr key={line.id}>
                        <td className="py-2 pr-3">Slab {line.label}</td>
                        <td className="py-2 px-3 font-mono">
                          {line.unitsInSlab.toFixed(1)} units × Rs {line.ratePerUnit}
                        </td>
                        <td className="py-2 pl-3 text-right font-mono tabular-nums">
                          {formatPkr(line.cost)}
                        </td>
                      </tr>
                    ))}
                    <tr className="font-semibold">
                      <td className="py-2 pr-3">Energy Charge Subtotal</td>
                      <td className="py-2 px-3 font-mono">{billResult.units.toFixed(1)} kWh</td>
                      <td className="py-2 pl-3 text-right font-mono">{formatPkr(billResult.energyCharge)}</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3">Fixed / Meter Charges</td>
                      <td className="py-2 px-3 font-mono">Monthly flat</td>
                      <td className="py-2 pl-3 text-right font-mono">{formatPkr(billResult.fixedCharge)}</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3">Fuel Price Adjustment (FPA)</td>
                      <td className="py-2 px-3 font-mono">Rs {extras.fpaPerUnit}/unit</td>
                      <td className="py-2 pl-3 text-right font-mono">{formatPkr(billResult.fpaCharge)}</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3">Quarterly Tariff Adjustment</td>
                      <td className="py-2 px-3 font-mono">Rs {extras.quarterlyAdjPerUnit}/unit</td>
                      <td className="py-2 pl-3 text-right font-mono">
                        {formatPkr(billResult.quarterlyAdjCharge)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3">Electricity Duty ({extras.electricityDutyPercent}%)</td>
                      <td className="py-2 px-3 font-mono">On energy charge</td>
                      <td className="py-2 pl-3 text-right font-mono">
                        {formatPkr(billResult.electricityDuty)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3">GST ({extras.gstPercent}%)</td>
                      <td className="py-2 px-3 font-mono">On taxable charges</td>
                      <td className="py-2 pl-3 text-right font-mono">{formatPkr(billResult.gstAmount)}</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3">Other Charges (e.g. TV Fee)</td>
                      <td className="py-2 px-3 font-mono">Fixed addition</td>
                      <td className="py-2 pl-3 text-right font-mono">{formatPkr(billResult.otherCharges)}</td>
                    </tr>
                    <tr className="font-extrabold text-sm">
                      <td className="py-2.5 pr-3">Estimated Payable Bill</td>
                      <td className="py-2.5 px-3 font-mono">Avg Rs {billResult.avgCostPerUnit.toFixed(2)}/kWh</td>
                      <td className="py-2.5 pl-3 text-right font-mono text-red-600 dark:text-red-400">
                        {formatPkr(billResult.totalBill)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Mode B: Appliance Usage Estimator */}
        {mode === 'appliances' && (
          <section className={`rounded-2xl border p-4 sm:p-5 space-y-5 ${cardSurface}`}>
            {/* Add Preset or Custom Appliance */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className={`p-3 rounded-xl border space-y-2 ${subSurface}`}>
                <label htmlFor="preset-appliance-select" className="block text-xs font-bold">
                  Add Preset Appliance
                </label>
                <div className="flex gap-2">
                  <select
                    id="preset-appliance-select"
                    value={selectedPresetId}
                    onChange={(e) => setSelectedPresetId(e.target.value)}
                    className={`flex-1 min-w-0 h-10 px-2.5 rounded-lg border text-xs font-medium ${inputSurface} ${focusRing}`}
                  >
                    {ELECTRICITY_CONFIG.appliances.map((app) => (
                      <option key={app.id} value={app.id}>
                        {app.name} (~{app.defaultWatts}W)
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddPresetAppliance}
                    className={`inline-flex items-center gap-1 px-3 h-10 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer shrink-0 ${focusRing}`}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleAddCustomAppliance} className={`p-3 rounded-xl border space-y-2 ${subSurface}`}>
                <span className="block text-xs font-bold">Add Custom Appliance</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customApplianceName}
                    onChange={(e) => setCustomApplianceName(e.target.value)}
                    placeholder="Device name"
                    aria-label="Custom appliance name"
                    className={`flex-1 min-w-0 h-10 px-2.5 rounded-lg border text-xs ${inputSurface} ${focusRing}`}
                  />
                  <input
                    type="number"
                    min="1"
                    value={customApplianceWatts}
                    onChange={(e) => setCustomApplianceWatts(e.target.value)}
                    placeholder="Watts"
                    aria-label="Custom appliance wattage"
                    className={`w-20 h-10 px-2 rounded-lg border text-xs font-mono ${inputSurface} ${focusRing}`}
                  />
                  <button
                    type="submit"
                    className={`px-3 h-10 rounded-lg bg-slate-900 dark:bg-red-600 text-white text-xs font-bold cursor-pointer shrink-0 ${focusRing}`}
                  >
                    Add
                  </button>
                </div>
              </form>
            </div>

            {/* Appliance Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[640px]">
                <thead>
                  <tr className={`border-b ${isDarkTheme ? 'border-slate-700' : 'border-slate-200'}`}>
                    <th className="py-2 pr-2 font-bold">Appliance</th>
                    <th className="py-2 px-2 font-bold">Watts</th>
                    <th className="py-2 px-2 font-bold">Qty</th>
                    <th className="py-2 px-2 font-bold">Hrs/Day</th>
                    <th className="py-2 px-2 font-bold">Days/Mo</th>
                    <th className="py-2 px-2 font-bold text-right">Daily kWh</th>
                    <th className="py-2 px-2 font-bold text-right">Monthly kWh</th>
                    <th className="py-2 pl-2 text-right font-bold">Remove</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDarkTheme ? 'divide-slate-700/70' : 'divide-slate-100'}`}>
                  {applianceCalculations.withEnergy.map((row) => (
                    <tr key={row.rowId}>
                      <td className="py-2 pr-2 font-semibold">{row.name}</td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min="1"
                          value={row.watts}
                          aria-label={`${row.name} watts`}
                          onChange={(e) =>
                            setApplianceRows((prev) =>
                              prev.map((r) =>
                                r.rowId === row.rowId
                                  ? { ...r, watts: Math.max(0, Number(e.target.value) || 0) }
                                  : r
                              )
                            )
                          }
                          className={`w-18 h-8 px-2 rounded-lg border font-mono ${inputSurface}`}
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min="1"
                          value={row.qty}
                          aria-label={`${row.name} quantity`}
                          onChange={(e) =>
                            setApplianceRows((prev) =>
                              prev.map((r) =>
                                r.rowId === row.rowId
                                  ? { ...r, qty: Math.max(0, Number(e.target.value) || 0) }
                                  : r
                              )
                            )
                          }
                          className={`w-14 h-8 px-2 rounded-lg border font-mono ${inputSurface}`}
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min="0"
                          max="24"
                          step="0.5"
                          value={row.hoursPerDay}
                          aria-label={`${row.name} hours per day`}
                          onChange={(e) =>
                            setApplianceRows((prev) =>
                              prev.map((r) =>
                                r.rowId === row.rowId
                                  ? {
                                      ...r,
                                      hoursPerDay: Math.min(24, Math.max(0, Number(e.target.value) || 0)),
                                    }
                                  : r
                              )
                            )
                          }
                          className={`w-16 h-8 px-2 rounded-lg border font-mono ${inputSurface}`}
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min="1"
                          max="31"
                          value={row.daysPerMonth}
                          aria-label={`${row.name} days per month`}
                          onChange={(e) =>
                            setApplianceRows((prev) =>
                              prev.map((r) =>
                                r.rowId === row.rowId
                                  ? {
                                      ...r,
                                      daysPerMonth: Math.min(31, Math.max(0, Number(e.target.value) || 0)),
                                    }
                                  : r
                              )
                            )
                          }
                          className={`w-14 h-8 px-2 rounded-lg border font-mono ${inputSurface}`}
                        />
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums">
                        {row.dailyKwh.toFixed(2)}
                      </td>
                      <td className="py-2 px-2 text-right font-mono font-bold tabular-nums">
                        {row.monthlyKwh.toFixed(1)}
                      </td>
                      <td className="py-2 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setApplianceRows((prev) => prev.filter((r) => r.rowId !== row.rowId))
                          }
                          aria-label={`Remove ${row.name}`}
                          className="p-1.5 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Appliance Totals & Bill Share Ranking */}
            <div className={`rounded-xl border p-4 space-y-4 ${subSurface}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                    {ELECTRICITY_CONFIG.exampleWarning}
                  </span>
                  <div className="text-base sm:text-lg font-extrabold mt-0.5">
                    {applianceCalculations.totalMonthlyKwh.toFixed(1)} kWh/month · Est. Bill{' '}
                    <span className="text-red-600 dark:text-red-400">
                      {formatPkr(applianceCalculations.estimatedBill.totalBill)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTariffEditor((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${cardSurface}`}
                >
                  {showTariffEditor ? 'Hide Tariff Editor' : 'Edit Slab Rates'}
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider">
                  Ranked by Share of Estimated Bill
                </h3>
                {applianceCalculations.ranked.map((item) => (
                  <div key={item.rowId} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold">{item.name}</span>
                      <span className="font-mono tabular-nums">
                        {item.monthlyKwh.toFixed(1)} kWh ({item.sharePct.toFixed(1)}%) ·{' '}
                        {formatPkr(item.estimatedShareCost)}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        style={{ width: `${Math.min(100, item.sharePct)}%` }}
                        className="h-full bg-amber-500 rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* 3 Practical Saving Tips Based on Top Consumers */}
              <div className={`rounded-xl border p-3.5 space-y-2 ${cardSurface}`}>
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  <span>3 Practical Saving Tips Based on Your Top Consumers</span>
                </div>
                <ul className={`list-disc pl-4 space-y-1 text-xs ${mutedText}`}>
                  {savingTips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* Reverse Estimator: Units from a Bill Amount */}
        {mode === 'reverse' && (
          <section className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${cardSurface}`}>
            <div className="max-w-sm space-y-1.5">
              <label htmlFor="reverse-bill-amount" className="block text-xs font-bold">
                Target Bill Amount (PKR)
              </label>
              <input
                id="reverse-bill-amount"
                type="number"
                min="0"
                step="100"
                value={targetBillInput}
                onChange={(e) => setTargetBillInput(e.target.value)}
                className={`w-full h-11 px-3.5 rounded-xl border text-base font-mono font-bold tabular-nums ${inputSurface} ${focusRing}`}
              />
              <p className={`text-[11px] ${subtleText}`}>
                Searches your active ({consumerCategory}) slab table and extra charges to
                approximate how many units produce this total bill.
              </p>
            </div>

            <div className={`rounded-xl border p-4 space-y-2 ${subSurface}`}>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                {ELECTRICITY_CONFIG.exampleWarning}
              </span>
              <div className="text-xl font-extrabold font-mono">
                Approximate Units: ~{reverseUnits.toLocaleString('en-PK')} kWh
              </div>
              <p className={`text-xs ${mutedText}`}>
                At {reverseUnits} units, energy charge is {formatPkr(reverseBreakdown.energyCharge)}{' '}
                and total estimated bill with FPA, QTR, duty, GST &amp; fixed charges is{' '}
                <strong>{formatPkr(reverseBreakdown.totalBill)}</strong>.
              </p>
            </div>
          </section>
        )}

        {/* Shared Editable Tariff & Extra Charges Panel */}
        {showTariffEditor && (
          <section className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${cardSurface}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold">
                  Editable {consumerCategory === 'protected' ? 'Protected' : 'Unprotected'} Slab
                  Table (EXAMPLE)
                </h2>
                <p className={`text-xs ${subtleText}`}>
                  Replace these example values with the slab rates and surcharges printed on your
                  bill.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddSlabRow}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold cursor-pointer ${focusRing}`}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Slab</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className={`border-b ${isDarkTheme ? 'border-slate-700' : 'border-slate-200'}`}>
                    <th className="py-2 pr-2">From Unit</th>
                    <th className="py-2 px-2">To Unit (blank = ∞)</th>
                    <th className="py-2 px-2">Rate (PKR / kWh)</th>
                    <th className="py-2 pl-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {activeSlabs.map((slab, idx) => (
                    <tr key={slab.id}>
                      <td className="py-1.5 pr-2">
                        <input
                          type="number"
                          min="1"
                          value={slab.fromUnit}
                          onChange={(e) => handleSlabUpdate(idx, 'fromUnit', e.target.value)}
                          aria-label={`Slab ${idx + 1} from unit`}
                          className={`w-24 h-8 px-2 rounded-lg border font-mono ${inputSurface}`}
                        />
                      </td>
                      <td className="py-1.5 px-2">
                        <input
                          type="number"
                          min="1"
                          value={slab.toUnit ?? ''}
                          placeholder="No limit"
                          onChange={(e) => handleSlabUpdate(idx, 'toUnit', e.target.value)}
                          aria-label={`Slab ${idx + 1} to unit`}
                          className={`w-24 h-8 px-2 rounded-lg border font-mono ${inputSurface}`}
                        />
                      </td>
                      <td className="py-1.5 px-2">
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={slab.ratePerUnit}
                          onChange={(e) => handleSlabUpdate(idx, 'ratePerUnit', e.target.value)}
                          aria-label={`Slab ${idx + 1} rate per unit`}
                          className={`w-24 h-8 px-2 rounded-lg border font-mono ${inputSurface}`}
                        />
                      </td>
                      <td className="py-1.5 pl-2 text-right">
                        {activeSlabs.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveSlabs(activeSlabs.filter((_, i) => i !== idx))
                            }
                            aria-label={`Delete slab ${idx + 1}`}
                            className="p-1 text-red-600 dark:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label htmlFor="ex-fixed" className="block text-[11px] font-bold mb-1">
                  Fixed Charges (PKR)
                </label>
                <input
                  id="ex-fixed"
                  type="number"
                  min="0"
                  value={extras.fixedCharge}
                  onChange={(e) =>
                    setExtras((p) => ({ ...p, fixedCharge: Math.max(0, Number(e.target.value) || 0) }))
                  }
                  className={`w-full h-9 px-2.5 rounded-lg border font-mono text-xs ${inputSurface}`}
                />
              </div>
              <div>
                <label htmlFor="ex-fpa" className="block text-[11px] font-bold mb-1">
                  FPA (PKR / unit)
                </label>
                <input
                  id="ex-fpa"
                  type="number"
                  min="0"
                  step="0.1"
                  value={extras.fpaPerUnit}
                  onChange={(e) =>
                    setExtras((p) => ({ ...p, fpaPerUnit: Math.max(0, Number(e.target.value) || 0) }))
                  }
                  className={`w-full h-9 px-2.5 rounded-lg border font-mono text-xs ${inputSurface}`}
                />
              </div>
              <div>
                <label htmlFor="ex-qtr" className="block text-[11px] font-bold mb-1">
                  Quarterly Adj (PKR / unit)
                </label>
                <input
                  id="ex-qtr"
                  type="number"
                  min="0"
                  step="0.1"
                  value={extras.quarterlyAdjPerUnit}
                  onChange={(e) =>
                    setExtras((p) => ({
                      ...p,
                      quarterlyAdjPerUnit: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className={`w-full h-9 px-2.5 rounded-lg border font-mono text-xs ${inputSurface}`}
                />
              </div>
              <div>
                <label htmlFor="ex-duty" className="block text-[11px] font-bold mb-1">
                  Electricity Duty (%)
                </label>
                <input
                  id="ex-duty"
                  type="number"
                  min="0"
                  step="0.1"
                  value={extras.electricityDutyPercent}
                  onChange={(e) =>
                    setExtras((p) => ({
                      ...p,
                      electricityDutyPercent: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className={`w-full h-9 px-2.5 rounded-lg border font-mono text-xs ${inputSurface}`}
                />
              </div>
              <div>
                <label htmlFor="ex-gst" className="block text-[11px] font-bold mb-1">
                  GST (%)
                </label>
                <input
                  id="ex-gst"
                  type="number"
                  min="0"
                  step="0.5"
                  value={extras.gstPercent}
                  onChange={(e) =>
                    setExtras((p) => ({ ...p, gstPercent: Math.max(0, Number(e.target.value) || 0) }))
                  }
                  className={`w-full h-9 px-2.5 rounded-lg border font-mono text-xs ${inputSurface}`}
                />
              </div>
              <div>
                <label htmlFor="ex-other" className="block text-[11px] font-bold mb-1">
                  Other Charges (PKR)
                </label>
                <input
                  id="ex-other"
                  type="number"
                  min="0"
                  value={extras.otherCharges}
                  onChange={(e) =>
                    setExtras((p) => ({ ...p, otherCharges: Math.max(0, Number(e.target.value) || 0) }))
                  }
                  className={`w-full h-9 px-2.5 rounded-lg border font-mono text-xs ${inputSurface}`}
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </ToolLayout>
  );
};
