import React, { useState, useMemo } from 'react';
import { UrlInputBar } from '../components/UrlInputBar';
import { VideoCard } from '../components/VideoCard';
import { SeoContentSection } from '../components/SeoContentSection';
import { FaqSection } from '../components/FaqSection';
import { FeaturesSection } from '../components/FeaturesSection';
import { ResponsibleUseNotice } from '../components/ResponsibleUseNotice';
import { VideoInfo, FormattedDownloadOption } from '../types';
import { BLOG_POSTS } from '../data/blogPosts';
import { TOOLS_CATALOG, TOTAL_TOOLS_COUNT } from '../data/toolsCatalog';
import { HIDE_SOCIAL_TOOLS_FOR_ADSENSE_REVIEW } from '../config/crawlerVisibility';
import {
  Film,
  ArrowRight,
  BookOpen,
  Clock,
  Calculator,
  Compass,
  QrCode,
  FileImage,
  GraduationCap,
  Coins,
  Scale,
  Calendar,
  Moon,
  Baby,
  Map,
  ShieldCheck,
  Tv,
  Tag,
  Image,
  Search,
  Banknote,
  Zap,
} from 'lucide-react';

interface HomePageProps {
  onFetchUrl: (url: string) => void;
  isLoading: boolean;
  error: string | null;
  onClearError: () => void;
  currentVideo: VideoInfo | null;
  onStartDownload: (option: FormattedDownloadOption) => void;
  onShowToast: (msg: string) => void;
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onFetchUrl,
  isLoading,
  error,
  onClearError,
  currentVideo,
  onStartDownload,
  onShowToast,
  onNavigate,
}) => {
  const [heroSearch, setHeroSearch] = useState('');

  const matchingTools = useMemo(() => {
    const q = heroSearch.trim().toLowerCase();
    if (!q) return [];
    return TOOLS_CATALOG.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        tool.shortName.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [heroSearch]);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto pt-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-red-600 mb-3">
          {TOTAL_TOOLS_COUNT} Free Browser Tools · Privacy-First Utilities
        </p>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
          Free Online Calculators, Creator &amp; Media Tools
        </h1>

        <p className="mt-3.5 text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          Calculate Pakistan income tax, Zakat, Wirasat inheritance, Ramadan timings, university GPA, and Marla land areas alongside private browser image converters, OCR, QR generators, and documented tutorials.
        </p>

        {/* Interactive Tool Finder */}
        <div className="mt-7 max-w-2xl mx-auto text-left">
          <div className="relative flex items-center bg-white border-2 border-slate-200 hover:border-slate-300 focus-within:border-red-500 focus-within:ring-4 focus-within:ring-red-50 rounded-2xl overflow-hidden shadow-lg shadow-slate-200/50 transition-all">
            <div className="pl-4 pr-2 flex items-center justify-center">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder={`Search ${TOTAL_TOOLS_COUNT} free tools (e.g. Zakat, Income Tax, LESCO, Marla, GPA, OCR, QR)...`}
              aria-label="Search free browser tools"
              className="w-full py-4 px-2 text-sm md:text-base bg-transparent text-slate-900 placeholder-slate-400 outline-none font-sans"
            />
            {heroSearch ? (
              <button
                type="button"
                onClick={() => setHeroSearch('')}
                className="mr-3 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Clear
              </button>
            ) : (
              <a
                href="/tools"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/tools');
                }}
                className="mr-2 flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs md:text-sm font-bold rounded-xl transition-all shrink-0 cursor-pointer"
              >
                <span>All {TOTAL_TOOLS_COUNT} Tools</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            )}
          </div>

          {heroSearch.trim() !== '' && (
            <div className="mt-3 p-3 rounded-2xl bg-white border border-slate-200 shadow-md space-y-2">
              {matchingTools.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {matchingTools.map((tool) => (
                    <a
                      key={tool.id}
                      href={tool.path}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(tool.path);
                      }}
                      className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 hover:bg-red-50/60 border border-slate-200 hover:border-red-200 text-left transition-all cursor-pointer"
                    >
                      <span className="text-lg shrink-0" aria-hidden="true">{tool.emoji}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{tool.name}</p>
                        <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">{tool.description}</p>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 text-center py-2">
                  No direct tool matches &quot;{heroSearch}&quot;. Try searching &quot;Zakat&quot;, &quot;Tax&quot;, &quot;Image&quot;, or{' '}
                  <a
                    href="/blog"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/blog');
                    }}
                    className="text-red-600 font-bold hover:underline cursor-pointer"
                  >
                    search the Knowledge Hub
                  </a>.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Quick Category Action Links */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <a
            href="/zakat-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/zakat-calculator');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Coins className="h-3.5 w-3.5" />
            <span>Zakat Calculator</span>
          </a>
          <a
            href="/income-tax-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/income-tax-calculator');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Banknote className="h-3.5 w-3.5" />
            <span>Income Tax FY 25-26</span>
          </a>
          <a
            href="/lesco-bill-check"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/lesco-bill-check');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5 text-amber-600" />
            <span>LESCO Bill Check</span>
          </a>
          <a
            href="/gpa-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/gpa-calculator');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <GraduationCap className="h-3.5 w-3.5 text-red-600" />
            <span>GPA &amp; CGPA</span>
          </a>
          <a
            href="/image-converter"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/image-converter');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <FileImage className="h-3.5 w-3.5 text-red-600" />
            <span>Image Converter</span>
          </a>
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition-colors cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Knowledge Hub ({BLOG_POSTS.length})</span>
          </a>
        </div>
      </div>

      {/* Section 1: Featured Islamic & Daily Pakistan Calculators */}
      <section className="max-w-5xl mx-auto px-4 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Islamic &amp; Daily Life Suite
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Verified Islamic, Calendar &amp; Heritage Calculators
            </h2>
          </div>
          <a
            href="/tools"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/tools');
            }}
            className="text-xs font-bold text-slate-700 hover:text-red-600 flex items-center gap-1 cursor-pointer"
          >
            <span>Explore full directory</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <a
            href="/zakat-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/zakat-calculator');
            }}
            className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xl" aria-hidden="true">💰</span>
              <span className="text-[11px] font-mono font-semibold text-emerald-700">2.5% Nisab</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Zakat Calculator (PKR)</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Compute annual 2.5% Zakat with Silver (52.5 tola) or Gold (7.5 tola) Nisab, purity-scaled 22K/21K/18K gold jewellery, and Fitrana.
            </p>
          </a>

          <a
            href="/wirasat-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/wirasat-calculator');
            }}
            className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <div className="flex items-center justify-between">
              <Scale className="h-5 w-5 text-emerald-700" />
              <span className="text-[11px] font-mono font-semibold text-emerald-700">Sunni Hanafi</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Wirasat Inheritance Calculator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Calculate exact Quranic shares, Awl, Radd, Umariyyatayn, and Hajb blocking rules with optional PKR estate distribution.
            </p>
          </a>

          <a
            href="/ramadan-timetable"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/ramadan-timetable');
            }}
            className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <div className="flex items-center justify-between">
              <Moon className="h-5 w-5 text-emerald-700" />
              <span className="text-[11px] font-mono font-semibold text-emerald-700">Karachi Method</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Ramadan Sehri &amp; Iftar Timetable</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              30-day Sehri and Iftar schedule for major Pakistani and international cities with fasting durations, .ics export, and A4 print view.
            </p>
          </a>

          <a
            href="/prayer-times"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/prayer-times');
            }}
            className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <div className="flex items-center justify-between">
              <Compass className="h-5 w-5 text-emerald-700" />
              <span className="text-[11px] font-mono font-semibold text-emerald-700">Salah &amp; Qibla</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Prayer Times &amp; Qibla Compass</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Daily Fajr to Isha timings with Hanafi Asr setting, live next-prayer countdown, and bearing in degrees toward Makkah.
            </p>
          </a>

          <a
            href="/hijri-date-converter"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/hijri-date-converter');
            }}
            className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <div className="flex items-center justify-between">
              <Calendar className="h-5 w-5 text-emerald-700" />
              <span className="text-[11px] font-mono font-semibold text-emerald-700">3 Calendars</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Hijri, Gregorian &amp; Desi Converter</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Convert Islamic Hijri, Gregorian, and Punjabi Bikrami dates two ways with Pakistan Ruet-e-Hilal (-1) or Saudi (0) sighting offset.
            </p>
          </a>

          <a
            href="/islamic-baby-names"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/islamic-baby-names');
            }}
            className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <div className="flex items-center justify-between">
              <Baby className="h-5 w-5 text-emerald-700" />
              <span className="text-[11px] font-mono font-semibold text-emerald-700">500+ Names</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Islamic Baby Names Finder</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Browse authentic boy, girl, and unisex Muslim names with Urdu Nastaliq &amp; Arabic script, detailed meanings, and parent name combiner.
            </p>
          </a>
        </div>
      </section>

      {/* Section 2: Education, Property, QR & Browser Media Toolkit */}
      <section className="max-w-5xl mx-auto px-4 space-y-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-red-600">
            Academic, Property &amp; Digital Media
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Education, Measurement &amp; Client-Side File Utilities
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <a
            href="/gpa-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/gpa-calculator');
            }}
            className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <GraduationCap className="h-5 w-5 text-red-600" />
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-red-600">GPA &amp; CGPA Calculator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Compute semester GPA, cumulative CGPA, HEC 4.0 or 5.0 scales, percentage marks conversion, and target CGPA planner.
            </p>
          </a>

          <a
            href="/land-area-converter"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/land-area-converter');
            }}
            className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <Map className="h-5 w-5 text-emerald-700" />
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Marla, Kanal &amp; Land Converter</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Convert Marla, Kanal, Acre, Sq Ft, and Bigha with 272.25 vs 225 sq ft housing society toggles and total plot cost estimation.
            </p>
          </a>

          <a
            href="/gold-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/gold-calculator');
            }}
            className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-amber-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <Coins className="h-5 w-5 text-amber-600" />
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-700">Gold Rate &amp; Tola Calculator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Convert Tola, Masha, Ratti, Grams, and Troy Ounce and estimate 24K, 22K, 21K, and 18K jewellery bills including wastage.
            </p>
          </a>

          <a
            href="/image-converter"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/image-converter');
            }}
            className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <FileImage className="h-5 w-5 text-red-600" />
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-red-600">Private Image Converter</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Batch convert JPG, PNG, WebP, AVIF, SVG, and iPhone HEIC locally via HTML5 Canvas with zero server uploads.
            </p>
          </a>

          <a
            href="/qr-code-generator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/qr-code-generator');
            }}
            className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <QrCode className="h-5 w-5 text-slate-900" />
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-red-600">QR Code Generator &amp; Scanner</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Design branded PNG/SVG QR codes for Wi-Fi, WhatsApp, URLs, and vCards, or scan QR codes directly in your browser.
            </p>
          </a>

          {HIDE_SOCIAL_TOOLS_FOR_ADSENSE_REVIEW ? (
            <a
              href="/video-compressor"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/video-compressor');
              }}
              className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
            >
              <Film className="h-5 w-5 text-red-600" />
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-red-600">Client-Side Video Compressor</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Shrink large MP4, MOV, and WebM video clips locally inside your browser for WhatsApp, Discord, and email.
              </p>
            </a>
          ) : (
            <a
              href="/youtube-player"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/youtube-player');
              }}
              className="block p-5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
            >
              <Tv className="h-5 w-5 text-red-600" />
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-red-600">Distraction-Free Video Player</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Watch educational tutorials and lectures via YouTube&apos;s official privacy-enhanced embed without sidebar recommendations.
              </p>
            </a>
          )}
        </div>
      </section>

      {/* Section 3: Authorized Media & Creator Workflow */}
      {!HIDE_SOCIAL_TOOLS_FOR_ADSENSE_REVIEW && (
      <section className="max-w-5xl mx-auto px-4 space-y-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-wider text-red-600">
                Creator Archival &amp; Optimization
              </p>
              <h2 className="text-xl font-extrabold text-slate-900">
                Browser Video Editing, Captions, Thumbnails &amp; Authorized Media Archive
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Optimize your own footage with our client-side Video Compressor, Trimmer, Merger, and Metadata Inspector, extract SRT captions, generate multilingual YouTube SEO tags, or inspect Creative Commons and creator-owned links in standard H.264/AAC MP4.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href="/youtube-tag-generator"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/youtube-tag-generator');
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                <Tag className="h-3.5 w-3.5" />
                <span>SEO Tag Generator</span>
              </a>
              <a
                href="/video-compressor"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/video-compressor');
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                <Film className="h-3.5 w-3.5" />
                <span>Compress Video</span>
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-4">
            <UrlInputBar
              onFetch={onFetchUrl}
              isLoading={isLoading}
              error={error}
              onClearError={onClearError}
            />
            <div className="max-w-3xl mx-auto">
              <ResponsibleUseNotice variant="compact" />
            </div>
          </div>
        </div>

        {currentVideo && (
          <div className="animate-in fade-in">
            <VideoCard
              video={currentVideo}
              onStartDownload={onStartDownload}
              onShowToast={onShowToast}
            />
          </div>
        )}
      </section>
      )}

      {/* Section 4: Features breakdown */}
      <FeaturesSection />

      {/* Section 4.5: Platform Architecture & Verification Standards */}
      <section className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-1.5">
            Engineering &amp; Methodology
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Transparent Standards Across Every Tool
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-xl mx-auto">
            Every calculator formula, calendar rule, and media utility on YouTikTools is documented openly so you can verify results before relying on them.
          </p>
        </div>

        <div className="overflow-x-auto bg-white border border-slate-200 rounded-2xl shadow-xs">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 font-bold">
                <th className="py-3.5 px-4 sm:px-6">Tool Category</th>
                <th className="py-3.5 px-3 sm:px-4">Primary Standard / Reference</th>
                <th className="py-3.5 px-3 sm:px-4">Data &amp; Privacy Model</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              <tr>
                <td className="py-3 px-4 sm:px-6 font-semibold text-slate-900">
                  Zakat &amp; Wirasat Calculators
                </td>
                <td className="py-3 px-3 sm:px-4">
                  52.5 Tola Silver / 7.5 Tola Gold Nisab · Sunni Hanafi Al-Sirajiyyah
                </td>
                <td className="py-3 px-3 sm:px-4 text-emerald-700 font-semibold">
                  100% Client-Side (Optional localStorage)
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 sm:px-6 font-semibold text-slate-900">
                  Salah &amp; Ramadan Timetables
                </td>
                <td className="py-3 px-3 sm:px-4">
                  University of Islamic Sciences, Karachi · Hanafi Asr (2× shadow)
                </td>
                <td className="py-3 px-3 sm:px-4 text-emerald-700 font-semibold">
                  Browser Geolocation Optional · Saved Locally
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 sm:px-6 font-semibold text-slate-900">
                  GPA &amp; Marla Land Converters
                </td>
                <td className="py-3 px-3 sm:px-4">
                  HEC 4.0 / 5.0 Grade Points · 272.25 vs 225 sq ft Marla
                </td>
                <td className="py-3 px-3 sm:px-4 text-emerald-700 font-semibold">
                  Runs Offline After Page Load
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 sm:px-6 font-semibold text-slate-900">
                  Image &amp; QR Code Utilities
                </td>
                <td className="py-3 px-3 sm:px-4">
                  HTML5 Canvas Encoding (WebP, AVIF, PNG, JPG) &amp; Vector SVG
                </td>
                <td className="py-3 px-3 sm:px-4 text-emerald-700 font-semibold">
                  Zero File Uploads to External Servers
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4 sm:px-6 font-semibold text-slate-900">
                  Video Editing &amp; Media Inspection
                </td>
                <td className="py-3 px-3 sm:px-4">
                  WebCodecs, FFmpeg WASM &amp; Universal H.264 / AAC Muxing
                </td>
                <td className="py-3 px-3 sm:px-4 text-emerald-700 font-semibold">
                  Ephemeral Processing · No Permanent Storage
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 4.9: All Specialized Tools Quick Hub */}
      <section className="max-w-5xl mx-auto px-4 py-8 border-t border-slate-200">
        <div className="text-center mb-8">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Explore All {TOTAL_TOOLS_COUNT} Free Browser Tools
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Direct access to calculators, converters, creator utilities, and technical media inspectors.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          <a
            href="/zakat-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/zakat-calculator');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">💰</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Zakat Calculator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Silver &amp; Gold Nisab (PKR)</p>
          </a>

          <a
            href="/wirasat-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/wirasat-calculator');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">⚖️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Wirasat Calculator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Hanafi Inheritance Shares</p>
          </a>

          <a
            href="/ramadan-timetable"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/ramadan-timetable');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🌙</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Ramadan Timetable</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Sehri &amp; Iftar Schedule</p>
          </a>

          <a
            href="/prayer-times"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/prayer-times');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🕌</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Prayer Times &amp; Qibla</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Salah, countdown &amp; Qibla</p>
          </a>

          <a
            href="/hijri-date-converter"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/hijri-date-converter');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🗓️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Hijri Date Converter</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Hijri, Gregorian &amp; Desi</p>
          </a>

          <a
            href="/islamic-baby-names"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/islamic-baby-names');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">👶</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Islamic Baby Names</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">500+ Urdu &amp; Arabic Names</p>
          </a>

          <a
            href="/gpa-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/gpa-calculator');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🎓</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">GPA &amp; CGPA Calculator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">4.0, 5.0 &amp; Marks Scale</p>
          </a>

          <a
            href="/land-area-converter"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/land-area-converter');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🗺️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Land Area Converter</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Marla, Kanal, Acre &amp; PKR</p>
          </a>

          <a
            href="/gold-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/gold-calculator');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-amber-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🪙</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-amber-700">Gold Rate Calculator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Tola, Gram &amp; Jewellery</p>
          </a>

          <a
            href="/lesco-bill-check"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/lesco-bill-check');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-amber-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">⚡</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-amber-700">LESCO Bill Check</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Check &amp; download your bill</p>
          </a>

          <a
            href="/income-tax-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/income-tax-calculator');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">💵</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Income Tax Calculator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Pakistan FY 2025-26 salaried tax</p>
          </a>

          <a
            href="/electricity-bill-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/electricity-bill-calculator');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-amber-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🧾</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-amber-700">Electricity Bill Calc</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Units, appliances &amp; slabs</p>
          </a>

          <a
            href="/currency-converter"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/currency-converter');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">💱</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-indigo-700">Currency Converter</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">PKR to USD, SAR, AED &amp; more</p>
          </a>

          <a
            href="/cnic-decoder"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/cnic-decoder');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🪪</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">CNIC Number Decoder</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Check format, prefix &amp; gender</p>
          </a>

          <a
            href="/fancy-text-generator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/fancy-text-generator');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-purple-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">✨</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-purple-700">Fancy Text Generator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">40+ Unicode fonts &amp; symbols</p>
          </a>

          <a
            href="/passport-photo-maker"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/passport-photo-maker');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">📷</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-indigo-700">Passport Photo Maker</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Crop, background &amp; 300 DPI</p>
          </a>

          <a
            href="/audio-converter"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/audio-converter');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🎵</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-indigo-700">Audio Converter</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">MP3, WAV, OGG &amp; batch ZIP</p>
          </a>

          <a
            href="/mp3-cutter"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/mp3-cutter');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🎵</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-indigo-700">MP3 Cutter &amp; Ringtone</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Waveform trim &amp; 30s clips</p>
          </a>

          <a
            href="/image-to-text"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/image-to-text');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">📝</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-indigo-700">Image to Text (OCR)</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Extract text from photos &amp; PDF</p>
          </a>

          <a
            href="/youtube-earnings-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/youtube-earnings-calculator');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">📈</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-indigo-700">YouTube Earnings Calc</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Estimate views in USD &amp; PKR</p>
          </a>

          <a
            href="/age-calculator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/age-calculator');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🎂</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">Age Calculator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Exact, Hijri &amp; Bikrami</p>
          </a>

          <a
            href="/qr-code-generator"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/qr-code-generator');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">📱</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">QR Code Generator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">PNG, SVG, Logo &amp; Scanner</p>
          </a>

          <a
            href="/image-converter"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/image-converter');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🖼️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">Image Converter</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">HEIC, WebP, PNG &amp; JPG</p>
          </a>

          <a
            href="/video-converter"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/video-converter');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🔄</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">Video Converter</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">MP4, WebM, MOV, MKV</p>
          </a>

          <a
            href="/video-compressor"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/video-compressor');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🗜️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">Video Compressor</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Reduce file size locally</p>
          </a>

          <a
            href="/video-trimmer"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/video-trimmer');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">✂️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">Video Trimmer</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Cut &amp; trim clips</p>
          </a>

          <a
            href="/video-to-gif"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/video-to-gif');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🎞️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">Video to GIF</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Animated GIF maker</p>
          </a>

          {!HIDE_SOCIAL_TOOLS_FOR_ADSENSE_REVIEW && (
            <>
              <a
                href="/youtube-thumbnail-downloader"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/youtube-thumbnail-downloader');
                }}
                className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
              >
                <span className="text-lg" aria-hidden="true">📸</span>
                <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">YouTube Thumbnails</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Maxres 1280×720 HD JPG</p>
              </a>

              <a
                href="/youtube-tag-generator"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/youtube-tag-generator');
                }}
                className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
              >
                <span className="text-lg" aria-hidden="true">🏷️</span>
                <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">YouTube Tag Generator</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">SEO Tags, Hashtags &amp; Titles</p>
              </a>

              <a
                href="/video-captions-downloader"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/video-captions-downloader');
                }}
                className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
              >
                <span className="text-lg" aria-hidden="true">🌐</span>
                <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-600">Captions &amp; Subtitles</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">SRT, VTT, TXT export</p>
              </a>

              <a
                href="/video-script-transcript-downloader"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/video-script-transcript-downloader');
                }}
                className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-violet-300 hover:shadow-sm text-left transition-all cursor-pointer group"
              >
                <span className="text-lg" aria-hidden="true">📝</span>
                <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-violet-600">Script &amp; Transcript</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Spoken video text</p>
              </a>

              <a
                href="/youtube-video-downloader"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/youtube-video-downloader');
                }}
                className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
              >
                <span className="text-lg" aria-hidden="true">🎬</span>
                <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">YouTube Archive Tool</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Authorized HD MP4 &amp; MP3</p>
              </a>

              <a
                href="/tiktok-video-downloader"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/tiktok-video-downloader');
                }}
                className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-cyan-300 hover:shadow-sm text-left transition-all cursor-pointer group"
              >
                <span className="text-lg" aria-hidden="true">✨</span>
                <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-cyan-700">TikTok Creator Saver</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Authorized HD MP4 Backup</p>
              </a>
            </>
          )}

          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="block p-4 rounded-xl bg-white border border-slate-200 hover:border-slate-400 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">📚</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-slate-900">Knowledge Hub</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{BLOG_POSTS.length} Original Guides</p>
          </a>

          <a
            href="/tools"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/tools');
            }}
            className="block p-4 rounded-xl bg-red-50/70 border border-red-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🛠️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">All {TOTAL_TOOLS_COUNT} Tools</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Complete Directory</p>
          </a>
        </div>
      </section>

      {/* Section 5: SEO Keyword Rich Content */}
      <SeoContentSection />

      {/* Section 6: FAQ Accordion */}
      <FaqSection />

      {/* Section 7: Latest Blog Guides */}
      <section className="max-w-5xl mx-auto px-4 py-8 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-red-600 mb-1 flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Guides &amp; Tutorials</span>
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Latest from the Knowledge Hub
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              In-depth tutorials on Zakat, Wirasat, Hijri calendars, Marla conversion, GPA planning, and media workflows.
            </p>
          </div>

          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
          >
            <span>View all {BLOG_POSTS.length} articles</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BLOG_POSTS.slice(0, 3).map((post) => (
            <a
              key={post.slug}
              href={`/blog/${post.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/blog/${post.slug}`);
              }}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between text-left"
            >
              <div>
                <div className="aspect-video w-full overflow-hidden bg-slate-100">
                  <img
                    src={post.coverImage}
                    alt={post.imageAlt || post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                    <span className="text-red-600 font-bold">{post.category}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {post.readTime}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-red-600 transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 font-normal">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0 flex items-center justify-between text-xs font-semibold text-red-600 group-hover:translate-x-1 transition-transform">
                <span>Read guide</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
