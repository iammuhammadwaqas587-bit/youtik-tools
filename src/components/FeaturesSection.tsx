import React from 'react';
import { ShieldCheck, Calculator, SlidersHorizontal } from 'lucide-react';

export const FeaturesSection: React.FC = () => {
  return (
    <section className="mt-16 pt-12 border-t border-slate-200/80 max-w-5xl mx-auto px-4">
      <div className="text-center max-w-xl mx-auto mb-10">
        <h3 className="text-xl font-bold text-slate-900 tracking-tight">
          Built for Accuracy, Privacy &amp; Speed
        </h3>
        <p className="text-xs text-slate-600 mt-2">
          No account registration, no forced software installs, and client-side processing wherever your browser handles files directly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-all">
          <div className="h-10 w-10 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mb-3">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h4 className="text-sm font-bold text-slate-900">Client-Side Browser Privacy</h4>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
            Image conversions, QR generation, video trimming, frame capture, and financial calculations run directly inside your browser memory.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-all">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mb-3">
            <Calculator className="h-5 w-5" />
          </div>
          <h4 className="text-sm font-bold text-slate-900">Transparent Formulas &amp; Rules</h4>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
            Every Zakat, Wirasat, Ramadan, Land Area, and GPA tool clearly documents its methodology—such as 52.5 tola silver Nisab, Hanafi rules, and 272.25 vs 225 sq ft Marla.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-all">
          <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mb-3">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <h4 className="text-sm font-bold text-slate-900">Standard Media Compatibility</h4>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
            Export universally playable H.264/AAC MP4 clips, WebP/PNG/JPG photos, SRT/VTT captions, and crisp SVG/PNG QR codes for mobile and desktop.
          </p>
        </div>
      </div>
    </section>
  );
};
