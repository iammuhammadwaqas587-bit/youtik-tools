import React from 'react';
import { CombinedLogo } from '../components/CombinedLogo';
import { ShieldCheck, Zap, Cpu, ChevronRight, BookOpen, Calculator, CheckCircle2 } from 'lucide-react';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto px-4 py-6 sm:py-8 text-slate-700 text-xs sm:text-sm leading-relaxed">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
        <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }} className="hover:text-slate-900 hover:underline cursor-pointer">
          Home
        </a>
        <ChevronRight className="h-3 w-3 text-slate-400" />
        <span className="text-slate-900 font-semibold">About YouTikTools</span>
      </nav>

      <header className="space-y-3 border-b border-slate-200 pb-6 text-center max-w-2xl mx-auto">
        <div className="mx-auto flex items-center justify-center mb-2">
          <CombinedLogo size={48} />
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          About YouTikTools
        </h1>
        <p className="text-slate-600">
          An independent web utility suite built around transparent calculations, browser-local privacy, and practical guides for everyday academic, Islamic, financial, and creator workflows.
        </p>
      </header>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">What We Build</h2>
        <p>
          YouTikTools brings over 40 free, browser-accessible tools together in one clean workspace—removing the sign-up walls, bloated downloads, and opaque formulas common across single-purpose utility sites.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <Calculator className="h-4 w-4 text-emerald-600" />
              <span>Islamic &amp; Daily Calculators</span>
            </span>
            <p className="text-xs text-slate-600">
              Zakat (52.5/7.5 tola Nisab), Sunni Hanafi Wirasat shares, Karachi Ramadan Sehri/Iftar tables, Salah &amp; Qibla bearings, Hijri/Bikrami date conversion, HEC GPA/CGPA, and Marla land math.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-blue-600" />
              <span>Client-Side File Tools</span>
            </span>
            <p className="text-xs text-slate-600">
              HTML5 Canvas image conversion (JPG, PNG, WebP, AVIF, HEIC), branded PNG/SVG QR generation, and browser-assisted video trimming, compression, frame capture, and bitrate planning.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-red-600" />
              <span>Creator &amp; Learning Guides</span>
            </span>
            <p className="text-xs text-slate-600">
              Multilingual YouTube SEO tag helpers, SRT caption tools, distraction-free study player, and our editorial Knowledge Hub with step-by-step tutorials.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <h2 className="text-base sm:text-lg font-bold text-slate-900">Calculation &amp; Editorial Standards</h2>
        </div>
        <p>
          All calculators and Knowledge Hub articles are maintained by the <strong>YouTikTools Team</strong> with clear, auditable references:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
          <li><strong>Islamic Calculations:</strong> Prayer times and Ramadan schedules follow the University of Islamic Sciences, Karachi calculation profile and Hanafi Asr school by default. Zakat implements both 52.5 tola silver and 7.5 tola gold Nisab standards (1 tola = 11.664 g), and Wirasat follows Sunni Hanafi <em>Al-Sirajiyyah</em> distribution, blocking (<em>Hijab</em>), <em>Umariyyatayn</em>, <em>Awl</em>, and <em>Radd</em> rules.</li>
          <li><strong>Regional Measurement Standards:</strong> Land area tools distinguish between Pakistan&apos;s standard 272.25 sq ft Marla and private housing society 225 sq ft Marlas, while gold tools preserve 12 Masha / 96 Ratti bullion conversions and purity ratios.</li>
          <li><strong>Privacy-First Media Architecture:</strong> Image format conversion, QR generation, and technical inspection run locally inside your browser session so private files never leave your device.</li>
          <li><strong>Continuous Curation:</strong> Every article carries clear publish and update timestamps and links directly to matching interactive tools so readers can test numbers hands-on.</li>
        </ul>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">Independent Platform Statement</h2>
        <p>
          YouTikTools is an independent software and educational publishing website. We are not affiliated with, authorized by, sponsored by, or endorsed by Google LLC, YouTube, Meta Platforms Inc. (Facebook, Instagram), or ByteDance Ltd. (TikTok).
        </p>
        <p>
          Our media utilities are designed solely for personal backups of your own uploads, Creative Commons educational materials, accessibility captioning, and authorized creator workflows. Need help or want to report a bug? Visit our{' '}
          <a href="/contact" onClick={(e) => { e.preventDefault(); onNavigate('/contact'); }} className="text-red-600 font-semibold hover:underline cursor-pointer">
            Contact &amp; Support page
          </a>
          {' '}or explore our{' '}
          <a href="/blog" onClick={(e) => { e.preventDefault(); onNavigate('/blog'); }} className="text-red-600 font-semibold hover:underline cursor-pointer">
            Knowledge Hub
          </a>.
        </p>
      </section>
    </div>
  );
};
