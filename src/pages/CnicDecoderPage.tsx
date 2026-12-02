import React, { useState, useMemo } from 'react';
import { ToolLayout, RelatedToolItem } from '../components/ToolLayout';
import { TOOLS_SEO_9 } from '../data/toolsSeo9';
import {
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check,
  RotateCcw,
  Sun,
  Moon,
  Lock,
  Info,
} from 'lucide-react';

interface CnicDecoderPageProps {
  onNavigate: (path: string) => void;
}

const PROVINCE_PREFIX_MAP: Record<string, string> = {
  '1': 'Khyber Pakhtunkhwa (KP)',
  '2': 'FATA / Former Tribal Areas',
  '3': 'Punjab',
  '4': 'Sindh',
  '5': 'Balochistan',
  '6': 'Islamabad Capital Territory (ICT)',
  '7': 'Gilgit-Baltistan / Azad Jammu & Kashmir',
};

function formatCnicDigits(digitsOnly: string): string {
  const clean = digitsOnly.slice(0, 13);
  if (clean.length <= 5) return clean;
  if (clean.length <= 12) return `${clean.slice(0, 5)}-${clean.slice(5)}`;
  return `${clean.slice(0, 5)}-${clean.slice(5, 12)}-${clean.slice(12, 13)}`;
}

export const CnicDecoderPage: React.FC<CnicDecoderPageProps> = ({ onNavigate }) => {
  const seo = TOOLS_SEO_9['/cnic-decoder'];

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

  // Never stored in localStorage, cookies, URL, or analytics
  const [rawInput, setRawInput] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const digitsOnly = useMemo(() => rawInput.replace(/\D/g, ''), [rawInput]);
  const isCompleteValidFormat = digitsOnly.length === 13;

  const decoded = useMemo(() => {
    if (!isCompleteValidFormat) return null;
    const areaCode = digitsOnly.slice(0, 5);
    const familySerial = digitsOnly.slice(5, 12);
    const genderDigit = digitsOnly.slice(12, 13);
    const firstDigit = areaCode[0];
    const genderNum = Number(genderDigit);
    const likelyProvince =
      PROVINCE_PREFIX_MAP[firstDigit] || `Unassigned / Other Prefix (${firstDigit})`;
    const genderLabel = genderNum % 2 === 1 ? 'Male (odd digit)' : 'Female (even digit)';

    return {
      formatted: `${areaCode}-${familySerial}-${genderDigit}`,
      areaCode,
      familySerial,
      genderDigit,
      firstDigit,
      likelyProvince,
      genderLabel,
    };
  }, [digitsOnly, isCompleteValidFormat]);

  const handleInputChange = (val: string) => {
    const cleanDigits = val.replace(/\D/g, '').slice(0, 13);
    setRawInput(formatCnicDigits(cleanDigits));
  };

  const handleReset = () => {
    setRawInput('');
    setCopied(false);
  };

  const handleCopyFormatted = async () => {
    if (!decoded) return;
    try {
      await navigator.clipboard.writeText(decoded.formatted);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permissions error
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
      name: 'Age Calculator',
      path: '/age-calculator',
      description: 'Calculate exact age in years, months, days, Hijri & Bikrami dates.',
      icon: '🎂',
    },
    {
      name: 'Passport / CNIC Photo Maker',
      path: '/passport-photo-maker',
      description: 'Crop ID photos with eye-line guide, background removal & 300 DPI sheets.',
      icon: '📷',
    },
    {
      name: 'Image to Text (OCR)',
      path: '/image-to-text',
      description: 'Extract English, Urdu, Arabic & Hindi text from images or PDFs offline.',
      icon: '📝',
    },
  ];

  return (
    <ToolLayout
      title={seo.h1}
      badgeText="100% Browser-Only · Zero Storage"
      badgeIcon={<Lock className="h-3.5 w-3.5 text-emerald-600" />}
      description="Inspect the 13-digit Pakistan CNIC number format privately in your browser to see the 5-digit area prefix, 7-digit family/serial number, likely region, and male/female digit."
      howItWorks={{
        heading: 'How Pakistan’s 13-Digit CNIC Number Is Structured',
        text: 'A standard Computerized National Identity Card (CNIC) number consists of three hyphenated blocks (XXXXX-XXXXXXX-X). Only high-level numbering structure can be read from those digits.',
        steps: [
          {
            number: 1,
            title: 'Enter 13 Digits (With or Without Dashes)',
            description:
              'Type or paste any 13-digit format sample—the field strips non-digits and groups it cleanly as 12345-1234567-1.',
          },
          {
            number: 2,
            title: 'Inspect Three Structural Parts',
            description:
              'See the 5-digit regional/area code, 7-digit family/serial block, and final odd/even gender digit.',
          },
          {
            number: 3,
            title: 'Stay Safe With CNIC Copies',
            description:
              'Nothing is saved or sent anywhere. Follow the CNIC safety tips below before sharing any physical copy.',
          },
        ],
      }}
      tips={[
        'Never post photos of your CNIC, passport, or driver’s license on social media or public WhatsApp groups.',
        'When handing over a paper copy, write "For [purpose] only" with the current date across a blank margin or corner.',
        'Remember: a 13-digit structure check does NOT verify if a CNIC is real or officially issued.',
      ]}
      faqs={seo.faqs}
      relatedTools={relatedTools}
      relatedHeading="Related Tools"
      relatedSubheading="Explore companion identity photo, OCR document scanning, and age tools."
      onNavigate={onNavigate}
      showResponsibleUse={false}
      toolPath="/cnic-decoder"
    >
      <div className={`rounded-2xl border p-3.5 sm:p-6 space-y-5 transition-colors ${shellSurface}`}>
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <span>Zero Storage · Runs Strictly in Memory</span>
          </div>
          <div className="flex items-center gap-2">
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

        {/* Privacy & Non-Impersonation Notice */}
        <div
          role="note"
          className={`rounded-xl border p-3.5 text-xs leading-relaxed flex items-start gap-2.5 ${
            isDarkTheme
              ? 'bg-amber-950/45 border-amber-700 text-amber-100'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Educational Notice:</strong> Do not share CNIC numbers publicly. This tool is
            for learning how the number is structured and must not be used to impersonate or harass
            anyone. Processing happens in your browser—nothing is stored, logged, or sent anywhere.
          </p>
        </div>

        {/* CNIC Input Card */}
        <section className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${cardSurface}`}>
          <div>
            <label htmlFor="cnic-number-input" className="block text-xs font-bold mb-1.5">
              Enter 13-Digit CNIC Number (dashes added automatically)
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="cnic-number-input"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                spellCheck={false}
                value={rawInput}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="e.g. 35202-1234567-1"
                maxLength={15}
                className={`flex-1 min-w-0 h-12 px-4 rounded-xl border text-base sm:text-lg font-mono font-extrabold tracking-wider tabular-nums ${inputSurface} ${focusRing}`}
              />
              {decoded && (
                <button
                  type="button"
                  onClick={handleCopyFormatted}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 h-12 rounded-xl text-xs font-bold cursor-pointer shrink-0 ${
                    copied ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-white dark:bg-red-600'
                  } ${focusRing}`}
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? 'Copied!' : 'Copy Formatted'}</span>
                </button>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className={subtleText}>
                Digits entered: <strong>{digitsOnly.length} / 13</strong>
              </span>
              {digitsOnly.length > 0 && !isCompleteValidFormat && (
                <span role="alert" className="font-semibold text-amber-600 dark:text-amber-400">
                  Enter all 13 digits to check structure ({13 - digitsOnly.length} remaining).
                </span>
              )}
              {isCompleteValidFormat && (
                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                  Valid 13-digit CNIC format (format check only — does not verify issuance)
                </span>
              )}
            </div>
          </div>

          {/* Colored 3-Part Explanation Diagram */}
          <div className={`rounded-xl border p-4 space-y-3 ${subSurface}`}>
            <h2 className="text-xs font-extrabold uppercase tracking-wider">
              3-Part CNIC Structure Diagram
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 font-mono text-base sm:text-xl font-extrabold py-2">
              <div className="px-3 py-2 rounded-xl bg-blue-600 text-white text-center">
                <div>{decoded ? decoded.areaCode : '12345'}</div>
                <div className="text-[10px] font-sans font-semibold opacity-90">
                  5-Digit Area Code
                </div>
              </div>
              <span className={subtleText}>–</span>
              <div className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-center">
                <div>{decoded ? decoded.familySerial : '1234567'}</div>
                <div className="text-[10px] font-sans font-semibold opacity-90">
                  7-Digit Family/Serial
                </div>
              </div>
              <span className={subtleText}>–</span>
              <div className="px-3 py-2 rounded-xl bg-amber-600 text-white text-center">
                <div>{decoded ? decoded.genderDigit : '1'}</div>
                <div className="text-[10px] font-sans font-semibold opacity-90">
                  1-Digit Gender
                </div>
              </div>
            </div>
          </div>

          {/* Decoded Structural Output */}
          {decoded && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className={`p-3.5 rounded-xl border ${subSurface}`}>
                <div className={`text-[11px] font-bold uppercase tracking-wider ${subtleText}`}>
                  Likely Province / Region (Approximate)
                </div>
                <div className="text-sm font-extrabold mt-1 text-blue-700 dark:text-blue-400">
                  {decoded.likelyProvince}
                </div>
                <p className={`text-[11px] mt-1 ${mutedText}`}>
                  Based on first digit <strong>{decoded.firstDigit}</strong> as commonly documented.
                </p>
              </div>

              <div className={`p-3.5 rounded-xl border ${subSurface}`}>
                <div className={`text-[11px] font-bold uppercase tracking-wider ${subtleText}`}>
                  Family / Registry Serial
                </div>
                <div className="text-sm font-extrabold font-mono mt-1 text-emerald-700 dark:text-emerald-400">
                  {decoded.familySerial}
                </div>
                <p className={`text-[11px] mt-1 ${mutedText}`}>
                  7-digit serial assigned inside the {decoded.areaCode} area prefix.
                </p>
              </div>

              <div className={`p-3.5 rounded-xl border ${subSurface}`}>
                <div className={`text-[11px] font-bold uppercase tracking-wider ${subtleText}`}>
                  Gender Indicator
                </div>
                <div className="text-sm font-extrabold mt-1 text-amber-700 dark:text-amber-400">
                  {decoded.genderLabel}
                </div>
                <p className={`text-[11px] mt-1 ${mutedText}`}>
                  Last digit <strong>{decoded.genderDigit}</strong> (odd = male, even = female).
                </p>
              </div>
            </div>
          )}
        </section>

        {/* What CNIC Does NOT Reveal + Safety Tips */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`rounded-2xl border p-4 space-y-2 text-xs leading-relaxed ${cardSurface}`}>
            <div className="flex items-center gap-2 font-extrabold text-sm">
              <Info className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
              <h2>What the CNIC Number Does NOT Reveal</h2>
            </div>
            <p className={mutedText}>
              A CNIC number does <strong>not</strong> reveal your date of birth, exact age, home
              address, phone number, or personal identity, and checking 13 digits here does{' '}
              <strong>not</strong> verify whether a CNIC is real or officially issued.
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 space-y-2 text-xs leading-relaxed ${
              isDarkTheme
                ? 'bg-emerald-950/35 border-emerald-800 text-emerald-100'
                : 'bg-emerald-50 border-emerald-200 text-emerald-950'
            }`}
          >
            <div className="flex items-center gap-2 font-extrabold text-sm">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <h2>CNIC Safety Tips</h2>
            </div>
            <ul className="list-disc pl-4 space-y-1">
              <li>Never share photos of your CNIC on social media, forums, or public chats.</li>
              <li>
                Write <em>&quot;For [purpose] only&quot;</em> with today&apos;s date across any
                photocopy you hand over to an office or vendor.
              </li>
              <li>Mask or omit unnecessary personal details whenever verification does not require them.</li>
            </ul>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
