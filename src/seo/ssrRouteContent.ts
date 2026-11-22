import { SEO_ROUTES, SeoRouteInfo } from './routesData';
import { BLOG_POSTS } from '../data/blogPosts';

interface SsrToolDetail {
  overview: string;
  steps: string[];
  highlights: { title: string; body: string }[];
  faqs?: { q: string; a: string }[];
}

const ROUTE_DETAILS: Record<string, SsrToolDetail> = {
  '/zakat-calculator': {
    overview:
      'Calculate your annual 2.5% Zakat obligation in PKR using current 24K Gold and Silver per-tola rates, 52.5 tola Silver (612.36 g) or 7.5 tola Gold (87.48 g) Nisab thresholds, purity-adjusted gold jewellery weights (24K, 22K, 21K, 18K), cash, bank balances, business stock, receivable debts, and deductible liabilities, plus Zakat al-Fitr (Fitrana).',
    steps: [
      'Enter today’s local 24K gold and silver rate per tola (11.664 g) and pick Silver (default in Pakistan) or Gold Nisab.',
      'Fill in cash, bank balances, gold jewellery items by karat purity, silver, business inventory, and receivables.',
      'Subtract short-term immediate debts and liabilities to view net Zakatable wealth and exact 2.5% payable Zakat.',
    ],
    highlights: [
      { title: 'Nisab Thresholds', body: 'Silver Nisab = 52.5 tola (612.36 g); Gold Nisab = 7.5 tola (87.48 g).' },
      { title: 'Karat Purity Scaling', body: 'Scales 22K (91.67%), 21K (87.5%), and 18K (75%) ornaments accurately.' },
      { title: 'Browser Privacy', body: 'Assets and bullion prices stay locally in your browser via optional localStorage.' },
    ],
    faqs: [
      { q: 'Why do scholars in Pakistan usually recommend Silver Nisab?', a: 'When holding mixed assets or cash, the lower Silver Nisab threshold includes more eligible households and benefits more deserving recipients.' },
      { q: 'Are last-entered gold and silver rates stored on a server?', a: 'No. Entered rates are cached only inside your browser localStorage for convenience.' },
    ],
  },
  '/wirasat-calculator': {
    overview:
      'Compute Islamic inheritance shares under Sunni (Hanafi) Fiqh as commonly practiced in Pakistan. Accounts for estate deductions in sequence—funeral expenses, outstanding debts, and valid Wasiyyat (bequest capped at one third)—followed by automatic Quranic fraction assignment, Hijab blocking rules, Umariyyatayn, Awl (proportional reduction), and Radd (proportional return).',
    steps: [
      'Select the gender of the deceased and optionally enter the gross estate in PKR along with funeral costs, debts, and valid bequest.',
      'Set surviving family counts for spouse, sons, daughters, parents, grandparents, siblings, and son’s grandchildren.',
      'Review fractional shares (e.g., 1/8, 1/6, 2/3, Asaba residue), percentage allocations, PKR payouts, and blocked-heir explanations.',
    ],
    highlights: [
      { title: 'Deduction Priority', body: 'Enforces burial, debts, and 1/3 Wasiyyat limits before distribution.' },
      { title: 'Hanafi Fiqh Rules', body: 'Handles Hijab exclusions, Awl reductions, Radd returns, and spouse-parent Umariyyatayn.' },
      { title: 'Scholarly Verification Note', body: 'Designed for education and planning; verify complex estates with a qualified Mufti.' },
    ],
  },
  '/ramadan-timetable': {
    overview:
      'View a complete 30-day Ramadan Sehri (Fajr) and Iftar (Maghrib) calendar tailored for Karachi, Lahore, Islamabad, Rawalpindi, Multan, Peshawar, Quetta, Faisalabad, and international cities. Supports University of Islamic Sciences Karachi and ISNA calculation methods, Hanafi vs Shafi Asr, live next-event countdowns, .ics calendar downloads, and clean A4 print formatting.',
    steps: [
      'Choose a Pakistani city or enter any global city/coordinates via browser geolocation.',
      'Adjust calculation method (Karachi default), Asr juristic school (Hanafi default), and optional Moon Sighting day offset.',
      'Inspect daily fasting durations, export the 30-day .ics calendar, or print an A4 timetable.',
    ],
    highlights: [
      { title: 'Karachi Hanafi Method', body: '18° Fajr and 18° Isha twilight angles with Hanafi Asr shadow timing.' },
      { title: 'Calendar & Print Export', body: 'Download 30-day .ics alerts or print an A4 table for home and office walls.' },
      { title: 'Saved Preferences', body: 'Remembers your selected city, time format, and offset locally.' },
    ],
  },
  '/prayer-times': {
    overview:
      'Track accurate daily Islamic Salah timings (Fajr, Sunrise, Dhuhr, Asr, Maghrib, and Isha), current Hijri and Gregorian dates, live countdown to the next prayer, and exact Qibla bearing in degrees clockwise from True North.',
    steps: [
      'Select a preset city, search globally, or grant optional browser geolocation access.',
      'View Fajr to Isha timings calculated using the University of Islamic Sciences, Karachi profile and Hanafi Asr.',
      'Check the Qibla direction bearing in degrees toward Makkah.',
    ],
    highlights: [
      { title: 'Live Next-Prayer Timer', body: 'Counts down in real time to the upcoming Salah.' },
      { title: 'Qibla Bearing', body: 'Computes great-circle direction in degrees clockwise from True North.' },
      { title: 'Daily Reliability', body: 'Combines Hijri date awareness with 12h/24h formatting options.' },
    ],
  },
  '/hijri-date-converter': {
    overview:
      'Perform two-way conversions between Gregorian dates, the Islamic Hijri calendar, and the Punjabi Desi (Bikrami) calendar (Chet, Vaisakh, Jeth, Harh, Sawan, Bhadon, Assu, Katak, Maghar, Poh, Magh, Phagan). Includes moon sighting adjustments (-1 Pakistan Ruet-e-Hilal default, 0 Saudi Umm al-Qura, +1 day) and dynamically calculated Islamic observance dates.',
    steps: [
      'Choose Gregorian → Hijri or Hijri → Gregorian conversion mode.',
      'Select your moon sighting offset (-1 day Pakistan, 0 Saudi, or +1 day).',
      'Review equivalent Hijri, Gregorian, weekday, and Desi/Bikrami month & year details.',
    ],
    highlights: [
      { title: 'Three-Calendar Sync', body: 'Shows Gregorian, Hijri (AH), and Bikrami/Desi dates simultaneously.' },
      { title: 'Moon Sighting Offset', body: 'Instant -1 / 0 / +1 day toggles matching Pakistan vs Saudi sighting.' },
      { title: 'Key Islamic Dates', body: 'Calculates Ashura, Milad, Shab-e-Barat, Ramadan, and Eid dates for any year.' },
    ],
  },
  '/islamic-baby-names': {
    overview:
      'Explore over 500 authentic Islamic baby names for boys, girls, and unisex choices with English spellings, Urdu Nastaliq script, Arabic vocalization, English and Urdu meanings, origin filters (Quranic, Arabic, Persian, Turkish), Favorites shortlist, Parent Name Combiner, and printable PDF shortlist.',
    steps: [
      'Filter by Boy, Girl, or Unisex, starting letter A–Z, name length, or origin tags (Quranic, Sahabi, Short, Traditional).',
      'Search in English, Roman Urdu, or Urdu script by name or meaning.',
      'Save favorites, copy formatted Urdu/English cards, or combine two parent names into matching ideas.',
    ],
    highlights: [
      { title: '500+ Verified Entries', body: 'Includes English, Urdu Nastaliq, Arabic script, and bilingual meanings.' },
      { title: 'Local Favorites Shortlist', body: 'Compare family favorites and print or share clean shortlists.' },
      { title: 'Name Combiner', body: 'Suggests blended letter ideas from both parents’ names.' },
    ],
  },
  '/gpa-calculator': {
    overview:
      'Calculate single-semester GPA, multi-semester cumulative CGPA, percentage marks-to-grade-point conversions, and required target CGPA across future credit hours. Supports default 4.0 HEC Pakistan scales, 5.0 scales, and fully editable custom grade point tables.',
    steps: [
      'Pick 4.0 scale, 5.0 scale, Custom scale, or Marks-to-Grade-Point percentage mode.',
      'Enter each course’s credit hours and letter grade or marks (add/remove courses freely).',
      'Switch to CGPA or Target Planner tabs to combine prior semesters and plan upcoming targets.',
    ],
    highlights: [
      { title: 'HEC & University Flexibility', body: 'Default 85+ = A (4.0) scale plus editable thresholds for FAST, NUST, LUMS, COMSATS & PU.' },
      { title: 'Target CGPA Planner', body: 'Calculates exact GPA needed across remaining credits to reach your goal.' },
      { title: 'Quality Points Breakdown', body: 'Displays total credit hours and weighted quality points clearly.' },
    ],
  },
  '/land-area-converter': {
    overview:
      'Convert Pakistani and South Asian property measurements accurately across Marla, Kanal, Acre, Square Feet, Square Yards (Gaj), Square Meters, Sarsai, Karam, Bigha, and Hectare. Includes a 272.25 sq ft (Revenue Standard) vs 225 sq ft (DHA/private society) toggle and PKR plot price valuation.',
    steps: [
      'Select your Marla standard: 272.25 sq ft (standard) or 225 sq ft (urban housing societies).',
      'Enter an area value in Marla, Kanal, Sq Ft, Acre, or Sq Yards.',
      'Optionally enter PKR price per Marla or Kanal to compute total plot cost.',
    ],
    highlights: [
      { title: '272.25 vs 225 Toggle', body: 'Eliminates costly residential society measurement confusion.' },
      { title: 'All Units Together', body: 'Instant side-by-side table across Marla, Kanal, Acre, Gaj, and Hectare.' },
      { title: 'PKR Plot Valuation', body: 'Estimates total plot value from rate per Marla or Kanal.' },
    ],
  },
  '/gold-calculator': {
    overview:
      'Convert bullion weights across Tola (11.664 g), Masha, Ratti, Grams, and Troy Ounce and estimate 24K, 22K, 21K, and 18K gold values and jewellery bills including making charges, wastage percentages, and GST.',
    steps: [
      'Enter today’s 24K gold price per Tola (or per 10 grams / gram).',
      'Input your bullion or ornament weight in Tola, Masha, Ratti, or Grams and select karat purity.',
      'Add wastage percentage and making charges to review the full itemized jewellery bill.',
    ],
    highlights: [
      { title: 'Traditional Bullion Units', body: '1 Tola = 12 Masha = 96 Ratti = 11.664 grams exact.' },
      { title: 'Karat Breakdown', body: '24K (100%), 22K (91.67%), 21K (87.5%), and 18K (75%) purity pricing.' },
      { title: 'Invoice Transparency', body: 'Separates pure gold value from making, wastage, and tax.' },
    ],
  },
  '/age-calculator': {
    overview:
      'Calculate exact chronological age in years, months, days, weeks, and hours, see a live countdown to your next birthday, and view birth and target dates in Gregorian, Islamic Hijri, and Desi Bikrami calendars.',
    steps: [
      'Enter your Date of Birth and optionally customize the "Age at Date" field.',
      'View exact years, months, days, leap-year day counts, and upcoming birthday countdown.',
      'Check equivalent Hijri and Desi/Bikrami calendar dates.',
    ],
    highlights: [
      { title: 'Leap-Year Accurate', body: 'Handles 28/29-day February months and calendar borrowing cleanly.' },
      { title: 'Three-Calendar Output', body: 'Combines Gregorian, Hijri, and Desi/Bikrami equivalence.' },
    ],
  },
  '/qr-code-generator': {
    overview:
      'Create high-resolution PNG and crisp vector SVG QR codes for URLs, Wi-Fi networks, WhatsApp messages, vCard contacts, Email, and SMS with foreground/background contrast checking, optional center logo overlay, and a privacy-first browser QR scanner.',
    steps: [
      'Pick your QR payload type (URL, Wi-Fi, WhatsApp, vCard, Email, SMS, or Plain Text).',
      'Customize colors, error-correction level (L/M/Q/H), and optional center brand logo.',
      'Download as print-ready PNG or scalable SVG, or switch tabs to scan QR images locally.',
    ],
    highlights: [
      { title: '100% Local Processing', body: 'Wi-Fi passwords and vCard contact details never leave your browser.' },
      { title: 'Vector SVG & High-DPI PNG', body: 'Suitable for business cards, menus, packaging, and web embeds.' },
    ],
  },
  '/youtube-tag-generator': {
    overview:
      'Generate relevant, 500-character-compliant YouTube video tags, curated hashtags, and 5 CTR-focused title variations in English, Urdu, Roman Urdu, or Hindi based on your video topic.',
    steps: [
      'Describe your video topic, target audience, and language preference.',
      'Generate grouped keyword tags sized to stay under YouTube’s 500-character tag limit.',
      'Copy comma-separated tags, hashtags, or alternative title hooks in one click.',
    ],
    highlights: [
      { title: '500-Char Budget Monitor', body: 'Prevents exceeding YouTube Studio’s metadata character cap.' },
      { title: 'Multilingual Support', body: 'Supports English, Urdu, Roman Urdu, and Hindi creator niches.' },
    ],
  },
  '/youtube-thumbnail-downloader': {
    overview:
      'Preview and save publicly accessible cover thumbnails from standard YouTube watch URLs, Shorts, youtu.be links, and embeds across Maxres (1280×720), Standard Definition (640×480), HQ (480×360), and MQ (320×180) sizes for design reference and creator backups.',
    steps: [
      'Paste a valid YouTube watch, Shorts, or youtu.be URL.',
      'Preview each available resolution returned directly by YouTube’s image CDN.',
      'Download the verified JPG cover image for reference, archiving, or design inspiration.',
    ],
    highlights: [
      { title: 'Resolution Verification', body: 'Automatically checks image dimensions to skip 120×90 fallback placeholders.' },
      { title: 'All Link Formats', body: 'Supports standard watch links, Shorts, live URLs, and youtu.be.' },
    ],
  },
  '/tools': {
    overview:
      'Browse YouTikTools’ complete directory of 40+ browser utilities organized into Islamic & Daily Life calculators, Education & Property converters, QR & Image tools, Video editors, and Creator SEO helpers.',
    steps: [
      'Filter by category (Calculators, Conversion, Editing, Video Analysis, Creator Metadata, Media Archive).',
      'Or search by keyword (such as Zakat, Marla, GPA, HEIC, QR, Bitrate, or SRT).',
      'Open any utility directly in your browser without registration.',
    ],
    highlights: [
      { title: '40+ Integrated Utilities', body: 'Calculators, calendar converters, image/QR tools, and video analyzers.' },
      { title: 'Privacy-First Design', body: 'Most utilities execute entirely in client browser memory.' },
    ],
  },
};

function getGenericToolDetail(route: SeoRouteInfo): SsrToolDetail {
  if (route.category === 'download') {
    return {
      overview: `${route.description} Intended strictly for archiving your own uploaded media, Creative Commons lectures, public-domain educational content, and authorized creator workflows.`,
      steps: [
        'Copy the URL of an authorized video, Creative Commons upload, or your own published post.',
        'Paste the URL into the input bar to inspect available H.264/AAC MP4 resolutions, audio bitrates, or caption tracks.',
        'Save the compatible file directly to your computer, iPhone, or Android device.',
      ],
      highlights: [
        { title: 'Responsible Use Standard', body: 'For creator backups, Creative Commons content, and authorized media only.' },
        { title: 'Universal H.264/AAC Packaging', body: 'Ensures smooth playback in QuickTime, Windows Media, iOS Photos, and Android.' },
        { title: 'No Account Required', body: 'Zero platform passwords or third-party logins needed.' },
      ],
    };
  }
  return {
    overview: `${route.description} Runs cleanly inside modern desktop and mobile browsers using HTML5 Video, Canvas, and Web APIs so your media files and measurements stay private.`,
    steps: [
      'Select or drop your local media file or enter technical specifications into the calculator.',
      'Adjust output format, resolution, bitrate, timestamps, or aspect-ratio parameters.',
      'Inspect live metrics or export the processed result straight to your device.',
    ],
    highlights: [
      { title: 'Browser-Local Processing', body: 'Client-side execution keeps raw project files on your own device.' },
      { title: 'Accurate Technical Specs', body: 'Built for creators verifying codecs, frame rates, file budgets, and dimensions.' },
      { title: 'Cross-Device Ready', body: 'Works across Chrome, Edge, Safari, and mobile browsers.' },
    ],
  };
}

export function renderHomeSsrHtml(): string {
  const latestPosts = BLOG_POSTS.slice(0, 6);
  return `
      <main class="max-w-5xl mx-auto px-4 py-8 space-y-12">
        <header class="text-center max-w-3xl mx-auto space-y-3">
          <p class="text-[11px] font-bold uppercase tracking-widest text-red-600">40+ Free Browser Tools · Privacy-First Utilities</p>
          <h1 class="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">Free Online Calculators, Creator &amp; Media Tools</h1>
          <p class="text-sm sm:text-base text-slate-600 leading-relaxed">
            Calculate Zakat, Wirasat inheritance, Ramadan timings, university GPA, and Marla land areas alongside private browser image converters, QR code tools, and authorized media utilities.
          </p>
        </header>

        <section class="space-y-4">
          <h2 class="text-xl font-extrabold text-slate-900">Islamic &amp; Daily Life Calculators</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <a href="/zakat-calculator" class="p-5 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
              <h3 class="font-bold text-slate-900 text-sm">Zakat Calculator (Pakistan &amp; Nisab)</h3>
              <p class="text-slate-600">Compute 2.5% annual Zakat in PKR using Silver (52.5 tola) or Gold (7.5 tola) Nisab, purity-scaled gold jewellery, and Fitrana.</p>
            </a>
            <a href="/wirasat-calculator" class="p-5 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
              <h3 class="font-bold text-slate-900 text-sm">Wirasat Islamic Inheritance Calculator</h3>
              <p class="text-slate-600">Sunni (Hanafi) inheritance fractions &amp; PKR shares with burial/debt/wasiyyat deductions, Hijab blocking, Awl &amp; Radd.</p>
            </a>
            <a href="/ramadan-timetable" class="p-5 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
              <h3 class="font-bold text-slate-900 text-sm">Ramadan Sehri &amp; Iftar Timetable</h3>
              <p class="text-slate-600">30-day Sehri &amp; Iftar schedules for Pakistani &amp; global cities using Karachi Hanafi timing, .ics calendar export &amp; A4 print.</p>
            </a>
            <a href="/prayer-times" class="p-5 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
              <h3 class="font-bold text-slate-900 text-sm">Prayer Times &amp; Qibla Compass</h3>
              <p class="text-slate-600">Daily Fajr to Isha Salah schedule, live countdown to next prayer, Hijri date, and exact Qibla degrees.</p>
            </a>
            <a href="/hijri-date-converter" class="p-5 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
              <h3 class="font-bold text-slate-900 text-sm">Hijri, Gregorian &amp; Desi Date Converter</h3>
              <p class="text-slate-600">Two-way Hijri, Gregorian, and Punjabi Bikrami conversion with Pakistan (-1) and Saudi (0) moon sighting adjustment.</p>
            </a>
            <a href="/islamic-baby-names" class="p-5 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
              <h3 class="font-bold text-slate-900 text-sm">Islamic Baby Names Finder (500+)</h3>
              <p class="text-slate-600">Search authentic boy, girl &amp; unisex Muslim names with Urdu Nastaliq &amp; Arabic script, English/Urdu meanings, and Favorites.</p>
            </a>
          </div>
        </section>

        <section class="space-y-4">
          <h2 class="text-xl font-extrabold text-slate-900">Education, Property, QR &amp; Browser Media Suite</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <a href="/gpa-calculator" class="p-5 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
              <h3 class="font-bold text-slate-900 text-sm">GPA &amp; CGPA Calculator</h3>
              <p class="text-slate-600">4.0, 5.0, custom &amp; percentage marks-to-grade-point conversion with multi-semester CGPA and target GPA planner.</p>
            </a>
            <a href="/land-area-converter" class="p-5 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
              <h3 class="font-bold text-slate-900 text-sm">Marla, Kanal &amp; Land Area Converter</h3>
              <p class="text-slate-600">Convert Marla, Kanal, Acre, Sq Ft &amp; Bigha with 272.25 vs 225 sq ft Marla standard toggle and PKR valuation.</p>
            </a>
            <a href="/gold-calculator" class="p-5 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
              <h3 class="font-bold text-slate-900 text-sm">Gold Rate &amp; Jewellery Calculator</h3>
              <p class="text-slate-600">Convert Tola, Masha, Ratti, Gram &amp; Troy Ounce and calculate 24K/22K/21K/18K gold and making charges.</p>
            </a>
            <a href="/image-converter" class="p-5 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
              <h3 class="font-bold text-slate-900 text-sm">Private Image Format Converter</h3>
              <p class="text-slate-600">Batch convert JPG, PNG, WebP, AVIF, SVG &amp; iPhone HEIC locally via HTML5 Canvas with zero server uploads.</p>
            </a>
            <a href="/qr-code-generator" class="p-5 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
              <h3 class="font-bold text-slate-900 text-sm">QR Code Generator &amp; Scanner</h3>
              <p class="text-slate-600">Create custom PNG/SVG QR codes for Wi-Fi, WhatsApp, vCard &amp; URLs or scan QR codes privately in browser.</p>
            </a>
            <a href="/youtube-player" class="p-5 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
              <h3 class="font-bold text-slate-900 text-sm">Distraction-Free Video Player</h3>
              <p class="text-slate-600">Watch lectures and tutorials cleanly via YouTube&apos;s privacy-enhanced embed without sidebar recommendations.</p>
            </a>
          </div>
        </section>

        <section class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
          <h2 class="text-xl font-extrabold text-slate-900">Methodology &amp; Privacy Standards</h2>
          <p class="text-sm text-slate-600 leading-relaxed">
            Every calculator and browser utility on YouTikTools uses documented standards: 52.5/7.5 tola Zakat Nisab ratios, Sunni Hanafi inheritance fractions, University of Islamic Sciences Karachi Salah timings, HEC 4.0 grading defaults, and client-side HTML5 Canvas image conversion. Inputs remain on your device with no registration required.
          </p>
        </section>

        <section class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-extrabold text-slate-900">Latest from the Knowledge Hub</h2>
            <a href="/blog" class="text-xs font-bold text-red-600 hover:underline">All ${BLOG_POSTS.length} Guides →</a>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            ${latestPosts
              .map(
                (post) => `
              <a href="/blog/${escapeSsrHtml(post.slug)}" class="p-4 rounded-2xl bg-white border border-slate-200 block space-y-1.5">
                <span class="font-bold text-red-600">${escapeSsrHtml(post.category)} · ${escapeSsrHtml(post.readTime)}</span>
                <h3 class="font-bold text-slate-900 text-sm">${escapeSsrHtml(post.title)}</h3>
                <p class="text-slate-600">${escapeSsrHtml(post.excerpt)}</p>
              </a>`
              )
              .join('')}
          </div>
        </section>
      </main>`;
}

export function renderTrustOrInfoSsrHtml(pathname: string, meta: SeoRouteInfo): string {
  if (pathname === '/about') {
    return `
      <main class="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <header class="space-y-2 border-b border-slate-200 pb-5">
          <h1 class="text-3xl font-extrabold text-slate-900">${escapeSsrHtml(meta.h1)}</h1>
          <p class="text-sm text-slate-600">${escapeSsrHtml(meta.description)}</p>
        </header>
        <section class="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 text-sm text-slate-700">
          <h2 class="text-lg font-bold text-slate-900">40+ Browser Utilities Built for Clarity &amp; Privacy</h2>
          <p>YouTikTools provides transparent Islamic and Pakistan calculators (Zakat, Wirasat, Ramadan Timetable, Prayer Times, Hijri Converter, Islamic Baby Names), academic and property tools (HEC GPA/CGPA, 272.25/225 sq ft Marla Converter, Gold Tola Calculator), and browser-local image, QR, and media utilities—all accessible free without sign-ups.</p>
          <h2 class="text-lg font-bold text-slate-900 pt-2">Editorial &amp; Calculation Methodology</h2>
          <p>Content and calculators are maintained by the YouTikTools Team using auditable standards: University of Islamic Sciences Karachi Salah profile, 52.5/7.5 tola Nisab math, Sunni Hanafi Al-Sirajiyyah inheritance rules, and HTML5 Canvas client-side media processing.</p>
          <h2 class="text-lg font-bold text-slate-900 pt-2">Independent Third-Party Notice</h2>
          <p>YouTikTools is an independent software and educational site and is not affiliated with Google LLC, YouTube, Meta Platforms Inc., or ByteDance Ltd.</p>
        </section>
      </main>`;
  }
  if (pathname === '/contact') {
    return `
      <main class="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <header class="space-y-2 border-b border-slate-200 pb-5">
          <h1 class="text-3xl font-extrabold text-slate-900">${escapeSsrHtml(meta.h1)}</h1>
          <p class="text-sm text-slate-600">${escapeSsrHtml(meta.description)}</p>
        </header>
        <section class="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 text-sm text-slate-700">
          <h2 class="text-lg font-bold text-slate-900">Direct Email Channels</h2>
          <ul class="list-disc pl-5 space-y-1.5">
            <li><strong>General Support &amp; Formula Questions:</strong> support@youtiktools.com</li>
            <li><strong>Copyright &amp; DMCA Notices:</strong> copyright@youtiktools.com</li>
            <li><strong>Privacy &amp; GDPR Requests:</strong> privacy@youtiktools.com</li>
          </ul>
          <p>Use the interactive contact form on this page to submit bug reports, calculator feedback, or copyright inquiries. Verified inquiries receive a response within 24–48 business hours.</p>
        </section>
      </main>`;
  }
  if (pathname === '/privacy-policy') {
    return `
      <main class="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <header class="space-y-2 border-b border-slate-200 pb-5">
          <p class="text-xs font-bold uppercase tracking-wider text-emerald-700">Last Updated: November 2026</p>
          <h1 class="text-3xl font-extrabold text-slate-900">${escapeSsrHtml(meta.h1)}</h1>
          <p class="text-sm text-slate-600">${escapeSsrHtml(meta.description)}</p>
        </header>
        <section class="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 text-sm text-slate-700">
          <h2 class="text-lg font-bold text-slate-900">1. Browser-Local Calculators &amp; File Tools</h2>
          <p>Inputs entered into Zakat, Wirasat, GPA, Gold, Land Area, Hijri, and QR/Image converters are processed locally inside your browser. Preferences such as city, Nisab prices, and shortlisted baby names are saved only in browser localStorage.</p>
          <h2 class="text-lg font-bold text-slate-900">2. Cookies &amp; Google AdSense</h2>
          <p>Third-party vendors including Google use cookies to serve ads based on prior visits. Visitors can manage personalized advertising settings via Google Ads Settings or AboutAds.info.</p>
          <h2 class="text-lg font-bold text-slate-900">3. GDPR, CCPA &amp; Contact</h2>
          <p>For privacy requests or inquiry removal, email privacy@youtiktools.com or support@youtiktools.com.</p>
        </section>
      </main>`;
  }
  if (pathname === '/terms-of-service') {
    return `
      <main class="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <header class="space-y-2 border-b border-slate-200 pb-5">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-600">Last Updated: November 2026</p>
          <h1 class="text-3xl font-extrabold text-slate-900">${escapeSsrHtml(meta.h1)}</h1>
          <p class="text-sm text-slate-600">${escapeSsrHtml(meta.description)}</p>
        </header>
        <section class="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 text-sm text-slate-700">
          <h2 class="text-lg font-bold text-slate-900">1. Educational &amp; Informational Scope</h2>
          <p>Calculators (Zakat, Wirasat, Ramadan, GPA, Marla, Gold) and Knowledge Hub tutorials on YouTikTools are provided for planning and educational reference; confirm binding legal, academic, or religious rulings with qualified professionals or authorities.</p>
          <h2 class="text-lg font-bold text-slate-900">2. Authorized Media Processing &amp; Prohibitions</h2>
          <p>Media utilities may only be used on content you own, Creative Commons resources, or authorized clips. Circumventing DRM, paywalls, or running automated scraping floods is prohibited. Inquiries: support@youtiktools.com.</p>
        </section>
      </main>`;
  }
  if (pathname === '/copyright-policy') {
    return `
      <main class="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <header class="space-y-2 border-b border-slate-200 pb-5">
          <h1 class="text-3xl font-extrabold text-slate-900">${escapeSsrHtml(meta.h1)}</h1>
          <p class="text-sm text-slate-600">${escapeSsrHtml(meta.description)}</p>
        </header>
        <section class="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 text-sm text-slate-700">
          <h2 class="text-lg font-bold text-slate-900">DMCA Notice &amp; Designated Agent</h2>
          <p>YouTikTools respects creator intellectual property and does not store or index third-party audiovisual files. Submit verified 17 U.S.C. § 512 takedown notices to copyright@youtiktools.com for prompt 24–48 hour review.</p>
        </section>
      </main>`;
  }
  return `
      <main class="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <header class="space-y-2 border-b border-slate-200 pb-5">
          <h1 class="text-3xl font-extrabold text-slate-900">${escapeSsrHtml(meta.h1)}</h1>
          <p class="text-sm text-slate-600">${escapeSsrHtml(meta.description)}</p>
        </header>
        <section class="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 text-sm text-slate-700">
          <h2 class="text-lg font-bold text-slate-900">Calculation &amp; Trademark Disclosures</h2>
          <p>Results from Islamic inheritance (Wirasat), Zakat Nisab, Ramadan timetables, GPA, and Marla land converters are educational estimates—verify binding matters with scholars, university registrars, or licensed surveyors. YouTikTools is independent and not affiliated with Google, YouTube, Meta, or ByteDance.</p>
        </section>
      </main>`;
}

export function renderRouteSpecificSsrHtml(pathname: string, meta: SeoRouteInfo, relatedBlogsHtml: string): string {
  if (pathname === '/') {
    return renderHomeSsrHtml();
  }
  if (meta.category === 'info') {
    return renderTrustOrInfoSsrHtml(pathname, meta);
  }
  if (pathname === '/tools') {
    const toolEntries = Object.values(SEO_ROUTES).filter(
      (r) => r.path !== '/' && r.path !== '/tools' && r.category !== 'info' && r.category !== 'blog'
    );
    const detail = ROUTE_DETAILS['/tools'];
    return `
      <main class="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <header class="text-center max-w-3xl mx-auto space-y-3">
          <p class="text-[11px] font-bold uppercase tracking-wider text-red-600">40+ Free Browser Utilities</p>
          <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">${escapeSsrHtml(meta.h1)}</h1>
          <p class="text-sm sm:text-base text-slate-600 leading-relaxed">${escapeSsrHtml(detail.overview)}</p>
        </header>
        <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          ${toolEntries
            .map(
              (r) => `
            <a href="${escapeSsrHtml(r.path)}" class="p-4 rounded-2xl bg-white border border-slate-200 block space-y-1">
              <span class="text-[10px] font-bold uppercase text-red-600">${escapeSsrHtml(r.category)}</span>
              <h2 class="font-bold text-slate-900 text-sm">${escapeSsrHtml(r.h1)}</h2>
              <p class="text-slate-600">${escapeSsrHtml(r.description)}</p>
            </a>`
            )
            .join('')}
        </section>
      </main>`;
  }

  const detail = ROUTE_DETAILS[pathname] || getGenericToolDetail(meta);
  return `
      <main class="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <header class="text-center max-w-3xl mx-auto space-y-3">
          <p class="text-[11px] font-bold uppercase tracking-wider text-red-600">${escapeSsrHtml(meta.category)} Utility</p>
          <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">${escapeSsrHtml(meta.h1)}</h1>
          <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">${escapeSsrHtml(meta.description)}</p>
        </header>

        <section class="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
          <h2 class="text-lg font-bold text-slate-900">Tool Overview &amp; Key Capabilities</h2>
          <p class="text-sm text-slate-700 leading-relaxed">${escapeSsrHtml(detail.overview)}</p>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600 pt-2">
            ${detail.highlights
              .map(
                (h) => `
              <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <h3 class="font-bold text-slate-900">${escapeSsrHtml(h.title)}</h3>
                <p>${escapeSsrHtml(h.body)}</p>
              </div>`
              )
              .join('')}
          </div>
        </section>

        <section class="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
          <h2 class="text-lg font-bold text-slate-900">How to Use This Tool</h2>
          <ol class="list-decimal list-inside space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
            ${detail.steps.map((s) => `<li>${escapeSsrHtml(s)}</li>`).join('')}
          </ol>
        </section>

        ${
          detail.faqs && detail.faqs.length
            ? `
        <section class="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-3">
          <h2 class="text-lg font-bold text-slate-900">Frequently Asked Questions</h2>
          <dl class="space-y-3 text-sm">
            ${detail.faqs
              .map(
                (f) => `
              <div>
                <dt class="font-bold text-slate-900">${escapeSsrHtml(f.q)}</dt>
                <dd class="text-slate-600 mt-1 text-xs">${escapeSsrHtml(f.a)}</dd>
              </div>`
              )
              .join('')}
          </dl>
        </section>`
            : ''
        }

        ${relatedBlogsHtml}
      </main>`;
}

function escapeSsrHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
