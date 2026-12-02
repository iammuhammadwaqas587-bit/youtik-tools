import React, { useState, useEffect, useMemo } from 'react';
import { ToolLayout, RelatedToolItem } from '../components/ToolLayout';
import { LESCO_PORTAL, OTHER_DISCO_LINKS } from '../data/bill-links';
import { LESCO_BILL_FAQ } from '../data/lescoBillSeo';
import {
  Zap,
  ExternalLink,
  Copy,
  Check,
  BookmarkPlus,
  Pencil,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Sun,
  Moon,
  AlertTriangle,
  FileText,
  CreditCard,
  Search,
  HelpCircle,
} from 'lucide-react';

interface LescoBillCheckPageProps {
  onNavigate: (path: string) => void;
}

interface SavedReferenceEntry {
  id: string;
  nickname: string;
  reference: string;
  updatedAt: number;
}

const SAVED_REFS_STORAGE_KEY = 'youtiktools_lesco_saved_refs_v1';

/**
 * Formats standard LESCO-style references (up to 14 digits + optional 1 check letter)
 * as "XX XXXXX XXXXXXX L", e.g. "01 12345 1234567 U".
 * If the user enters any other pattern (letters, dashes, extra digits), it is returned
 * unmodified so every user input is accepted without restriction.
 */
function formatReferenceDisplay(raw: string): string {
  const compact = raw.replace(/\s+/g, '');
  if (!compact) return '';
  if (!/^\d{1,14}[a-zA-Z]?$/.test(compact)) {
    return raw;
  }

  const trailingLetterMatch = compact.match(/^(\d+)([a-zA-Z])$/);
  const digits = trailingLetterMatch ? trailingLetterMatch[1] : compact;
  const letter = trailingLetterMatch ? trailingLetterMatch[2].toUpperCase() : '';

  const parts: string[] = [];
  if (digits.length > 0) parts.push(digits.slice(0, 2));
  if (digits.length > 2) parts.push(digits.slice(2, 7));
  if (digits.length > 7) parts.push(digits.slice(7, 14));
  if (letter) parts.push(letter);

  return parts.join(' ');
}

function normalizeForClipboard(raw: string): string {
  const compact = raw.replace(/\s+/g, '');
  if (/^\d{1,14}[a-zA-Z]?$/.test(compact)) {
    return compact.toUpperCase();
  }
  return raw.trim();
}

export const LescoBillCheckPage: React.FC<LescoBillCheckPageProps> = ({ onNavigate }) => {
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

  // Reference number helper state (browser-only, never transmitted)
  const [referenceInput, setReferenceInput] = useState<string>('');
  const [nicknameInput, setNicknameInput] = useState<string>('');
  const [savedRefs, setSavedRefs] = useState<SavedReferenceEntry[]>(() => {
    try {
      const raw =
        typeof window !== 'undefined'
          ? window.localStorage?.getItem(SAVED_REFS_STORAGE_KEY)
          : null;
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Inline edit state for saved items
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNickname, setEditNickname] = useState<string>('');
  const [editReference, setEditReference] = useState<string>('');

  // Clipboard & helper feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [helperNotice, setHelperNotice] = useState<string | null>(null);

  // Iframe loading & 6-second fallback timer state
  const [iframeLoaded, setIframeLoaded] = useState<boolean>(false);
  const [fallbackProminent, setFallbackProminent] = useState<boolean>(false);
  const [iframeRefreshKey, setIframeRefreshKey] = useState<number>(0);

  // Persist saved reference numbers strictly in browser localStorage
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(SAVED_REFS_STORAGE_KEY, JSON.stringify(savedRefs));
      }
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [savedRefs]);

  // 6-second timer: if iframe has not fired load event, promote fallback message cleanly
  useEffect(() => {
    if (iframeLoaded) {
      setFallbackProminent(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setFallbackProminent(true);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [iframeLoaded, iframeRefreshKey]);

  const clipboardValue = useMemo(() => normalizeForClipboard(referenceInput), [referenceInput]);

  const handleReferenceChange = (nextRaw: string) => {
    // Allow easy backspacing if the user just removed a character before a space
    const isDeleting = nextRaw.length < referenceInput.length;
    if (isDeleting && referenceInput.endsWith(' ') && !nextRaw.endsWith(' ')) {
      setReferenceInput(nextRaw);
      return;
    }
    setReferenceInput(formatReferenceDisplay(nextRaw));
    if (helperNotice) setHelperNotice(null);
  };

  const handleCopyText = async (text: string, id: string) => {
    if (!text) {
      setHelperNotice('Enter a reference number first before copying.');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      setHelperNotice('Clipboard permission unavailable. Please copy the number manually.');
    }
  };

  const handleSaveReference = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedDisplay = formatReferenceDisplay(referenceInput).trim();
    if (!cleanedDisplay) {
      setHelperNotice('Please enter a reference number before saving.');
      return;
    }
    const label = nicknameInput.trim() || `Meter ${savedRefs.length + 1}`;
    const nextEntry: SavedReferenceEntry = {
      id: `ref_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      nickname: label,
      reference: cleanedDisplay,
      updatedAt: Date.now(),
    };
    setSavedRefs((prev) => [nextEntry, ...prev]);
    setNicknameInput('');
    setHelperNotice(`Saved "${label}" in this browser.`);
  };

  const handleStartEdit = (entry: SavedReferenceEntry) => {
    setEditingId(entry.id);
    setEditNickname(entry.nickname);
    setEditReference(entry.reference);
  };

  const handleSaveEdit = (id: string) => {
    const trimmedRef = formatReferenceDisplay(editReference).trim();
    if (!trimmedRef) return;
    const trimmedName = editNickname.trim() || 'Saved Meter';
    setSavedRefs((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, nickname: trimmedName, reference: trimmedRef, updatedAt: Date.now() }
          : item
      )
    );
    setEditingId(null);
  };

  const handleDeleteEntry = (id: string) => {
    setSavedRefs((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const handleClearAllSaved = () => {
    setSavedRefs([]);
    setEditingId(null);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(SAVED_REFS_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleReloadIframe = () => {
    setIframeLoaded(false);
    setFallbackProminent(false);
    setIframeRefreshKey((k) => k + 1);
  };

  // Theme classes (complete Light/Dark pairings with WCAG AA contrast)
  const shellSurface = isDarkTheme
    ? 'bg-slate-900 text-slate-100 border-slate-700'
    : 'bg-slate-50/70 text-slate-900 border-slate-200';
  const cardSurface = isDarkTheme
    ? 'bg-slate-800/95 border-slate-700 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const subCardSurface = isDarkTheme
    ? 'bg-slate-900/70 border-slate-700 text-slate-200'
    : 'bg-slate-50 border-slate-200 text-slate-800';
  const inputSurface = isDarkTheme
    ? 'bg-slate-950 border-slate-600 text-slate-100 placeholder-slate-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400';
  const labelText = isDarkTheme ? 'text-slate-200' : 'text-slate-800';
  const mutedText = isDarkTheme ? 'text-slate-300' : 'text-slate-600';
  const subtleText = isDarkTheme ? 'text-slate-400' : 'text-slate-500';
  const focusRing =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600';

  const relatedTools: RelatedToolItem[] = [
    {
      name: 'Hijri & Gregorian Calendar',
      path: '/hijri-date-converter',
      description: 'Check Islamic Hijri, Gregorian, and Desi/Bikrami bill cycle dates.',
      icon: '🗓️',
    },
    {
      name: 'Zakat Calculator (PKR)',
      path: '/zakat-calculator',
      description: 'Calculate 2.5% Zakat with cash, gold, savings & deductible unpaid bills.',
      icon: '💰',
    },
    {
      name: 'Land Area Converter',
      path: '/land-area-converter',
      description: 'Convert Marla, Kanal, Acre & Sq Ft with 272.25/225 toggle & PKR cost.',
      icon: '🗺️',
    },
    {
      name: 'Gold Rate Calculator',
      path: '/gold-calculator',
      description: 'Convert Tola, Masha, Ratti & Gram and check 24K/22K/21K PKR values.',
      icon: '🪙',
    },
  ];

  return (
    <ToolLayout
      title="LESCO Bill Check Online"
      badgeText="Official PITC Portal Helper"
      badgeIcon={<Zap className="h-3.5 w-3.5 text-amber-600" />}
      description="Check, view, and print your duplicate LESCO electricity bill via the official PITC portal, format and bookmark your reference numbers locally in your browser, or jump to other Pakistani electricity companies."
      howItWorks={{
        heading: 'How to Check & Print a Duplicate LESCO Bill Safely',
        text: 'YouTikTools pairs a browser-local 14-digit reference number helper with direct access to the official PITC LESCO portal. Every saved nickname stays exclusively in your device storage.',
        steps: [
          {
            number: 1,
            title: 'Enter & Copy Your Reference Number',
            description:
              'Type your 14-digit reference number (plus optional letter) in the helper card and click Copy so it is ready to paste.',
          },
          {
            number: 2,
            title: 'Submit on Official LESCO Portal',
            description:
              'Paste the number inside the embedded official portal window or click "Open official LESCO bill page" in a new tab.',
          },
          {
            number: 3,
            title: 'View, Print, or Save PDF',
            description:
              'Once your duplicate bill loads on the official site, review units, due date, and charges, then print or save as PDF.',
          },
        ],
      }}
      tips={[
        'Bookmark meters as "Home", "Shop", or "Parents House" using local browser storage so you never lose a 14-digit reference number.',
        'Always double-check the browser address bar shows bill.pitc.com.pk when entering consumer numbers on an external tab.',
        'If you see an unusually high bill, compare the Present Reading printed on the bill with the physical digital display on your meter.',
      ]}
      faqs={LESCO_BILL_FAQ}
      relatedTools={relatedTools}
      relatedHeading="Related Tools"
      relatedSubheading="Explore companion Pakistani calendars, household financial tools, and property converters."
      onNavigate={onNavigate}
      showResponsibleUse={false}
      toolPath="/lesco-bill-check"
    >
      <div className={`rounded-2xl border p-3.5 sm:p-6 space-y-6 transition-colors ${shellSurface}`}>
        {/* Top Bar: Theme Toggle & Independence Notice */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-extrabold">
              LESCO Online Bill Workspace
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsDarkTheme((prev) => !prev)}
            aria-label={isDarkTheme ? 'Switch tool workspace to light mode' : 'Switch tool workspace to dark mode'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors min-h-[38px] ${cardSurface} ${focusRing}`}
          >
            {isDarkTheme ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-slate-700" aria-hidden="true" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>

        {/* 1. Trust & Non-Affiliation Legal Notice */}
        <section
          aria-label="Official affiliation disclaimer and security warning"
          className="space-y-3"
        >
          <div
            className={`rounded-xl border p-3.5 sm:p-4 text-xs leading-relaxed flex items-start gap-2.5 ${
              isDarkTheme
                ? 'bg-emerald-950/40 border-emerald-800 text-emerald-100'
                : 'bg-emerald-50 border-emerald-200 text-emerald-950'
            }`}
          >
            <ShieldCheck
              className={`h-4 w-4 shrink-0 mt-0.5 ${
                isDarkTheme ? 'text-emerald-400' : 'text-emerald-700'
              }`}
              aria-hidden="true"
            />
            <p>
              <strong>Important Notice:</strong> YouTikTools is not affiliated with LESCO, PITC or
              any government body. This page only links to the official LESCO bill website. We do
              not store or process your bill details.
            </p>
          </div>

          <div
            className={`rounded-xl border p-3.5 sm:p-4 text-xs leading-relaxed flex items-start gap-2.5 ${
              isDarkTheme
                ? 'bg-amber-950/40 border-amber-800 text-amber-100'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <ShieldAlert
              className={`h-4 w-4 shrink-0 mt-0.5 ${
                isDarkTheme ? 'text-amber-400' : 'text-amber-700'
              }`}
              aria-hidden="true"
            />
            <p>
              <strong>Beware of fake bill sites:</strong> Only enter your reference number on the
              official address (<code className="font-mono font-bold">bill.pitc.com.pk</code> or
              your electricity company&apos;s official website). Always check the URL in your
              browser&apos;s address bar, and never share OTPs, passwords, or bank card details.
            </p>
          </div>
        </section>

        {/* 2. Reference Number Helper Card (ABOVE the iframe) */}
        <section
          aria-labelledby="ref-helper-heading"
          className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${cardSurface}`}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 id="ref-helper-heading" className="text-sm sm:text-base font-extrabold">
                Reference Number Helper
              </h2>
              <p className={`text-xs mt-0.5 ${mutedText}`}>
                Format your 14-digit reference number for easy reading, copy it to paste on the
                official portal, or save meter nicknames locally.
              </p>
            </div>
            <span className={`text-[11px] font-semibold ${subtleText}`}>
              100% Browser Local · Zero Tracking
            </span>
          </div>

          {/* Reference Input + Primary Copy Button */}
          <div className="space-y-2">
            <label htmlFor="lesco-ref-input" className={`block text-xs font-bold ${labelText}`}>
              14-Digit Reference Number (plus optional letter)
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="lesco-ref-input"
                type="text"
                inputMode="text"
                autoComplete="off"
                spellCheck={false}
                value={referenceInput}
                onChange={(e) => handleReferenceChange(e.target.value)}
                placeholder="e.g. 01 12345 1234567 U"
                aria-describedby="lesco-ref-hint"
                className={`flex-1 min-w-0 h-11 px-3.5 rounded-xl border text-sm sm:text-base font-mono font-bold tabular-nums tracking-wide ${inputSurface} ${focusRing}`}
              />
              <button
                type="button"
                onClick={() => handleCopyText(clipboardValue, 'main-ref')}
                className={`inline-flex items-center justify-center gap-2 px-4 h-11 rounded-xl font-bold text-xs sm:text-sm cursor-pointer transition-colors shrink-0 ${
                  copiedId === 'main-ref'
                    ? 'bg-emerald-600 text-white'
                    : isDarkTheme
                      ? 'bg-red-600 hover:bg-red-500 text-white'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                } ${focusRing}`}
              >
                {copiedId === 'main-ref' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy reference number</span>
                  </>
                )}
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <p id="lesco-ref-hint" className={mutedText}>
                Printed near the top of your paper bill (often grouped as 2 / 5 / 7 digits + 1
                letter, e.g. <span className="font-mono">01 12345 1234567 U</span>). Exact formats
                vary, and anything you type is accepted.
              </p>
              {clipboardValue && (
                <span className={`font-mono ${subtleText}`}>
                  Copies: <strong className={labelText}>{clipboardValue}</strong>
                </span>
              )}
            </div>
          </div>

          {/* Save This Number Form */}
          <form
            onSubmit={handleSaveReference}
            className={`rounded-xl border p-3 sm:p-3.5 space-y-2.5 ${subCardSurface}`}
          >
            <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="lesco-nickname-input"
                  className={`block text-[11px] font-bold mb-1 ${labelText}`}
                >
                  Nickname (e.g. Home, Shop, Mom&apos;s house)
                </label>
                <input
                  id="lesco-nickname-input"
                  type="text"
                  maxLength={40}
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  placeholder="Home, Shop, Mom's house..."
                  className={`w-full h-10 px-3 rounded-lg border text-xs sm:text-sm ${inputSurface} ${focusRing}`}
                />
              </div>
              <button
                type="submit"
                className={`inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-lg border font-bold text-xs cursor-pointer transition-colors shrink-0 ${
                  isDarkTheme
                    ? 'bg-emerald-700 hover:bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-emerald-700 hover:bg-emerald-600 border-emerald-700 text-white'
                } ${focusRing}`}
              >
                <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save this number</span>
              </button>
            </div>
            <p className={`text-[11px] font-medium ${subtleText}`}>
              Saved only in this browser. Never sent to our server.
            </p>
            {helperNotice && (
              <p
                role="status"
                className={`text-xs font-semibold ${
                  isDarkTheme ? 'text-emerald-300' : 'text-emerald-700'
                }`}
              >
                {helperNotice}
              </p>
            )}
          </form>

          {/* Saved Numbers List */}
          {savedRefs.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider">
                  Saved Reference Numbers ({savedRefs.length})
                </h3>
                <button
                  type="button"
                  onClick={handleClearAllSaved}
                  className={`text-xs font-bold hover:underline cursor-pointer px-2 py-1 rounded ${
                    isDarkTheme ? 'text-red-400 hover:text-red-300' : 'text-red-600 hover:text-red-700'
                  } ${focusRing}`}
                >
                  Clear all saved numbers
                </button>
              </div>

              <ul className="space-y-2">
                {savedRefs.map((entry) => {
                  const isEditing = editingId === entry.id;
                  const entryCompact = normalizeForClipboard(entry.reference);
                  return (
                    <li
                      key={entry.id}
                      className={`rounded-xl border p-3 flex flex-col gap-2 ${subCardSurface}`}
                    >
                      {isEditing ? (
                        <div className="space-y-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label
                                htmlFor={`edit-nick-${entry.id}`}
                                className={`block text-[11px] font-bold mb-1 ${labelText}`}
                              >
                                Edit Nickname
                              </label>
                              <input
                                id={`edit-nick-${entry.id}`}
                                type="text"
                                value={editNickname}
                                onChange={(e) => setEditNickname(e.target.value)}
                                className={`w-full h-9 px-2.5 rounded-lg border text-xs ${inputSurface} ${focusRing}`}
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`edit-ref-${entry.id}`}
                                className={`block text-[11px] font-bold mb-1 ${labelText}`}
                              >
                                Edit Reference Number
                              </label>
                              <input
                                id={`edit-ref-${entry.id}`}
                                type="text"
                                value={editReference}
                                onChange={(e) => setEditReference(formatReferenceDisplay(e.target.value))}
                                className={`w-full h-9 px-2.5 rounded-lg border text-xs font-mono ${inputSurface} ${focusRing}`}
                              />
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(entry.id)}
                              className={`px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer ${focusRing}`}
                            >
                              Save changes
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${cardSurface} ${focusRing}`}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold truncate">{entry.nickname}</div>
                            <div className={`text-xs sm:text-sm font-mono tabular-nums break-all ${mutedText}`}>
                              {entry.reference}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopyText(entryCompact, entry.id)}
                              aria-label={`Copy reference number for ${entry.nickname}`}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors min-h-[36px] ${
                                copiedId === entry.id
                                  ? 'bg-emerald-600 text-white'
                                  : isDarkTheme
                                    ? 'bg-slate-700 hover:bg-slate-600 text-white'
                                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                              } ${focusRing}`}
                            >
                              {copiedId === entry.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setReferenceInput(entry.reference)}
                              className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer min-h-[36px] ${cardSurface} ${focusRing}`}
                            >
                              Load
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStartEdit(entry)}
                              aria-label={`Edit ${entry.nickname}`}
                              className={`p-2 rounded-lg border cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center ${cardSurface} ${focusRing}`}
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEntry(entry.id)}
                              aria-label={`Delete ${entry.nickname}`}
                              className={`p-2 rounded-lg border cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center ${
                                isDarkTheme
                                  ? 'border-red-800 text-red-400 hover:bg-red-950/60'
                                  : 'border-red-200 text-red-600 hover:bg-red-50'
                              } ${focusRing}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>

        {/* 3. Main Official Portal Embed + Always-Visible Direct CTA */}
        <section aria-labelledby="official-portal-heading" className="space-y-3">
          {/* Primary Direct Button Directly Above Iframe */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <h2 id="official-portal-heading" className="text-sm sm:text-base font-extrabold">
                Official LESCO Bill Portal
              </h2>
              <p className={`text-xs ${subtleText}`}>
                Source: <span className="font-mono break-all">{LESCO_PORTAL.url}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={LESCO_PORTAL.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm shadow-sm transition-colors min-h-[44px] w-full sm:w-auto ${focusRing}`}
              >
                <span>Open official LESCO bill page</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={handleReloadIframe}
                aria-label="Reload official LESCO bill frame"
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer min-h-[44px] ${cardSurface} ${focusRing}`}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reload</span>
              </button>
            </div>
          </div>

          {/* Iframe Container with Loading Skeleton (hidden cleanly on load or after 6s timeout) */}
          <div
            className={`relative w-full rounded-2xl border overflow-hidden ${
              isDarkTheme ? 'border-slate-700 bg-slate-950' : 'border-slate-300 bg-white'
            }`}
          >
            {!iframeLoaded && !fallbackProminent && (
              <div
                aria-live="polite"
                className={`absolute inset-0 z-10 p-5 sm:p-8 flex flex-col justify-between ${
                  isDarkTheme ? 'bg-slate-900 text-slate-200' : 'bg-slate-50 text-slate-800'
                }`}
              >
                <div className="space-y-4 animate-pulse">
                  <div className="h-6 w-2/3 max-w-xs rounded-lg bg-slate-300/60 dark:bg-slate-700" />
                  <div className="h-4 w-full max-w-md rounded bg-slate-200/80 dark:bg-slate-800" />
                  <div className="h-12 w-full rounded-xl bg-slate-200/80 dark:bg-slate-800 mt-4" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="h-28 rounded-xl bg-slate-200/70 dark:bg-slate-800" />
                    <div className="h-28 rounded-xl bg-slate-200/70 dark:bg-slate-800" />
                  </div>
                </div>
                <div className="text-center space-y-2 pt-4">
                  <p className="text-xs font-semibold">
                    Loading official LESCO bill page from bill.pitc.com.pk...
                  </p>
                  <p className={`text-[11px] ${subtleText}`}>
                    Prefer a full browser tab? Use the &quot;Open official LESCO bill page&quot;
                    button above anytime.
                  </p>
                </div>
              </div>
            )}

            <iframe
              key={iframeRefreshKey}
              src={LESCO_PORTAL.url}
              title="LESCO online bill"
              loading="lazy"
              sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="no-referrer"
              onLoad={() => setIframeLoaded(true)}
              className="w-full h-[600px] sm:h-[700px] border-0 block bg-white"
            />
          </div>

          {/* Below-Iframe Embedding Fallback Notice (becomes more prominent after 6s if frame didn't load) */}
          <div
            role={!iframeLoaded && fallbackProminent ? 'alert' : undefined}
            className={`rounded-xl border p-3.5 sm:p-4 text-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              !iframeLoaded && fallbackProminent
                ? isDarkTheme
                  ? 'bg-amber-950/70 border-amber-500 text-amber-100 shadow-sm'
                  : 'bg-amber-50 border-amber-400 text-amber-950 shadow-sm'
                : subCardSurface
            }`}
          >
            <div className="flex items-start gap-2.5">
              {!iframeLoaded && fallbackProminent && (
                <AlertTriangle
                  className={`h-4 w-4 shrink-0 mt-0.5 ${
                    isDarkTheme ? 'text-amber-400' : 'text-amber-700'
                  }`}
                  aria-hidden="true"
                />
              )}
              <p className="leading-relaxed font-medium">
                If the box above is blank or shows an error, the official site is blocking
                embedding. Use the button to open it directly.
              </p>
            </div>

            {!iframeLoaded && fallbackProminent && (
              <a
                href={LESCO_PORTAL.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shrink-0 transition-colors ${focusRing}`}
              >
                <span>Open official LESCO bill page</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </section>

        {/* 4. Check Bills of Other Distribution Companies (New Tab Links Only) */}
        <section
          aria-labelledby="other-discos-heading"
          className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${cardSurface}`}
        >
          <div>
            <h2 id="other-discos-heading" className="text-sm sm:text-base font-extrabold">
              Check Bills of Other Companies
            </h2>
            <p className={`text-xs mt-0.5 ${mutedText}`}>
              Outside Lahore, Kasur, Okara, or Sheikhupura? Open your regional electricity
              company&apos;s official portal directly in a new tab.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {OTHER_DISCO_LINKS.map((company) => (
              <a
                key={company.id}
                href={company.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-colors min-h-[56px] ${
                  company.isSeparatePortal
                    ? isDarkTheme
                      ? 'bg-amber-950/30 border-amber-700 hover:border-amber-500 text-amber-100'
                      : 'bg-amber-50/70 border-amber-200 hover:border-amber-400 text-slate-900'
                    : isDarkTheme
                      ? 'bg-slate-900/70 border-slate-700 hover:border-slate-500 text-slate-100'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-400 text-slate-900'
                } ${focusRing}`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-extrabold flex items-center gap-1.5">
                    <span>{company.code}</span>
                    {company.isSeparatePortal && (
                      <span className={`text-[10px] font-semibold ${subtleText}`}>
                        (Official Site)
                      </span>
                    )}
                  </div>
                  <div className={`text-[11px] truncate ${subtleText}`}>{company.region}</div>
                </div>
                <ExternalLink className={`h-3.5 w-3.5 shrink-0 ${subtleText}`} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>

        {/* 5. Bill Help Section for Ordinary Readers */}
        <section
          aria-labelledby="bill-help-heading"
          className={`rounded-2xl border p-4 sm:p-6 space-y-5 ${cardSurface}`}
        >
          <div className="space-y-1">
            <h2 id="bill-help-heading" className="text-base sm:text-lg font-extrabold">
              Bill Help: Reference Numbers, Bill Sections, Payments &amp; Complaints
            </h2>
            <p className={`text-xs ${mutedText}`}>
              Plain-language guidance for reading your LESCO electricity bill and handling missing
              or unexpected bills.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
            <div className={`p-4 rounded-xl border space-y-2 ${subCardSurface}`}>
              <div className="flex items-center gap-2 font-extrabold text-sm">
                <Search className="h-4 w-4 text-red-600 shrink-0" aria-hidden="true" />
                <h3>1. Finding a Lost Reference Number</h3>
              </div>
              <p className={mutedText}>
                Your reference number sits near the top of every monthly paper bill beside your
                consumer name and feeder code. If this month&apos;s paper slip has not arrived or
                was misplaced, look at any older bill photo, PDF download, or bank app payment
                receipt—the reference number stays tied to your meter connection.
              </p>
              <p className={mutedText}>
                If you do not have an older bill at all, visit your nearest LESCO customer service
                office with your meter number or CNIC, or look up verified helpline details on the{' '}
                <a
                  href={LESCO_PORTAL.officialSiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-red-600 dark:text-red-400 underline"
                >
                  official LESCO website
                </a>
                .
              </p>
            </div>

            <div className={`p-4 rounded-xl border space-y-2 ${subCardSurface}`}>
              <div className="flex items-center gap-2 font-extrabold text-sm">
                <FileText className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <h3>2. How to Read the Main Parts of Your Bill</h3>
              </div>
              <ul className={`list-disc pl-4 space-y-1 ${mutedText}`}>
                <li>
                  <strong>Units Consumed:</strong> The difference between previous and current meter
                  readings recorded during the billing cycle.
                </li>
                <li>
                  <strong>Current Bill:</strong> Electricity energy charges and fixed utility
                  charges for the active month&apos;s units.
                </li>
                <li>
                  <strong>Arrears:</strong> Any unpaid balance carried forward from earlier bills.
                </li>
                <li>
                  <strong>Fuel Price Adjustment (FPA):</strong> Periodic government-notified fuel
                  cost adjustment applied retroactively per regulator rules.
                </li>
                <li>
                  <strong>Taxes &amp; Surcharges:</strong> Applicable electricity duties, GST, TV
                  fee, and financing surcharges itemized on the right-hand summary.
                </li>
                <li>
                  <strong>Due Date &amp; Late Payment Surcharge:</strong> Pay on or before the Due
                  Date to pay only the base total; paying after the Due Date triggers the higher
                  Amount Payable After Due Date.
                </li>
              </ul>
            </div>

            <div className={`p-4 rounded-xl border space-y-2 ${subCardSurface}`}>
              <div className="flex items-center gap-2 font-extrabold text-sm">
                <CreditCard className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
                <h3>3. Safe Ways to Pay Your Bill</h3>
              </div>
              <p className={mutedText}>
                Once you confirm the reference number and total payable on your duplicate bill, you
                can usually pay through designated commercial bank branches, your bank&apos;s mobile
                app, internet banking portals, or digital wallets such as JazzCash and Easypaisa
                under the 1Link / Utility Bill Payment section.
              </p>
              <p className={mutedText}>
                Always double-check the accepted payment channels and bank stamp instructions
                printed directly on the bill itself before sending money.
              </p>
            </div>

            <div className={`p-4 rounded-xl border space-y-2 ${subCardSurface}`}>
              <div className="flex items-center gap-2 font-extrabold text-sm">
                <HelpCircle className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
                <h3>4. What to Do If the Bill Looks Too High</h3>
              </div>
              <p className={mutedText}>
                First, walk out to your electricity meter and compare the live number on the meter
                display against the &quot;Present Reading&quot; (and meter photo, if printed) on the
                bill. Next, review the 12-month bar history on your bill to see whether your units
                spiked seasonally or jumped suddenly because of an estimated or misread entry.
              </p>
              <p className={mutedText}>
                If the printed reading exceeds your actual meter display, take a clear photo of your
                meter and lodge a bill correction complaint via the official channels published on
                the{' '}
                <a
                  href={LESCO_PORTAL.officialSiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-red-600 dark:text-red-400 underline"
                >
                  official LESCO portal
                </a>
                .
              </p>
            </div>
          </div>
        </section>

        {/* 6. Simple-English Educational SEO Guide (500–700 Words Below the Tool) */}
        <article
          aria-labelledby="lesco-guide-heading"
          className={`rounded-2xl border p-5 sm:p-7 space-y-4 text-xs sm:text-sm leading-relaxed ${cardSurface}`}
        >
          <h2 id="lesco-guide-heading" className="text-base sm:text-xl font-extrabold">
            Complete Guide to Checking and Downloading Your LESCO Duplicate Bill Online
          </h2>

          <p className={mutedText}>
            Waiting for a paper electricity bill to arrive at your door can become stressful,
            especially when the payment due date is close or a tenant or family member accidentally
            misplaces the notice. Households and businesses served by the Lahore Electric Supply
            Company (LESCO) across Lahore, Kasur, Okara, Sheikhupura, and Nankana Sahib can check
            their current bill online in minutes through the official Power Information Technology
            Company (PITC) web portal.
          </p>

          <h3 className="text-sm sm:text-base font-bold pt-1">
            How to Check a LESCO Bill Online
          </h3>
          <p className={mutedText}>
            All you need to look up a monthly electricity bill is your 14-digit reference number,
            which is printed in the upper block of every previous LESCO bill. Some connections also
            show a single alphabet letter—often U or R—at the end of the number. To make typing
            easier, enter your number into the Reference Number Helper at the top of this page. The
            helper spaces the digits cleanly so you can confirm every character before clicking the
            Copy button. You can also assign a nickname such as Home or Shop to store the number
            inside your browser&apos;s local storage for future months without sending anything to a
            remote server.
          </p>
          <p className={mutedText}>
            Next, paste your copied reference number into the official LESCO form shown on this
            page, or press the &quot;Open official LESCO bill page&quot; button to launch the PITC
            portal directly in a dedicated browser tab. Opening the official address in its own tab
            is always safe and works even when strict browser security policies prevent a government
            site from rendering inside an embedded frame.
          </p>

          <h3 className="text-sm sm:text-base font-bold pt-1">
            How to Get and Print a Duplicate Bill
          </h3>
          <p className={mutedText}>
            After submitting your reference number on the official PITC portal, your complete
            electronic duplicate bill opens on screen. This digital copy shows the same breakdown as
            the paper bill delivered by your meter reader, including the consumer name, address,
            feeder code, billing month, payable amount within the due date, and payment barcode.
            Look for the print button on the official bill page—or press Ctrl+P on desktop and Share
            then Print or Save as PDF on mobile—to keep an offline PDF receipt or print a physical
            copy for bank counter payment.
          </p>

          <h3 className="text-sm sm:text-base font-bold pt-1">
            Reading Your Bill Breakdown Without Confusion
          </h3>
          <p className={mutedText}>
            Knowing what each line represents helps you spot billing errors quickly. Start with the
            reading dates and meter readings section to see how many units (kWh) were billed this
            cycle. Below that, the bill separates your Current Bill (cost of electricity used this
            month) from Arrears (unpaid balances from prior months), Fuel Price Adjustment charges,
            and applicable taxes or surcharges. Finally, check the Due Date box carefully: paying
            even one day late adds a late payment surcharge printed as the higher payable figure.
          </p>

          <h3 className="text-sm sm:text-base font-bold pt-1">
            Paying Safely and Fixing Wrong Bills
          </h3>
          <p className={mutedText}>
            You can pay verified bills at authorized commercial bank branches or through official
            digital banking apps and mobile wallets such as Easypaisa and JazzCash, provided your
            bill confirms those channels and the payment cutoff has not passed. Always inspect the
            browser address bar before entering personal details and avoid third-party websites that
            claim to collect payments or ask for bank passwords and OTP codes. If a bill looks wrong
            or far higher than your usual monthly pattern, compare the printed reading with the real
            counter on your electricity meter and submit a formal review request through LESCO&apos;s
            official sub-division office or customer complaint portal.
          </p>
        </article>
      </div>
    </ToolLayout>
  );
};
