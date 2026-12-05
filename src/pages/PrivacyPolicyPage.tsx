import React from 'react';
import { ShieldCheck, ChevronRight } from 'lucide-react';

interface PrivacyPolicyPageProps {
  onNavigate: (path: string) => void;
}

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto px-4 py-6 sm:py-8 text-slate-700 text-xs sm:text-sm leading-relaxed">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
        <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }} className="hover:text-slate-900 hover:underline cursor-pointer">
          Home
        </a>
        <ChevronRight className="h-3 w-3 text-slate-400" />
        <span className="text-slate-900 font-semibold">Privacy Policy</span>
      </nav>

      <header className="space-y-2 border-b border-slate-200 pb-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Last Updated: November 2026</span>
        </p>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-slate-600">
          How YouTikTools safeguards your privacy across calculators, browser-based image and media tools, local preferences, and advertising cookies.
        </p>
      </header>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">1. Overview &amp; No-Account Architecture</h2>
        <p>
          YouTikTools (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) provides free online calculators, educational guides, QR &amp; image converters, and authorized media tools. You do not need to register an account, log in, or submit financial credentials to use any tool on youtiktools.com.
        </p>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">2. Calculator Inputs &amp; Browser LocalStorage</h2>
        <p>
          All numerical inputs entered into our Zakat Calculator, Wirasat Calculator, GPA &amp; CGPA Calculator, Land Area Converter, Gold Calculator, Age Calculator, and Hijri Converter are calculated locally in your browser:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
          <li><strong>No Financial Data Transmission:</strong> Asset values, estate amounts, gold weights, and grades never leave your device.</li>
          <li><strong>Optional Local Persistence:</strong> Certain conveniences (such as last-entered gold/silver prices, Ramadan city &amp; calculation method settings, shortlisted Islamic baby names, and recent activity history) are stored exclusively in your browser&apos;s <code>localStorage</code> and can be cleared anytime from your browser settings or our History panel.</li>
          <li><strong>Optional Geolocation:</strong> Prayer Times and Ramadan Timetable only request browser GPS coordinates if you explicitly click &quot;Use My Location,&quot; and coordinates are used solely to compute local solar timings.</li>
        </ul>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">3. Client-Side Image, QR &amp; Media Processing</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
          <li><strong>In-Browser Canvas &amp; Video APIs:</strong> Image conversion (JPG, PNG, WebP, AVIF, HEIC), QR generation/scanning, frame capture, and metadata inspection execute directly in browser memory—files are not uploaded to remote servers.</li>
          <li><strong>Transient Server Requests:</strong> When optional server-assisted creator tools (such as YouTube Tag Generator prompts or authorized URL inspection) are invoked via <code>/api/*</code>, inputs are processed transiently to return your response and are not archived or used to build user profiles.</li>
          <li><strong>Contact Submissions:</strong> Details submitted through the Contact page (name, email, message) are used strictly to respond to your support or DMCA inquiry.</li>
        </ul>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">4. Cookies, Google AdSense &amp; Third-Party Services</h2>
        <p>
          Third-party vendors, including Google AdSense, use cookies to serve ads based on a user&apos;s prior visits to this website or other websites:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
          <li>Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visit to your site and/or other sites on the Internet.</li>
          <li>You may opt out of personalized advertising by visiting <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Google Ads Settings</a> or <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">AboutAds.info</a>.</li>
          <li>Consent preferences shown in our Cookie Consent banner are remembered locally in your browser.</li>
        </ul>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">5. Your Rights (GDPR &amp; CCPA) &amp; Contact</h2>
        <p>
          Under GDPR and CCPA, you have the right to know what limited technical or contact data may be processed and to request deletion of any correspondence you sent us. For privacy inquiries, write to:
        </p>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800">
          Email: <a href="mailto:privacy@youtiktools.com" className="text-red-700 hover:underline">privacy@youtiktools.com</a> · Support: <a href="mailto:support@youtiktools.com" className="text-red-700 hover:underline">support@youtiktools.com</a>
        </div>
      </section>
    </div>
  );
};
