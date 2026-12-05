import React from 'react';
import { FileText, ChevronRight } from 'lucide-react';

interface TermsOfServicePageProps {
  onNavigate: (path: string) => void;
}

export const TermsOfServicePage: React.FC<TermsOfServicePageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto px-4 py-6 sm:py-8 text-slate-700 text-xs sm:text-sm leading-relaxed">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
        <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }} className="hover:text-slate-900 hover:underline cursor-pointer">
          Home
        </a>
        <ChevronRight className="h-3 w-3 text-slate-400" />
        <span className="text-slate-900 font-semibold">Terms of Service</span>
      </nav>

      <header className="space-y-2 border-b border-slate-200 pb-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5" />
          <span>Last Updated: November 2026</span>
        </p>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          Terms of Service
        </h1>
        <p className="text-slate-600">
          Please review these terms carefully before using the YouTikTools website, calculators, guides, and browser media utilities.
        </p>
      </header>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">1. Acceptance of Terms</h2>
        <p>
          By accessing or using YouTikTools (&quot;the Service&quot;, located at youtiktools.com), you agree to comply with these Terms of Service and our{' '}
          <a href="/privacy-policy" onClick={(e) => { e.preventDefault(); onNavigate('/privacy-policy'); }} className="text-red-600 font-semibold hover:underline cursor-pointer">
            Privacy Policy
          </a>. If you do not agree with these terms, please discontinue use of the website.
        </p>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">2. Informational Calculators &amp; Educational Content</h2>
        <p>
          Our Zakat, Wirasat inheritance, Ramadan timetable, Salah, Hijri date, GPA/CGPA, land area, and gold calculators—together with Knowledge Hub articles—are provided strictly as informational and educational aids. Before making binding legal, financial, academic, or religious decisions, verify figures with your university registrar, licensed surveyor, tax advisor, or a qualified Islamic scholar.
        </p>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">3. Acceptable Use of Media &amp; Creator Tools</h2>
        <p>
          YouTikTools media utilities are intended for personal backups of media you own, Creative Commons and public-domain content, accessibility caption workflows, and authorized content creation. You represent and warrant that you hold all necessary rights or permission for any media file or URL you submit or process.
        </p>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">4. Prohibited Activities &amp; DRM Restrictions</h2>
        <p>
          You agree NOT to use YouTikTools to:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
          <li>Attempt to circumvent Digital Rights Management (DRM), encryption, paywalls, or subscriber-only access controls.</li>
          <li>Infringe copyrights, trademarks, or privacy rights belonging to any third party.</li>
          <li>Run automated scrapers, denial-of-service scripts, or abusive request floods against our API endpoints.</li>
          <li>Upload malicious payloads or disrupt browser service availability for other users.</li>
        </ul>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">5. Independent Third-Party Status &amp; Warranties</h2>
        <p>
          YouTikTools is an independent service and is not affiliated with, endorsed by, or sponsored by Google LLC, YouTube, Meta Platforms Inc., or ByteDance Ltd. All services are provided &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; without express or implied warranties of uninterrupted uptime or fitness for a particular commercial purpose.
        </p>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">6. Contact &amp; Legal Inquiries</h2>
        <p>
          For questions regarding these Terms of Service, please contact our team:
        </p>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800">
          Email: <a href="mailto:support@youtiktools.com" className="text-red-700 hover:underline">support@youtiktools.com</a> · Subject: Terms of Service Inquiry
        </div>
      </section>
    </div>
  );
};
