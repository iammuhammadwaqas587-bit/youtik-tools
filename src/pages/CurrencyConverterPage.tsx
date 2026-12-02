import React, { useState, useEffect, useMemo } from 'react';
import { ToolLayout, RelatedToolItem } from '../components/ToolLayout';
import { CURRENCY_CONFIG } from '../data/config';
import { TOOLS_SEO_9 } from '../data/toolsSeo9';
import {
  fetchUsdExchangeRates,
  convertViaUsd,
  ExchangeRatesResult,
} from '../utils/exchangeRates';
import {
  ArrowLeftRight,
  Copy,
  Check,
  RotateCcw,
  RefreshCw,
  Sun,
  Moon,
  AlertTriangle,
  ExternalLink,
  Send,
  SlidersHorizontal,
} from 'lucide-react';

interface CurrencyConverterPageProps {
  onNavigate: (path: string) => void;
}

const CURRENCY_NAMES: Record<string, string> = {
  PKR: 'Pakistani Rupee',
  USD: 'US Dollar',
  SAR: 'Saudi Riyal',
  AED: 'UAE Dirham',
  GBP: 'British Pound',
  EUR: 'Euro',
  CAD: 'Canadian Dollar',
  AUD: 'Australian Dollar',
  CNY: 'Chinese Yuan',
  JPY: 'Japanese Yen',
  INR: 'Indian Rupee',
  TRY: 'Turkish Lira',
  MYR: 'Malaysian Ringgit',
  QAR: 'Qatari Riyal',
  KWD: 'Kuwaiti Dinar',
  OMR: 'Omani Rial',
  BHD: 'Bahraini Dinar',
  CHF: 'Swiss Franc',
  SGD: 'Singapore Dollar',
  HKD: 'Hong Kong Dollar',
  NZD: 'New Zealand Dollar',
  THB: 'Thai Baht',
  IDR: 'Indonesian Rupiah',
  BDT: 'Bangladeshi Taka',
  AFN: 'Afghan Afghani',
};

function formatCurrencyAmount(value: number, code: string): string {
  if (!Number.isFinite(value)) return '0';
  const decimals = code === 'JPY' || code === 'KRW' ? 0 : value < 10 ? 4 : 2;
  return value.toLocaleString('en-US', {
    minimumFractionDigits: Math.min(2, decimals),
    maximumFractionDigits: decimals,
  });
}

export const CurrencyConverterPage: React.FC<CurrencyConverterPageProps> = ({ onNavigate }) => {
  const seo = TOOLS_SEO_9['/currency-converter'];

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

  const [amountInput, setAmountInput] = useState<string>('100');
  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [toCurrency, setToCurrency] = useState<string>('PKR');
  const [manualRateOverride, setManualRateOverride] = useState<string>('');

  // Remittance helper
  const [remitCurrency, setRemitCurrency] = useState<string>('SAR');
  const [remitAmountInput, setRemitAmountInput] = useState<string>('1500');
  const [remitFeeInput, setRemitFeeInput] = useState<string>('0');

  // API rates state
  const [rateData, setRateData] = useState<ExchangeRatesResult>({
    rates: CURRENCY_CONFIG.fallbackUsdRates,
    lastUpdatedText: CURRENCY_CONFIG.lastUpdated,
    isCached: false,
    isOfflineOrStale: false,
  });
  const [isFetchingRates, setIsFetchingRates] = useState<boolean>(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const loadRates = async (forceRefresh = false) => {
    setIsFetchingRates(true);
    const res = await fetchUsdExchangeRates(forceRefresh);
    setRateData(res);
    setIsFetchingRates(false);
  };

  useEffect(() => {
    loadRates(false);
  }, []);

  const allCurrencyCodes = useMemo(() => {
    const featuredCodes = CURRENCY_CONFIG.featuredCurrencies.map((c) => c.code);
    const apiCodes = Object.keys(rateData.rates || {}).filter(
      (code) => !featuredCodes.includes(code)
    );
    apiCodes.sort();
    return [...featuredCodes.filter((c) => rateData.rates[c]), ...apiCodes];
  }, [rateData.rates]);

  const parsedAmount = Number(amountInput);
  const amountError =
    amountInput.trim() === '' || Number.isNaN(parsedAmount) || parsedAmount < 0
      ? 'Please enter a valid positive number to convert.'
      : null;

  const parsedManualRate = manualRateOverride.trim() !== '' ? Number(manualRateOverride) : null;
  const activeUnitRate = useMemo(() => {
    if (parsedManualRate !== null && !Number.isNaN(parsedManualRate) && parsedManualRate > 0) {
      return parsedManualRate;
    }
    return convertViaUsd(1, fromCurrency, toCurrency, rateData.rates);
  }, [parsedManualRate, fromCurrency, toCurrency, rateData.rates]);

  const convertedAmount = amountError ? 0 : parsedAmount * activeUnitRate;

  // Remittance calculations
  const parsedRemitAmount = Math.max(0, Number(remitAmountInput) || 0);
  const parsedRemitFee = Math.max(0, Number(remitFeeInput) || 0);
  const remitNetForeign = Math.max(0, parsedRemitAmount - parsedRemitFee);
  const remitPkrRate = convertViaUsd(1, remitCurrency, 'PKR', rateData.rates);
  const remitPkrTotal = remitNetForeign * remitPkrRate;

  const topPkrTableRows = useMemo(() => {
    return CURRENCY_CONFIG.featuredCurrencies
      .filter((c) => c.code !== 'PKR' && rateData.rates[c.code])
      .map((c) => ({
        ...c,
        pkrValue: convertViaUsd(1, c.code, 'PKR', rateData.rates),
      }));
  }, [rateData.rates]);

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setManualRateOverride('');
  };

  const handleReset = () => {
    setAmountInput('100');
    setFromCurrency('USD');
    setToCurrency('PKR');
    setManualRateOverride('');
    setRemitCurrency('SAR');
    setRemitAmountInput('1500');
    setRemitFeeInput('0');
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Ignore clipboard permission failure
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
      name: 'Gold Rate Calculator',
      path: '/gold-calculator',
      description: 'Convert Tola, Masha, Ratti & Grams and compute 24K/22K gold prices.',
      icon: '🪙',
    },
    {
      name: 'Income Tax Calculator',
      path: '/income-tax-calculator',
      description: 'Calculate Pakistan salaried income tax & monthly take-home pay.',
      icon: '💵',
    },
    {
      name: 'YouTube Earnings Calculator',
      path: '/youtube-earnings-calculator',
      description: 'Estimate USD and PKR YouTube ad earnings with RPM presets.',
      icon: '📈',
    },
  ];

  return (
    <ToolLayout
      title={seo.h1}
      badgeText="PKR & Global Mid-Market Rates"
      badgeIcon={<ArrowLeftRight className="h-3.5 w-3.5 text-emerald-600" />}
      description="Convert Pakistani Rupees (PKR) with USD, SAR, AED, GBP, EUR, CAD, AUD and 150+ currencies using cached mid-market rates, plus a family remittance helper."
      howItWorks={{
        heading: 'How Mid-Market Currency Conversion Works',
        text: 'Rates are refreshed from Exchange Rate API (open.er-api.com) and cached in your browser for 6 hours so conversions remain fast and available even on weak mobile connections.',
        steps: [
          {
            number: 1,
            title: 'Pick Currencies & Amount',
            description:
              'Enter an amount in USD, PKR, SAR, AED, GBP, or any supported currency and swap directions in one click.',
          },
          {
            number: 2,
            title: 'Optional Manual Rate Override',
            description:
              'Enter your bank or exchange dealer’s quoted rate in the override box to test exact payout numbers.',
          },
          {
            number: 3,
            title: 'Check Remittance & PKR Table',
            description:
              'Use the Remittance Helper and Top PKR Exchange Table to compare values across Gulf and global currencies.',
          },
        ],
      }}
      tips={[
        'Always compare the indicative mid-market rate shown here with your Pakistani commercial bank or exchange company quote before sending funds.',
        'Use the Manual Rate Override input when you already have a bank TT or exchange counter quote to calculate exact PKR totals.',
        'If you travel offline, previously cached rates stay available for 6 hours automatically.',
      ]}
      faqs={seo.faqs}
      relatedTools={relatedTools}
      relatedHeading="Related Tools"
      relatedSubheading="Explore companion Pakistan gold, salary tax, and creator earnings tools."
      onNavigate={onNavigate}
      showResponsibleUse={false}
      toolPath="/currency-converter"
    >
      <div className={`rounded-2xl border p-3.5 sm:p-6 space-y-5 transition-colors ${shellSurface}`}>
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-extrabold">Rates last updated:</span>
            <span className={`px-2 py-0.5 rounded-md border text-[11px] font-mono ${subSurface}`}>
              {isFetchingRates ? 'Refreshing...' : rateData.lastUpdatedText}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadRates(true)}
              disabled={isFetchingRates}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer min-h-[36px] ${cardSurface} ${focusRing}`}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isFetchingRates ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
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

        {/* Prominent Indicative Mid-Market Note */}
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
            <strong>Indicative Mid-Market Rates Only:</strong> These are indicative mid-market
            rates. Open-market, bank and exchange-company rates in Pakistan differ, so check with
            your bank or dealer before transacting.
          </p>
        </div>

        {/* Offline / Stale Cache Warning */}
        {rateData.isOfflineOrStale && (
          <div
            role="alert"
            className={`rounded-xl border p-3 text-xs font-semibold flex items-center gap-2 ${
              isDarkTheme
                ? 'bg-red-950/50 border-red-800 text-red-200'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" aria-hidden="true" />
            <span>
              <strong>Offline / Old Rates Warning:</strong> {rateData.errorMessage}
            </span>
          </div>
        )}

        {/* Main Converter Card */}
        <section className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${cardSurface}`}>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto_1fr] gap-3 items-end">
            <div>
              <label htmlFor="currency-amount" className="block text-xs font-bold mb-1.5">
                Amount
              </label>
              <input
                id="currency-amount"
                type="number"
                min="0"
                step="any"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className={`w-full h-11 px-3 rounded-xl border text-base font-mono font-bold tabular-nums ${inputSurface} ${focusRing}`}
              />
            </div>

            <div>
              <label htmlFor="currency-from" className="block text-xs font-bold mb-1.5">
                From Currency
              </label>
              <select
                id="currency-from"
                value={fromCurrency}
                onChange={(e) => {
                  setFromCurrency(e.target.value);
                  setManualRateOverride('');
                }}
                className={`w-full h-11 px-3 rounded-xl border text-xs sm:text-sm font-bold ${inputSurface} ${focusRing}`}
              >
                {allCurrencyCodes.map((code) => (
                  <option key={code} value={code}>
                    {code} {CURRENCY_NAMES[code] ? `– ${CURRENCY_NAMES[code]}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleSwapCurrencies}
                aria-label="Swap source and target currencies"
                className={`h-11 w-full md:w-11 px-3 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${subSurface} hover:border-red-400 ${focusRing}`}
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label htmlFor="currency-to" className="block text-xs font-bold mb-1.5">
                To Currency
              </label>
              <select
                id="currency-to"
                value={toCurrency}
                onChange={(e) => {
                  setToCurrency(e.target.value);
                  setManualRateOverride('');
                }}
                className={`w-full h-11 px-3 rounded-xl border text-xs sm:text-sm font-bold ${inputSurface} ${focusRing}`}
              >
                {allCurrencyCodes.map((code) => (
                  <option key={code} value={code}>
                    {code} {CURRENCY_NAMES[code] ? `– ${CURRENCY_NAMES[code]}` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {amountError && (
            <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-400">
              {amountError}
            </p>
          )}

          {/* Result Box + Manual Rate Override */}
          <div className={`rounded-xl border p-4 space-y-3 ${subSurface}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className={`text-xs font-semibold ${mutedText}`}>
                  {formatCurrencyAmount(parsedAmount || 0, fromCurrency)} {fromCurrency} =
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                  {formatCurrencyAmount(convertedAmount, toCurrency)} {toCurrency}
                </div>
                <div className={`text-xs font-mono mt-1 ${subtleText}`}>
                  1 {fromCurrency} = {activeUnitRate.toFixed(4)} {toCurrency}
                  {parsedManualRate ? ' (manual override active)' : ''}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    `${formatCurrencyAmount(convertedAmount, toCurrency)} ${toCurrency}`,
                    'main'
                  )
                }
                className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 ${
                  copiedKey === 'main'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 text-white dark:bg-red-600'
                } ${focusRing}`}
              >
                {copiedKey === 'main' ? (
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

            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center gap-2.5">
              <label
                htmlFor="manual-rate-override"
                className={`inline-flex items-center gap-1.5 text-xs font-bold shrink-0 ${mutedText}`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Override 1 {fromCurrency} rate in {toCurrency} (optional):</span>
              </label>
              <input
                id="manual-rate-override"
                type="number"
                min="0"
                step="any"
                value={manualRateOverride}
                onChange={(e) => setManualRateOverride(e.target.value)}
                placeholder={`Auto (${activeUnitRate.toFixed(2)})`}
                className={`sm:w-44 h-9 px-3 rounded-lg border text-xs font-mono ${inputSurface} ${focusRing}`}
              />
            </div>
          </div>
        </section>

        {/* Remittance Helper */}
        <section className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${cardSurface}`}>
          <div className="flex items-center gap-2">
            <Send className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <div>
              <h2 className="text-sm sm:text-base font-extrabold">
                Remittance Helper (PKR Family Payout Preview)
              </h2>
              <p className={`text-xs ${subtleText}`}>
                Estimate how much Pakistani Rupees a family receives at indicative mid-market
                rates after optional transfer fees.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="remit-currency" className="block text-xs font-bold mb-1">
                Sending Currency
              </label>
              <select
                id="remit-currency"
                value={remitCurrency}
                onChange={(e) => setRemitCurrency(e.target.value)}
                className={`w-full h-10 px-3 rounded-xl border text-xs font-bold ${inputSurface} ${focusRing}`}
              >
                {CURRENCY_CONFIG.featuredCurrencies
                  .filter((c) => c.code !== 'PKR')
                  .map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} – {c.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label htmlFor="remit-amount" className="block text-xs font-bold mb-1">
                Foreign Amount Sent ({remitCurrency})
              </label>
              <input
                id="remit-amount"
                type="number"
                min="0"
                step="any"
                value={remitAmountInput}
                onChange={(e) => setRemitAmountInput(e.target.value)}
                className={`w-full h-10 px-3 rounded-xl border text-xs font-mono font-bold ${inputSurface} ${focusRing}`}
              />
            </div>
            <div>
              <label htmlFor="remit-fee" className="block text-xs font-bold mb-1">
                Optional Sender Fee ({remitCurrency})
              </label>
              <input
                id="remit-fee"
                type="number"
                min="0"
                step="any"
                value={remitFeeInput}
                onChange={(e) => setRemitFeeInput(e.target.value)}
                className={`w-full h-10 px-3 rounded-xl border text-xs font-mono ${inputSurface} ${focusRing}`}
              />
            </div>
          </div>

          <div
            className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-2 ${
              isDarkTheme
                ? 'bg-emerald-950/45 border-emerald-700 text-emerald-100'
                : 'bg-emerald-50 border-emerald-200 text-emerald-950'
            }`}
          >
            <div>
              <div className="text-[11px] font-semibold opacity-80">
                Indicative Family Payout in Pakistan
              </div>
              <div className="text-lg sm:text-xl font-extrabold font-mono tabular-nums">
                Rs {Math.round(remitPkrTotal).toLocaleString('en-PK')} PKR
              </div>
            </div>
            <div className="text-xs font-mono opacity-85">
              1 {remitCurrency} = Rs {remitPkrRate.toFixed(2)} PKR
            </div>
          </div>
        </section>

        {/* Top Currencies in PKR Table */}
        <section className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${cardSurface}`}>
          <h2 className="text-sm sm:text-base font-extrabold">
            1 Unit = X PKR (Top Global &amp; Gulf Currencies)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className={`border-b ${isDarkTheme ? 'border-slate-700' : 'border-slate-200'}`}>
                  <th className="py-2 pr-3 font-bold">Currency</th>
                  <th className="py-2 px-3 font-bold">Name</th>
                  <th className="py-2 pl-3 font-bold text-right">1 Unit in PKR (Indicative)</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDarkTheme ? 'divide-slate-700/70' : 'divide-slate-100'}`}>
                {topPkrTableRows.map((row) => (
                  <tr
                    key={row.code}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-700/30 cursor-pointer"
                    onClick={() => {
                      setFromCurrency(row.code);
                      setToCurrency('PKR');
                    }}
                  >
                    <td className="py-2 pr-3 font-mono font-extrabold">{row.code}</td>
                    <td className="py-2 px-3">{row.name}</td>
                    <td className="py-2 pl-3 text-right font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                      Rs {row.pkrValue.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Required Exchange Rate API Attribution Footer */}
        <div className={`text-xs flex flex-wrap items-center justify-between gap-2 pt-1 ${subtleText}`}>
          <span>
            Rates By{' '}
            <a
              href={CURRENCY_CONFIG.attributionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline inline-flex items-center gap-1"
            >
              <span>{CURRENCY_CONFIG.attributionName}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>{' '}
            (cached up to 6 hours in browser storage).
          </span>
          <span>Config updated: {CURRENCY_CONFIG.lastUpdated}</span>
        </div>
      </div>
    </ToolLayout>
  );
};
