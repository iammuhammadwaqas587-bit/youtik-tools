import React from 'react';
import { UrlInputBar } from '../components/UrlInputBar';
import { VideoCard } from '../components/VideoCard';
import { SeoContentSection } from '../components/SeoContentSection';
import { FaqSection } from '../components/FaqSection';
import { FeaturesSection } from '../components/FeaturesSection';
import { ResponsibleUseNotice } from '../components/ResponsibleUseNotice';
import { VideoInfo, FormattedDownloadOption } from '../types';
import { BLOG_POSTS } from '../data/blogPosts';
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
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto pt-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-red-600 mb-3">
          40+ Free Browser Tools · Privacy-First Utilities
        </p>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
          Free Online Calculators, Creator &amp; Media Tools
        </h1>

        <p className="mt-3.5 text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          Calculate Zakat, Wirasat inheritance, Ramadan timings, university GPA, and Marla land areas alongside private browser image converters, QR generators, and authorized media tools.
        </p>

        {/* Quick Category Action Links */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('/zakat-calculator')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Coins className="h-3.5 w-3.5" />
            <span>Zakat Calculator</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/gpa-calculator')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>GPA &amp; CGPA</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/qr-code-generator')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <QrCode className="h-3.5 w-3.5 text-slate-700" />
            <span>QR Generator</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/image-converter')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <FileImage className="h-3.5 w-3.5 text-red-600" />
            <span>Image Converter</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/tools')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition-colors cursor-pointer"
          >
            <span>Browse All 40+ Tools</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Authorized Media URL Lookup Bar */}
        <div className="mt-8">
          <UrlInputBar
            onFetch={onFetchUrl}
            isLoading={isLoading}
            error={error}
            onClearError={onClearError}
          />
        </div>

        {/* Responsible Use Notice */}
        <div className="mt-6 max-w-2xl mx-auto text-left">
          <ResponsibleUseNotice variant="compact" />
        </div>
      </div>

      {/* Video Result Card if video loaded */}
      {currentVideo && (
        <div className="animate-in fade-in">
          <VideoCard
            video={currentVideo}
            onStartDownload={onStartDownload}
            onShowToast={onShowToast}
          />
        </div>
      )}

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
          <button
            type="button"
            onClick={() => onNavigate('/tools')}
            className="text-xs font-bold text-slate-700 hover:text-red-600 flex items-center gap-1 cursor-pointer"
          >
            <span>Explore full directory</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/zakat-calculator')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xl" aria-hidden="true">💰</span>
              <span className="text-[11px] font-mono font-semibold text-emerald-700">2.5% Nisab</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Zakat Calculator (PKR)</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Compute annual 2.5% Zakat with Silver (52.5 tola) or Gold (7.5 tola) Nisab, purity-scaled 22K/21K/18K gold jewellery, and Fitrana.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/wirasat-calculator')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <div className="flex items-center justify-between">
              <Scale className="h-5 w-5 text-emerald-700" />
              <span className="text-[11px] font-mono font-semibold text-emerald-700">Sunni Hanafi</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Wirasat Inheritance Calculator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Calculate exact Quranic shares, Awl, Radd, Umariyyatayn, and Hajb blocking rules with optional PKR estate distribution.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/ramadan-timetable')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <div className="flex items-center justify-between">
              <Moon className="h-5 w-5 text-emerald-700" />
              <span className="text-[11px] font-mono font-semibold text-emerald-700">Karachi Method</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Ramadan Sehri &amp; Iftar Timetable</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              30-day Sehri and Iftar schedule for major Pakistani and international cities with fasting durations, .ics export, and A4 print view.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/prayer-times')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <div className="flex items-center justify-between">
              <Compass className="h-5 w-5 text-emerald-700" />
              <span className="text-[11px] font-mono font-semibold text-emerald-700">Salah &amp; Qibla</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Prayer Times &amp; Qibla Compass</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Daily Fajr to Isha timings with Hanafi Asr setting, live next-prayer countdown, and bearing in degrees toward Makkah.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/hijri-date-converter')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <div className="flex items-center justify-between">
              <Calendar className="h-5 w-5 text-emerald-700" />
              <span className="text-[11px] font-mono font-semibold text-emerald-700">3 Calendars</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Hijri, Gregorian &amp; Desi Converter</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Convert Islamic Hijri, Gregorian, and Punjabi Bikrami dates two ways with Pakistan Ruet-e-Hilal (-1) or Saudi (0) sighting offset.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/islamic-baby-names')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <div className="flex items-center justify-between">
              <Baby className="h-5 w-5 text-emerald-700" />
              <span className="text-[11px] font-mono font-semibold text-emerald-700">500+ Names</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Islamic Baby Names Finder</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Browse authentic boy, girl, and unisex Muslim names with Urdu Nastaliq &amp; Arabic script, detailed meanings, and parent name combiner.
            </p>
          </button>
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
          <button
            type="button"
            onClick={() => onNavigate('/gpa-calculator')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <GraduationCap className="h-5 w-5 text-red-600" />
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-red-600">GPA &amp; CGPA Calculator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Compute semester GPA, cumulative CGPA, HEC 4.0 or 5.0 scales, percentage marks conversion, and target CGPA planner.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/land-area-converter')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <Map className="h-5 w-5 text-emerald-700" />
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">Marla, Kanal &amp; Land Converter</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Convert Marla, Kanal, Acre, Sq Ft, and Bigha with 272.25 vs 225 sq ft housing society toggles and total plot cost estimation.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/gold-calculator')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-amber-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <Coins className="h-5 w-5 text-amber-600" />
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-amber-700">Gold Rate &amp; Tola Calculator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Convert Tola, Masha, Ratti, Grams, and Troy Ounce and estimate 24K, 22K, 21K, and 18K jewellery bills including wastage.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/image-converter')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <FileImage className="h-5 w-5 text-red-600" />
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-red-600">Private Image Converter</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Batch convert JPG, PNG, WebP, AVIF, SVG, and iPhone HEIC locally via HTML5 Canvas with zero server uploads.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/qr-code-generator')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <QrCode className="h-5 w-5 text-slate-900" />
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-red-600">QR Code Generator &amp; Scanner</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Design branded PNG/SVG QR codes for Wi-Fi, WhatsApp, URLs, and vCards, or scan QR codes directly in your browser.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/youtube-player')}
            className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group space-y-2"
          >
            <Tv className="h-5 w-5 text-red-600" />
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-red-600">Distraction-Free Video Player</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Watch educational tutorials and lectures via YouTube&apos;s official privacy-enhanced embed without sidebar recommendations.
            </p>
          </button>
        </div>
      </section>

      {/* Section 3: Authorized Media & Creator Workflow */}
      <div className="max-w-5xl mx-auto px-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-red-600">
              Creator Archival &amp; Optimization
            </p>
            <h2 className="text-xl font-extrabold text-slate-900">
              Browser Video Editing, Captions, Thumbnails &amp; SEO Tags
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Optimize your own footage with our client-side Video Compressor, Trimmer, Merger, and Metadata Inspector, extract SRT captions, generate multilingual YouTube SEO tags, or archive Creative Commons and authorized links in standard H.264/AAC MP4.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/youtube-tag-generator')}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              <Tag className="h-3.5 w-3.5" />
              <span>SEO Tag Generator</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/video-compressor')}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              <Film className="h-3.5 w-3.5" />
              <span>Compress Video</span>
            </button>
          </div>
        </div>
      </div>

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
            Explore All 40+ Free Browser Tools
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Direct access to calculators, converters, creator utilities, and technical media inspectors.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('/zakat-calculator')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">💰</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Zakat Calculator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Silver &amp; Gold Nisab (PKR)</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/wirasat-calculator')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">⚖️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Wirasat Calculator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Hanafi Inheritance Shares</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/ramadan-timetable')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🌙</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Ramadan Timetable</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Sehri &amp; Iftar Schedule</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/prayer-times')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🕌</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Prayer Times &amp; Qibla</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Salah, countdown &amp; Qibla</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/hijri-date-converter')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🗓️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Hijri Date Converter</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Hijri, Gregorian &amp; Desi</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/islamic-baby-names')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">👶</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Islamic Baby Names</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">500+ Urdu &amp; Arabic Names</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/gpa-calculator')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🎓</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">GPA &amp; CGPA Calculator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">4.0, 5.0 &amp; Marks Scale</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/land-area-converter')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🗺️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-700">Land Area Converter</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Marla, Kanal, Acre &amp; PKR</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/gold-calculator')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-amber-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🪙</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-amber-700">Gold Rate Calculator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Tola, Gram &amp; Jewellery</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/age-calculator')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🎂</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">Age Calculator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Exact, Hijri &amp; Bikrami</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/qr-code-generator')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">📱</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">QR Code Generator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">PNG, SVG, Logo &amp; Scanner</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/image-converter')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🖼️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">Image Converter</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">HEIC, WebP, PNG &amp; JPG</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/video-converter')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🔄</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">Video Converter</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">MP4, WebM, MOV, MKV</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/video-compressor')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🗜️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">Video Compressor</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Reduce file size locally</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/video-trimmer')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">✂️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">Video Trimmer</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Cut &amp; trim clips</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/video-to-gif')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🎞️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">Video to GIF</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Animated GIF maker</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/youtube-thumbnail-downloader')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">📸</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">YouTube Thumbnails</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Maxres 1280×720 HD JPG</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/youtube-tag-generator')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🏷️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">YouTube Tag Generator</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">SEO Tags, Hashtags &amp; Titles</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/video-captions-downloader')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🌐</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-emerald-600">Captions &amp; Subtitles</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">SRT, VTT, TXT export</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/video-script-transcript-downloader')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-violet-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">📝</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-violet-600">Script &amp; Transcript</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Spoken video text</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/youtube-video-downloader')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🎬</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">YouTube Archive Tool</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Authorized HD MP4 &amp; MP3</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/tiktok-video-downloader')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-cyan-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">✨</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-cyan-700">TikTok Creator Saver</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Authorized HD MP4 Backup</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/blog')}
            className="p-4 rounded-xl bg-white border border-slate-200 hover:border-slate-400 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">📚</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-slate-900">Knowledge Hub</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">{BLOG_POSTS.length} Original Guides</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/tools')}
            className="p-4 rounded-xl bg-red-50/70 border border-red-200 hover:border-red-300 hover:shadow-sm text-left transition-all cursor-pointer group"
          >
            <span className="text-lg" aria-hidden="true">🛠️</span>
            <h3 className="text-xs font-bold text-slate-900 mt-2 group-hover:text-red-600">All 40+ Tools</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Complete Directory</p>
          </button>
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

          <button
            type="button"
            onClick={() => onNavigate('/blog')}
            className="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
          >
            <span>View all {BLOG_POSTS.length} articles</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BLOG_POSTS.slice(0, 3).map((post) => (
            <article
              key={post.slug}
              onClick={() => onNavigate(`/blog/${post.slug}`)}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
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
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
