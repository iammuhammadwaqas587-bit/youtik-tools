import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { HIDE_SOCIAL_TOOLS_FOR_ADSENSE_REVIEW } from '../config/crawlerVisibility';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_LIST: FaqItem[] = [
  {
    question: "Are my photos, videos, and calculator entries kept private?",
    answer: "Yes. Tools such as the Image Format Converter, Video Compressor, Video Trimmer, QR Code Generator, Zakat Calculator, Wirasat Calculator, and GPA Calculator run locally inside your browser. Your personal documents, photos, and financial numbers stay on your own device."
  },
  {
    question: "Do I need an account or paid subscription to use YouTikTools?",
    answer: "No. Every calculator, converter, QR tool, and Knowledge Hub guide on YouTikTools is free to access directly in your web browser without registration, credit cards, or desktop software downloads."
  },
  {
    question: "Which standards do the Islamic and Pakistani calculators follow?",
    answer: "Our Prayer Times and Ramadan Timetable default to the University of Islamic Sciences, Karachi calculation method and Hanafi Asr timing. Our Zakat Calculator supports both Silver (52.5 tola / 612.36 g) and Gold (7.5 tola / 87.48 g) Nisab, our Wirasat Calculator models Sunni Hanafi inheritance rules, and our Land Area Converter supports both 272.25 and 225 sq ft Marla conventions."
  },
  {
    question: "Can I convert iPhone HEIC or WebP images without uploading them?",
    answer: "Yes. Open the Image Format Converter (/image-converter) to batch-convert HEIC, WebP, AVIF, PNG, JPG, BMP, and ICO files offline inside your browser using HTML5 Canvas, automatically stripping sensitive camera EXIF location metadata."
  },
  ...(!HIDE_SOCIAL_TOOLS_FOR_ADSENSE_REVIEW
    ? [
        {
          question: "What are the usage rules for URL-based video and caption tools?",
          answer: "URL utilities such as the YouTube Player, Subtitles & Captions Downloader, Thumbnail Downloader, and Media Extractor are intended strictly for content you own, Creative Commons / public-domain material, accessibility transcripts, and authorized educational workflows."
        }
      ]
    : []),
  {
    question: "Does YouTikTools work on mobile phones as well as laptops?",
    answer: "Yes. Every tool and Knowledge Hub guide adapts smoothly to iOS Safari, Android Chrome, and desktop browsers, with printable A4 schedules and local file exports."
  }
];

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="mt-16 pt-12 border-t border-slate-200 max-w-4xl mx-auto px-4">
      <div className="text-center max-w-xl mx-auto mb-10">
        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-600 mb-2">
          <HelpCircle className="h-3.5 w-3.5" />
          <span>Frequently Asked Questions</span>
        </div>
        <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Common Questions About YouTikTools
        </h3>
        <p className="text-xs text-slate-600 mt-2">
          Answers on browser privacy, calculator methodology, media formats, and responsible usage.
        </p>
      </div>

      <div className="space-y-3">
        {FAQ_LIST.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs transition-all"
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-bold text-sm text-slate-900 hover:text-red-600 transition-colors cursor-pointer"
              >
                <span>{faq.question}</span>
                <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-red-600' : ''}`} />
              </button>

              {isOpen && (
                <div className="px-5 pb-5 text-xs text-slate-600 leading-relaxed font-normal border-t border-slate-100 pt-3">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
