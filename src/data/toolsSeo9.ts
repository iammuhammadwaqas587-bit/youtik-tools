import type { FaqItem } from '../components/ToolLayout';

export interface ToolSeoEntry {
  path: string;
  title: string;
  description: string;
  h1: string;
  faqs: FaqItem[];
}

export const TOOLS_SEO_9: Record<string, ToolSeoEntry> = {
  '/income-tax-calculator': {
    path: '/income-tax-calculator',
    title: 'Pakistan Income Tax Calculator (Salaried FY25-26)',
    description:
      'Calculate Pakistan salaried income tax for FY 2025-26 with monthly take-home pay, effective rate, slab breakdown table, surcharge check, and year comparison.',
    h1: 'Income Tax Calculator (Pakistan, Salaried)',
    faqs: [
      {
        question: 'How is salaried income tax calculated in Pakistan for FY 2025-26?',
        answer:
          'Annual taxable salary is calculated by summing your yearly basic salary, bonuses, and taxable allowances, then applying the progressive FBR salaried tax slab (fixed tax plus a percentage on the amount exceeding the slab lower bound) plus any applicable high-income surcharge.',
      },
      {
        question: 'Can I edit or verify the tax slabs on this page?',
        answer:
          'Yes. All tax slab bounds, fixed amounts, percentages, and the surcharge threshold are stored in our shared config file and can also be edited directly inside the calculator UI before verifying against official FBR notifications at fbr.gov.pk.',
      },
      {
        question: 'Does this calculator include business income, capital gains, or tax credits?',
        answer:
          'No. This tool models salaried individual employment income only. Business income, property rent, capital gains, withholding adjustments, and charitable or investment tax credits are not included.',
      },
      {
        question: 'Are my salary figures sent to any server?',
        answer:
          'No. All salary, bonus, and tax slab calculations run locally in your browser. Nothing you enter is uploaded, logged, or stored on a server.',
      },
    ],
  },

  '/electricity-bill-calculator': {
    path: '/electricity-bill-calculator',
    title: 'Electricity Bill & Unit Calculator – Slab Estimator',
    description:
      'Estimate electricity bills from kWh units or home appliances with editable tariff slabs, protected/unprotected toggle, reverse unit lookup & saving tips.',
    h1: 'Electricity Bill & Unit Calculator',
    faqs: [
      {
        question: 'Are the pre-filled electricity slab rates official tariffs?',
        answer:
          'No. The pre-filled numbers are sample example placeholders only because DISCO and NEPRA tariff schedules change frequently. Always replace the slab rates, fixed charges, FPA, QTR, and tax percentages with the exact figures printed on your latest electricity bill.',
      },
      {
        question: 'What is the difference between Protected and Unprotected consumer slabs?',
        answer:
          'Protected consumers typically stay within lower consumption limits over consecutive billing months and receive subsidized lower slab rates, while unprotected consumers pay standard tiered tariff rates. Use the toggle to switch and edit each slab table independently.',
      },
      {
        question: 'How does the Appliance Usage Estimator calculate monthly kWh?',
        answer:
          'For each appliance row, monthly units (kWh) are computed as (Watts × Quantity × Hours per Day × Days per Month) ÷ 1,000. The total kWh across all appliances is then run through your active slab table to estimate the bill and rank your highest-consuming devices.',
      },
      {
        question: 'How does the reverse "Units from a bill amount" estimator work?',
        answer:
          'It searches your active tariff slab table and extra charges to approximate how many kilowatt-hours (kWh) correspond to a target total bill amount in PKR.',
      },
    ],
  },

  '/currency-converter': {
    path: '/currency-converter',
    title: 'Currency Converter Pakistan (PKR to USD, SAR, AED)',
    description:
      'Convert PKR to USD, SAR, AED, GBP, EUR, CAD and 150+ currencies with cached mid-market rates, top PKR exchange table, and a family remittance helper.',
    h1: 'Currency Converter (PKR Focus)',
    faqs: [
      {
        question: 'Where do the exchange rates come from and how often are they cached?',
        answer:
          'Rates are fetched from the public Exchange Rate API (open.er-api.com) with USD as the base and converted using cross-rates. Results are cached in your browser localStorage for 6 hours to keep loading fast and handle offline situations gracefully.',
      },
      {
        question: 'Why are bank or open-market rates in Pakistan different from this converter?',
        answer:
          'This tool displays indicative mid-market rates. Commercial banks, money changers, and digital remittance services in Pakistan apply their own buy/sell spreads, transfer fees, and regulatory margins, so always confirm the live payout rate before sending money.',
      },
      {
        question: 'What is the Remittance Helper section for?',
        answer:
          'The Remittance Helper lets overseas senders enter a foreign currency amount (such as SAR, AED, USD, or GBP) and immediately see the indicative PKR value a family in Pakistan receives at mid-market rates, plus editable transfer spread/fee preview.',
      },
      {
        question: 'What happens if the live currency API is unreachable?',
        answer:
          'If the API request fails, the converter automatically falls back to the most recent cached rates saved in your browser (or offline placeholder rates) and displays a clear offline/old rates warning banner.',
      },
    ],
  },

  '/cnic-decoder': {
    path: '/cnic-decoder',
    title: 'CNIC Number Decoder – Format, Region & Gender Check',
    description:
      'Decode the 13-digit Pakistan CNIC structure privately in your browser to view the area code, likely province prefix, and male/female gender digit.',
    h1: 'CNIC Number Decoder',
    faqs: [
      {
        question: 'What information can and cannot be decoded from a 13-digit CNIC number?',
        answer:
          'Only the 3-part structural layout can be read: the 5-digit area code (whose first digit commonly corresponds to a province or administrative territory), the 7-digit family/serial number, and the final gender digit (odd for male, even for female). It does NOT reveal date of birth, exact age, address, or identity.',
      },
      {
        question: 'Does this CNIC decoder verify whether a CNIC is real or officially issued?',
        answer:
          'No. Checking that a number has 13 digits only confirms structural formatting. Only authorized government databases (NADRA) can verify whether a CNIC is genuine, active, or issued to a person.',
      },
      {
        question: 'Is any CNIC number stored, sent, or logged in analytics?',
        answer:
          'Never. All decoding runs 100% inside your browser’s memory. Nothing is saved in localStorage, cookies, server logs, or analytics events.',
      },
      {
        question: 'How should I protect copies of my CNIC when sharing them for errands?',
        answer:
          'Never post photos of your CNIC on social media. Whenever handing over a photocopy, draw a light line across it and write the purpose and date (for example, "For SIM verification only – 21 Nov 2026").',
      },
    ],
  },

  '/fancy-text-generator': {
    path: '/fancy-text-generator',
    title: 'Fancy Text Generator – 40+ Unicode Fonts & Symbols',
    description:
      'Convert plain text into 40+ fancy Unicode fonts, decorative borders, symbols, and bio templates for Instagram, TikTok, YouTube, and gaming names.',
    h1: 'Fancy Text Generator',
    faqs: [
      {
        question: 'How does the Fancy Text Generator create stylish fonts without installing anything?',
        answer:
          'It maps standard Latin letters and digits (A-Z, a-z, 0-9) to mathematical and decorative Unicode characters—such as bold serif, cursive script, fraktur, double-struck, circled, small caps, and combining marks—so you can copy and paste them anywhere.',
      },
      {
        question: 'Why do some fancy text styles look like blank boxes on older phones?',
        answer:
          'Unicode support depends on the fonts installed on the viewer’s operating system and app. Widely supported styles like Bold, Italic, Monospace, and standard symbols work almost everywhere, while rare blocks may fall back on older devices.',
      },
      {
        question: 'Should I use fancy Unicode fonts in passwords, emails, or official forms?',
        answer:
          'No. Because Unicode characters are distinct code points and screen readers may struggle to pronounce them, avoid fancy text in passwords, email addresses, usernames requiring plain ASCII, or legal/official documents.',
      },
      {
        question: 'Can I copy individual decorative symbols and bio templates too?',
        answer:
          'Yes. Switch to the "Symbols & special characters" tab to copy hearts, stars, arrows, crowns, music notes, and currency/math marks in one click, or visit "Name & bio ideas" for ready-made Instagram, TikTok, YouTube, and gaming templates.',
      },
    ],
  },

  '/passport-photo-maker': {
    path: '/passport-photo-maker',
    title: 'Passport & CNIC Photo Maker – Free 300 DPI Sheet',
    description:
      'Crop passport and CNIC photos with eye-line guide, background color replacement, KB size target, and 300 DPI 4x6 or A4 printable JPG/PDF sheets offline.',
    h1: 'Passport / CNIC Photo Maker',
    faqs: [
      {
        question: 'Are the presets official requirements for a specific country or embassy?',
        answer:
          'No. The dimensions (such as 35 × 45 mm, 2 × 2 inch, and 300 × 400 px) are common aspect-ratio presets. Always double-check the exact pixel, millimeter, background, and head-coverage rules of the specific office or portal you are applying to.',
      },
      {
        question: 'Does my portrait leave my phone or computer during background removal?',
        answer:
          'No. Cropping, brightness/contrast tuning, background replacement, file-size compression, and 300 DPI print-sheet generation all run inside your browser. Your photos never leave your device.',
      },
      {
        question: 'What if the in-browser background removal model fails to load?',
        answer:
          'If your browser blocks WebAssembly downloads or is offline, the tool shows a friendly error message and keeps cropping, rotation, flip, brightness/contrast, single-photo download, and print sheets fully functional.',
      },
      {
        question: 'Why are there no face-smoothing or beauty filters included?',
        answer:
          'Official passport, visa, ID, and CNIC applications require unedited portraits without skin smoothing, reshaping, or AI alterations. Only basic framing, rotation, background cleanup, and exposure controls are provided.',
      },
    ],
  },

  '/audio-converter': {
    path: '/audio-converter',
    title: 'Audio Converter Online – MP3, WAV, OGG & Batch ZIP',
    description:
      'Convert MP3, WAV, M4A, OGG, FLAC, WebM, and video audio tracks privately in your browser with bitrate, sample rate controls, and batch ZIP download.',
    h1: 'Audio Converter & MP3 Cutter',
    faqs: [
      {
        question: 'Which audio and video formats can I convert in the browser?',
        answer:
          'You can load MP3, WAV, M4A/AAC, OGG, FLAC, WebM audio, or extract the audio track from MP4/WebM/MOV videos. Files are decoded with Web Audio API (with on-demand single-thread ffmpeg.wasm fallback for unsupported formats) and exported as MP3, WAV, or supported container formats.',
      },
      {
        question: 'Are my audio files uploaded to a server?',
        answer:
          'No. Audio decoding, MP3 encoding (via Web Worker), waveform rendering, and ZIP packaging run locally inside your browser. Your files never leave your device.',
      },
      {
        question: 'Why is there a ~100 MB file size limit?',
        answer:
          'Processing raw uncompressed PCM audio buffers inside browser memory can slow down mobile phones on very large files. Keeping files under ~100 MB prevents browser tabs from running out of memory.',
      },
      {
        question: 'Can I trim a section of an MP3 or make a 30-second ringtone?',
        answer:
          'Yes. Switch to the MP3 Cutter mode (also accessible directly at /mp3-cutter) to drag start/end handles on the waveform, apply 0–5s fade-in/fade-out, and activate 30-second Ringtone mode.',
      },
    ],
  },

  '/mp3-cutter': {
    path: '/mp3-cutter',
    title: 'MP3 Cutter & Ringtone Maker – Waveform Audio Trim',
    description:
      'Trim MP3 and WAV audio visually with draggable waveform handles, fade-in/fade-out sliders, 30s Ringtone mode, and private browser export.',
    h1: 'MP3 Cutter & Audio Trimmer',
    faqs: [
      {
        question: 'How do I trim an MP3 or create a ringtone on this page?',
        answer:
          'Upload any audio file (up to ~100 MB), drag the start and end handles on the visual waveform (or type exact seconds), toggle Ringtone Mode to cap the clip at 30 seconds, optionally add fade-in/fade-out, preview playback, and click Cut and download.',
      },
      {
        question: 'How do I set the downloaded clip as a ringtone on Android or iPhone?',
        answer:
          'On Android, save the MP3 and choose it under Settings > Sound & vibration > Phone ringtone. On iPhone, export WAV/MP3 (under 30s), import into GarageBand, and export via Share > Ringtone.',
      },
      {
        question: 'Does trimming audio require uploading my track to a server?',
        answer:
          'No. Waveform decoding, trimming, fade curves, and MP3 encoding run completely inside a browser Web Worker so your files stay private on your device.',
      },
      {
        question: 'What happens if a file is DRM-protected or uses an exotic codec?',
        answer:
          'If Web Audio API cannot decode the file, the tool offers an on-demand single-thread ffmpeg.wasm decoder loaded only when needed, or displays a clear error if the file is corrupted or DRM-protected.',
      },
    ],
  },

  '/image-to-text': {
    path: '/image-to-text',
    title: 'Image to Text (OCR) – English, Urdu & PDF Scanner',
    description:
      'Extract editable text from JPG, PNG, WebP photos, camera captures, or multi-page PDFs in English, Urdu, Arabic, and Hindi offline with .txt/.docx export.',
    h1: 'Image to Text (OCR)',
    faqs: [
      {
        question: 'How accurate is browser OCR on English, Urdu, Arabic, and Hindi?',
        answer:
          'Tesseract.js works well on clear, straight, high-contrast printed English text and supports Urdu, Arabic, Hindi, and English+Urdu auto-detect. Complex Nastaliq fonts, skewed photos, or handwriting may contain errors, so always proofread the output.',
      },
      {
        question: 'Does the default OCR engine upload my images or PDFs?',
        answer:
          'No. The default Tesseract.js engine and pdf.js page renderer run 100% locally inside your browser—your images and PDFs never leave your device.',
      },
      {
        question: 'When is the optional "Accurate mode (AI)" used?',
        answer:
          'If enabled on the server, Accurate mode (AI) appears only after you read the privacy notice and tick the explicit consent checkbox to send that image to Google’s AI service (rate-limited to 10 uses per hour). If the server is not configured, this option is hidden.',
      },
      {
        question: 'What export options are available after extracting text?',
        answer:
          'You can edit the extracted text right away (with right-to-left Noto Nastaliq Urdu / Amiri typography for Urdu and Arabic), clean up broken line breaks, copy to clipboard, download a .txt file, or export a formatted Word .docx document.',
      },
    ],
  },

  '/youtube-earnings-calculator': {
    path: '/youtube-earnings-calculator',
    title: 'YouTube Earnings Calculator (USD & PKR RPM Guide)',
    description:
      'Estimate daily, monthly, and yearly YouTube ad revenue in USD and PKR for Long videos and Shorts with editable RPM, reverse view goal & growth table.',
    h1: 'YouTube Earnings Calculator',
    faqs: [
      {
        question: 'What is the difference between RPM and CPM on YouTube?',
        answer:
          'CPM (Cost Per Mille) is what advertisers pay per 1,000 ad impressions before YouTube’s revenue share. RPM (Revenue Per Mille) is what you actually earn per 1,000 video views after YouTube’s share, making RPM the right metric for income planning.',
      },
      {
        question: 'Are the pre-filled RPM numbers official YouTube rates?',
        answer:
          'No. The country group RPM presets are rough sample placeholders only. Your actual RPM is shown inside YouTube Studio > Analytics > Revenue and depends heavily on niche, watch time, audience geography, ad blockers, and season.',
      },
      {
        question: 'How does the USD to PKR conversion work in this calculator?',
        answer:
          'It pulls the latest cached mid-market USD to PKR exchange rate from the same Exchange Rate API source (6-hour cache) used by our Currency Converter, and lets you manually override the PKR rate at any time.',
      },
      {
        question: 'Where can I check current YouTube Partner Program monetization rules?',
        answer:
          'Requirements and eligible countries change over time. Always check YouTube’s official help page at support.google.com/youtube/answer/72851 for current eligibility terms.',
      },
    ],
  },
};
