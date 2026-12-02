import React from 'react';
import { CheckCircle2, Globe, Smartphone, Laptop, Calculator, FileVideo } from 'lucide-react';
import { HIDE_SOCIAL_TOOLS_FOR_ADSENSE_REVIEW } from '../config/crawlerVisibility';

export const SeoContentSection: React.FC = () => {
  return (
    <section className="mt-16 pt-12 border-t border-slate-200 max-w-5xl mx-auto px-4 text-slate-700">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Practical Browser Utilities for Everyday Life &amp; Creators
        </h2>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed font-normal">
          YouTikTools combines Pakistan-focused financial and Islamic calculators with privacy-first image conversion, video compression, QR utilities, and authorized creator SEO tools.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs sm:text-sm leading-relaxed">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-base">
            <Calculator className="h-5 w-5" />
            <h3>Islamic, Property &amp; Academic Calculators</h3>
          </div>

          <p>
            Calculate annual 2.5% Zakat using live silver or gold Nisab thresholds, compute Sunni Hanafi Wirasat inheritance shares with funeral, debt, Wasiyyat, Awl, and Radd checks, or check 30-day Sehri and Iftar Ramadan schedules tailored to Pakistani cities.
          </p>

          <p>
            Everyday tools also include two-way Hijri, Gregorian, and Desi (Bikrami) calendar conversions, Marla-to-Sq-Ft conversions (supporting both 272.25 and 225 sq ft standards), Tola-to-Gram jewellery pricing, exact NADRA/FPSC age calculations, and university GPA/CGPA planning.
          </p>

          <ul className="space-y-2 pt-2 border-t border-slate-100 font-medium text-slate-800 text-xs">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Worked breakdowns with clear formulas and downloadable/printable outputs</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Local browser memory for preferred city settings and metal rates</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Paired with 105 original step-by-step educational guides in our Knowledge Hub</span>
            </li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-red-600 font-bold text-base">
            <FileVideo className="h-5 w-5" />
            <h3>Browser Media, QR, OCR &amp; Creator SEO Suite</h3>
          </div>

          <p>
            Convert HEIC, WebP, AVIF, PNG, JPG, and ICO images locally without sending private documents to external servers. Create 300 DPI passport and CNIC photo sheets, extract Urdu and English text from screenshots via browser OCR, convert audio tracks cleanly, or shrink large MP4 clips for WhatsApp and email.
          </p>

          <p>
            {HIDE_SOCIAL_TOOLS_FOR_ADSENSE_REVIEW
              ? 'Businesses, students, and designers can also generate Wi-Fi, WhatsApp, and vCard QR codes with contrast checks, trim audio tracks on a visual waveform, convert MP4/WebM clips, and check video resolution or bitrate specs.'
              : 'Creators and small businesses can also generate Wi-Fi, WhatsApp, and vCard QR codes with contrast checks, watch educational lectures in a distraction-free YouTube player, export captions for study notes, and plan video tags under 500 characters.'}
          </p>

          <ul className="space-y-2 pt-2 border-t border-slate-100 font-medium text-slate-800 text-xs">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-red-600 shrink-0" />
              <span>Client-side HTML5 Canvas, Web Audio &amp; OCR APIs keep local files on your device</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-red-600 shrink-0" />
              <span>
                {HIDE_SOCIAL_TOOLS_FOR_ADSENSE_REVIEW
                  ? 'Zero uploads or hidden accounts for browser document, audio & video tools'
                  : 'Strict responsible-use & DMCA compliance for authorized URL workflows'}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-red-600 shrink-0" />
              <span>Responsive design tested across desktop browsers, iOS, and Android</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-8 bg-slate-100/80 border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Globe className="h-4 w-4 text-slate-700" />
              <span>Editorial Curation &amp; Cross-Platform Standards</span>
            </h4>
            <p className="mt-1 text-xs text-slate-600 max-w-2xl leading-relaxed">
              Every calculator, bill estimator, and Knowledge Hub guide is maintained by the YouTikTools editorial and engineering team with transparent config formulas, update dates, and zero account walls across Windows, macOS, iOS Safari, and Android Chrome.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 text-xs font-semibold text-slate-700">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs">
              <Laptop className="h-4 w-4 text-slate-800" />
              <span>Desktop &amp; Laptop</span>
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-xs">
              <Smartphone className="h-4 w-4 text-slate-800" />
              <span>iOS &amp; Android</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
