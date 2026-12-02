import React, { useState, useEffect, useMemo } from 'react';
import { ToolLayout, RelatedToolItem } from '../components/ToolLayout';
import { CURRENCY_CONFIG, YOUTUBE_EARNINGS_CONFIG, VideoFormatType } from '../data/config';
import { TOOLS_SEO_9 } from '../data/toolsSeo9';
import { fetchUsdExchangeRates, ExchangeRatesResult } from '../utils/exchangeRates';
import {
  TrendingUp,
  Sun,
  Moon,
  RefreshCw,
  AlertTriangle,
  ExternalLink,
  Info,
  Target,
  BarChart3,
  DollarSign,
} from 'lucide-react';

interface YouTubeEarningsCalculatorPageProps {
  onNavigate: (path: string) => void;
}

type ViewsPeriod = 'day' | 'month' | 'video';

function formatUsd(val: number): string {
  return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatPkr(val: number): string {
  return `PKR ${Math.round(val).toLocaleString('en-US')}`;
}

export const YouTubeEarningsCalculatorPage: React.FC<YouTubeEarningsCalculatorPageProps> = ({
  onNavigate,
}) => {
  const seo = TOOLS_SEO_9['/youtube-earnings-calculator'];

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

  // Core inputs
  const [viewsInput, setViewsInput] = useState<number>(50000);
  const [viewsPeriod, setViewsPeriod] = useState<ViewsPeriod>('day');
  const [videosPerMonth, setVideosPerMonth] = useState<number>(8);
  const [videoType, setVideoType] = useState<VideoFormatType>('long');
  const [countryGroupId, setCountryGroupId] = useState<string>('pk-south-asia');

  const activePreset = useMemo(
    () =>
      YOUTUBE_EARNINGS_CONFIG.countryGroups.find((g) => g.id === countryGroupId) ||
      YOUTUBE_EARNINGS_CONFIG.countryGroups[0],
    [countryGroupId]
  );

  const presetRpm = videoType === 'shorts' ? activePreset.shortsRpmUsd : activePreset.longRpmUsd;

  // Editable RPM override (defaults to active preset's mid value)
  const [customRpmStr, setCustomRpmStr] = useState<string>('');
  const [sponsorMonthlyUsd, setSponsorMonthlyUsd] = useState<number>(0);

  // Reverse calculator state
  const [goalMonthlyPkr, setGoalMonthlyPkr] = useState<number>(150000);

  // Growth projection state
  const [monthlyGrowthPct, setMonthlyGrowthPct] = useState<number>(8);

  // Live USD -> PKR exchange rate
  const [rateResult, setRateResult] = useState<ExchangeRatesResult | null>(null);
  const [manualPkrRateStr, setManualPkrRateStr] = useState<string>('');
  const [isRefreshingRate, setIsRefreshingRate] = useState<boolean>(false);

  const loadRates = async (force = false) => {
    setIsRefreshingRate(true);
    const res = await fetchUsdExchangeRates(force);
    setRateResult(res);
    setIsRefreshingRate(false);
  };

  useEffect(() => {
    loadRates(false);
  }, []);

  const effectivePkrRate = useMemo(() => {
    const manual = Number(manualPkrRateStr);
    if (manualPkrRateStr.trim() !== '' && Number.isFinite(manual) && manual > 0) {
      return manual;
    }
    return rateResult?.rates?.PKR || CURRENCY_CONFIG.fallbackUsdRates.PKR;
  }, [manualPkrRateStr, rateResult]);

  // Effective Low / Expected / High RPM
  const rpmRange = useMemo(() => {
    const parsedCustom = Number(customRpmStr);
    if (customRpmStr.trim() !== '' && Number.isFinite(parsedCustom) && parsedCustom >= 0) {
      return {
        low: Number((parsedCustom * 0.65).toFixed(3)),
        mid: parsedCustom,
        high: Number((parsedCustom * 1.45).toFixed(3)),
        isCustom: true,
      };
    }
    return {
      low: presetRpm.low,
      mid: presetRpm.mid,
      high: presetRpm.high,
      isCustom: false,
    };
  }, [customRpmStr, presetRpm]);

  // Normalize views to monthly views
  const safeViews = Math.max(0, Number.isFinite(viewsInput) ? viewsInput : 0);
  const safeUploads = Math.max(1, Number.isFinite(videosPerMonth) ? videosPerMonth : 1);

  const monthlyViews = useMemo(() => {
    if (viewsPeriod === 'day') return safeViews * 30;
    if (viewsPeriod === 'video') return safeViews * safeUploads;
    return safeViews;
  }, [safeViews, viewsPeriod, safeUploads]);

  const dailyViews = monthlyViews / 30;
  const yearlyViews = monthlyViews * 12;

  const calcEarningsRow = (views: number, extraMonthlySponsorFactor: number) => {
    const extraUsd = Math.max(0, sponsorMonthlyUsd) * extraMonthlySponsorFactor;
    const lowUsd = (views / 1000) * rpmRange.low + extraUsd;
    const midUsd = (views / 1000) * rpmRange.mid + extraUsd;
    const highUsd = (views / 1000) * rpmRange.high + extraUsd;
    return {
      lowUsd,
      midUsd,
      highUsd,
      lowPkr: lowUsd * effectivePkrRate,
      midPkr: midUsd * effectivePkrRate,
      highPkr: highUsd * effectivePkrRate,
    };
  };

  const dailyRow = calcEarningsRow(dailyViews, 1 / 30);
  const monthlyRow = calcEarningsRow(monthlyViews, 1);
  const yearlyRow = calcEarningsRow(yearlyViews, 12);

  // Reverse calculator (based purely on Ad RPM vs monthly PKR goal)
  const goalMonthlyUsd = goalMonthlyPkr > 0 ? goalMonthlyPkr / effectivePkrRate : 0;
  const reverseViewsNeeded = useMemo(() => {
    const calcForRpm = (rpm: number) => (rpm > 0 ? Math.ceil((goalMonthlyUsd / rpm) * 1000) : 0);
    return {
      lowRpmViews: calcForRpm(rpmRange.low),
      expectedRpmViews: calcForRpm(rpmRange.mid),
      highRpmViews: calcForRpm(rpmRange.high),
    };
  }, [goalMonthlyUsd, rpmRange]);

  // Growth projection (Months 1, 3, 6, 9, 12)
  const growthCheckpoints = useMemo(() => {
    const g = Math.max(-50, Math.min(200, monthlyGrowthPct)) / 100;
    const months = [1, 3, 6, 12];
    return months.map((m) => {
      const factor = Math.pow(1 + g, m - 1);
      const projectedViews = Math.round(monthlyViews * factor);
      const expectedUsd = (projectedViews / 1000) * rpmRange.mid + Math.max(0, sponsorMonthlyUsd);
      return {
        month: m,
        projectedViews,
        expectedUsd,
        expectedPkr: expectedUsd * effectivePkrRate,
      };
    });
  }, [monthlyViews, monthlyGrowthPct, rpmRange.mid, sponsorMonthlyUsd, effectivePkrRate]);

  const relatedTools: RelatedToolItem[] = [
    {
      name: 'YouTube Tag Generator',
      description: 'Generate SEO tags, hashtags, and video title ideas for YouTube.',
      path: '/youtube-tag-generator',
      icon: '🏷️',
    },
    {
      name: 'YouTube Thumbnails',
      description: 'Download HD and Maxres thumbnails from any public YouTube video.',
      path: '/youtube-thumbnail-downloader',
      icon: '🖼️',
    },
    {
      name: 'Currency Converter',
      description: 'Convert USD, SAR, AED, GBP, and EUR to Pakistani Rupees.',
      path: '/currency-converter',
      icon: '💱',
    },
    {
      name: 'Income Tax Calculator',
      description: 'Calculate Pakistan FY 2025-26 salaried tax and monthly take-home pay.',
      path: '/income-tax-calculator',
      icon: '💵',
    },
    {
      name: 'Video Compressor',
      description: 'Compress large MP4 and WebM clips locally before uploading.',
      path: '/video-compressor',
      icon: '🗜️',
    },
  ];

  return (
    <div className={isDarkTheme ? 'dark' : ''}>
      <ToolLayout
        title={seo.h1}
        badgeText="📈 Creator Revenue Estimator"
        description="Estimate daily, monthly, and yearly YouTube ad revenue in USD and PKR across Long-form videos and Shorts with editable RPM & reverse view goals."
        howItWorks={{
          heading: 'How to Estimate YouTube AdSense Earnings in USD & PKR',
          text: 'Calculations run instantaneously in your browser with editable country/niche RPMs and cached USD-to-PKR interbank rates.',
          steps: [
            {
              number: 1,
              title: 'Select Video Format & Audience Geography',
              description: 'Pick Long videos or Shorts and select a starting sample niche + country preset, or enter your real Studio RPM.',
            },
            {
              number: 2,
              title: 'Adjust Daily or Monthly Views',
              description: 'Move the view slider or enter daily views plus optional monthly sponsorship revenue to see Low/Expected/High scenarios.',
            },
            {
              number: 3,
              title: 'Inspect PKR Payout & Reverse Targets',
              description: 'See automatic PKR conversions, 6–12 month growth scenarios, and exact views required for any monthly income goal.',
            },
          ],
        }}
        tips={[
          'Remember that RPM reflects what you keep per 1,000 total views after YouTube’s revenue share, not gross advertiser CPM.',
          'Use the editable custom RPM field with your own YouTube Studio Revenue numbers for the most accurate channel forecasts.',
          'Pakistani bank remittances convert incoming USD wires at daily TT Buying rates and may deduct SWIFT transfer charges.',
        ]}
        faqs={seo.faqs}
        relatedTools={relatedTools}
        onNavigate={onNavigate}
        showResponsibleUse={false}
        toolPath="/youtube-earnings-calculator"
      >
        <div className="space-y-6">
          {/* Disclaimer Banner */}
          <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
              <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>{YOUTUBE_EARNINGS_CONFIG.rpmDisclaimer}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href={YOUTUBE_EARNINGS_CONFIG.officialMonetizationHelpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 rounded-xl px-3 py-2 hover:bg-indigo-50"
              >
                YouTube Monetization Rules
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setIsDarkTheme((d) => !d)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                aria-label="Toggle color theme"
              >
                {isDarkTheme ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
                {isDarkTheme ? 'Light' : 'Dark'}
              </button>
            </div>
          </div>

          {/* Offline / Cached Currency Warning */}
          {rateResult?.isOfflineOrStale && rateResult.errorMessage && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{rateResult.errorMessage}</span>
            </div>
          )}

          {/* Input Panel */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Views + Period */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Channel Views
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={0}
                    value={viewsInput}
                    onChange={(e) => setViewsInput(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm font-mono font-bold text-slate-900 dark:text-white"
                  />
                  <select
                    value={viewsPeriod}
                    onChange={(e) => setViewsPeriod(e.target.value as ViewsPeriod)}
                    aria-label="Views time period"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white shrink-0"
                  >
                    <option value="day">/ day</option>
                    <option value="month">/ month</option>
                    <option value="video">/ video</option>
                  </select>
                </div>
                {viewsPeriod === 'video' && (
                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <span>Uploads/month:</span>
                    <input
                      type="number"
                      min={1}
                      max={300}
                      value={videosPerMonth}
                      onChange={(e) => setVideosPerMonth(Math.max(1, Number(e.target.value) || 1))}
                      className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-xs font-bold"
                    />
                  </div>
                )}
              </div>

              {/* Video Type */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Video Format
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setVideoType('long');
                      setCustomRpmStr('');
                    }}
                    className={`rounded-xl py-2.5 text-xs font-extrabold border transition-colors ${
                      videoType === 'long'
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Long Videos
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoType('shorts');
                      setCustomRpmStr('');
                    }}
                    className={`rounded-xl py-2.5 text-xs font-extrabold border transition-colors ${
                      videoType === 'shorts'
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    YouTube Shorts
                  </button>
                </div>
              </div>

              {/* Audience Country Group */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Top Audience Geography
                </label>
                <select
                  value={countryGroupId}
                  onChange={(e) => {
                    setCountryGroupId(e.target.value);
                    setCustomRpmStr('');
                  }}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-white"
                >
                  {YOUTUBE_EARNINGS_CONFIG.countryGroups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Editable RPM, Sponsor Income & PKR Exchange Rate */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Your RPM Override (USD / 1k views)
                  </label>
                  {customRpmStr && (
                    <button
                      type="button"
                      onClick={() => setCustomRpmStr('')}
                      className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400"
                    >
                      Reset to sample (${presetRpm.mid})
                    </button>
                  )}
                </div>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  placeholder={`Sample mid: $${presetRpm.mid.toFixed(2)} (Low $${presetRpm.low} – High $${presetRpm.high})`}
                  value={customRpmStr}
                  onChange={(e) => setCustomRpmStr(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  Sponsorships &amp; Other Monthly Income (USD)
                </label>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={sponsorMonthlyUsd}
                  onChange={(e) => setSponsorMonthlyUsd(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    USD → PKR Rate Override
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setManualPkrRateStr('');
                      loadRates(true);
                    }}
                    disabled={isRefreshingRate}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400"
                  >
                    <RefreshCw className={`w-3 h-3 ${isRefreshingRate ? 'animate-spin' : ''}`} />
                    Refresh ({rateResult?.rates?.PKR?.toFixed(2) || '...'})
                  </button>
                </div>
                <input
                  type="number"
                  min={1}
                  step={0.1}
                  placeholder={`Live: 1 USD = ${effectivePkrRate.toFixed(2)} PKR`}
                  value={manualPkrRateStr}
                  onChange={(e) => setManualPkrRateStr(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono font-bold text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Primary Earnings Range Results */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: 'Estimated Daily', views: dailyViews, row: dailyRow },
              { label: 'Estimated Monthly', views: monthlyViews, row: monthlyRow, featured: true },
              { label: 'Estimated Yearly', views: yearlyViews, row: yearlyRow },
            ].map((card) => (
              <div
                key={card.label}
                className={`rounded-2xl border p-5 space-y-3 ${
                  card.featured
                    ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/60 dark:bg-indigo-950/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {card.label}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {Math.round(card.views).toLocaleString('en-US')} views
                  </span>
                </div>

                <div>
                  <p className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                    {formatPkr(card.row.midPkr)}
                  </p>
                  <p className="text-sm font-bold font-mono text-indigo-600 dark:text-indigo-400">
                    {formatUsd(card.row.midUsd)}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-0.5 font-mono">
                  <div className="flex justify-between">
                    <span>Low (${rpmRange.low.toFixed(2)} RPM):</span>
                    <span>
                      {formatUsd(card.row.lowUsd)} · {formatPkr(card.row.lowPkr)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>High (${rpmRange.high.toFixed(2)} RPM):</span>
                    <span>
                      {formatUsd(card.row.highUsd)} · {formatPkr(card.row.highPkr)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* CPM vs RPM Explainer */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 flex items-start gap-3">
            <DollarSign className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-1">
              <p className="font-extrabold text-slate-900 dark:text-white">
                CPM vs RPM &amp; YouTube’s Revenue Share
              </p>
              <p>
                <strong>CPM</strong> is the gross cost advertisers pay per 1,000 ad impressions before YouTube takes its platform share.{' '}
                <strong>RPM</strong> is your net revenue per 1,000 video views <em>after</em> YouTube’s share, including unmonetized views and Memberships/Super Thanks. Always enter your channel’s real RPM from YouTube Studio for planning.
              </p>
            </div>
          </div>

          {/* Reverse Calculator & Growth Scenario Side-by-Side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Reverse Goal Calculator */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Reverse Goal Calculator (Target Monthly Income)
                </h2>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Target Monthly Ad Income (PKR)
                </label>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={goalMonthlyPkr}
                  onChange={(e) => setGoalMonthlyPkr(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono font-bold text-slate-900 dark:text-white"
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Equivalent to {formatUsd(goalMonthlyUsd)} / month at 1 USD = {effectivePkrRate.toFixed(2)} PKR
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 flex justify-between items-center">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    At Expected RPM (${rpmRange.mid.toFixed(2)})
                  </span>
                  <span className="font-mono font-extrabold text-indigo-600 dark:text-indigo-400">
                    {reverseViewsNeeded.expectedRpmViews.toLocaleString('en-US')} views/mo (
                    {Math.ceil(reverseViewsNeeded.expectedRpmViews / 30).toLocaleString('en-US')}/day)
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 flex justify-between items-center">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    At Low RPM (${rpmRange.low.toFixed(2)})
                  </span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                    {reverseViewsNeeded.lowRpmViews.toLocaleString('en-US')} views/mo
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 flex justify-between items-center">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    At High RPM (${rpmRange.high.toFixed(2)})
                  </span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    {reverseViewsNeeded.highRpmViews.toLocaleString('en-US')} views/mo
                  </span>
                </div>
              </div>
            </div>

            {/* Growth Scenario */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    6 &amp; 12-Month Growth Scenario
                  </h2>
                </div>
                <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  +{monthlyGrowthPct}% / mo
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Assumed Monthly View Growth (%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={30}
                  step={1}
                  value={monthlyGrowthPct}
                  onChange={(e) => setMonthlyGrowthPct(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 font-bold">Timeline</th>
                      <th className="py-2 font-bold">Monthly Views</th>
                      <th className="py-2 font-bold">Expected USD</th>
                      <th className="py-2 font-bold text-right">Expected PKR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                    {growthCheckpoints.map((row) => (
                      <tr key={row.month}>
                        <td className="py-2.5 font-sans font-bold text-slate-900 dark:text-white">
                          Month {row.month}
                        </td>
                        <td className="py-2.5 text-slate-700 dark:text-slate-300">
                          {row.projectedViews.toLocaleString('en-US')}
                        </td>
                        <td className="py-2.5 text-indigo-600 dark:text-indigo-400 font-bold">
                          {formatUsd(row.expectedUsd)}
                        </td>
                        <td className="py-2.5 text-right font-bold text-slate-900 dark:text-white">
                          {formatPkr(row.expectedPkr)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Exchange Rate Attribution Footer Note */}
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2 pt-1">
            <span>
              Rates provided by{' '}
              <a
                href={CURRENCY_CONFIG.attributionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-indigo-600"
              >
                {CURRENCY_CONFIG.attributionName}
              </a>{' '}
              (cached 6 hours in browser · Updated: {rateResult?.lastUpdatedText || 'loading...'})
            </span>
            <span>Indicative mid-market conversion only</span>
          </div>
        </div>
      </ToolLayout>
    </div>
  );
};
