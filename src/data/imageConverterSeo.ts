export type ImageOutputFormat = 'jpg' | 'png' | 'webp' | 'avif' | 'bmp' | 'ico';

export type ImageConverterRoutePath =
  | '/image-converter'
  | '/png-to-jpg'
  | '/webp-to-png'
  | '/heic-to-jpg'
  | '/jpg-to-webp';

export interface ImageConverterFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ImageConverterRouteConfig {
  path: ImageConverterRoutePath;
  defaultOutputFormat: ImageOutputFormat;
  title: string;
  description: string;
  h1: string;
  subheading: string;
  badgeText: string;
  introHeading: string;
  introParagraphs: [string, string];
  deepGuideHeading: string;
  deepGuideParagraphs: string[];
  benchmarkSummary: string;
  routeFaqs: ImageConverterFaqItem[];
}

export const IMAGE_CONVERTER_ROUTES: Record<
  ImageConverterRoutePath,
  ImageConverterRouteConfig
> = {
  '/image-converter': {
    path: '/image-converter',
    defaultOutputFormat: 'webp',
    title: 'Image Format Converter - JPG, PNG, WebP, AVIF, HEIC Online', // 58 chars (< 60)
    description:
      'Free online image converter to convert JPG, PNG, WebP, AVIF, BMP, ICO, SVG, and HEIC in your browser. Private batch tool—files never leave your device.', // 151 chars (< 155)
    h1: 'Image Format Converter',
    subheading:
      'Convert images between JPG, PNG, WebP and more. Files never leave your device.',
    badgeText: '100% Browser-Based · Private Batch Tool',
    introHeading: 'What is the Image Format Converter?',
    introParagraphs: [
      'This free online image converter transforms photos, graphics, screenshots, and icons directly inside your web browser without uploading files to any server. Drop up to 50 images at once—including iPhone HEIC photos, scalable SVG graphics, WebP downloads, AVIF files, transparent PNGs, and JPG shots—and convert image format targets in batches with live size comparisons and ZIP packaging.',
      'It is built for web developers shrinking hero assets into WebP or AVIF, designers turning transparent logos into PNG or multi-resolution Windows ICO favicons, marketers fixing stubborn WebP or HEIC uploads that older apps reject, and anyone who wants fast PNG to JPG or WebP to PNG conversion without sacrificing privacy.',
    ],
    deepGuideHeading: 'How Browser-Side Image Encoding Handles Quality, Color & Alpha',
    deepGuideParagraphs: [
      'Unlike server-side converters that upload sensitive documents or family photos to third-party storage queues, modern HTML5 Canvas pipelines decode pixels straight inside local browser memory. Raster formats such as JPG, PNG, WebP, GIF, and BMP load natively through image bitmaps, SVG vectors rasterize smoothly at target pixel ratios, and Apple HEIC/HEIF containers decode lazily via WebAssembly only when needed.',
      'Choosing the right target format starts with separating continuous-tone photographs from flat interface graphics. Photographs contain subtle lighting gradients where lossy WebP (quality 78–85) or AVIF (quality 65–78) routinely reduces file weight by 30% to 55% compared to legacy JPEG without blurred edges. Conversely, logos, UI screenshots, receipts, and CAD exports have crisp high-contrast text where PNG lossless compression or WebP lossless avoids blurry halo artifacts.',
      'Color profile handling and privacy also matter during conversion. Rendering onto Canvas strips hidden EXIF camera serial numbers, GPS latitude/longitude coordinates, and software edit history automatically while baking device orientation rotation directly into pixel geometry so images never appear sideways after uploading.',
    ],
    benchmarkSummary:
      'Typical batch benchmarks: converting ten 3.2 MB Retina PNG screenshots to quality-85 WebP trims total batch size from 32 MB down to ~3.4 MB (89% reduction) in under four seconds inside modern desktop browsers.',
    routeFaqs: [
      {
        id: 'hub-free',
        question: 'Is this multi-format image converter free with no watermarks?',
        answer:
          'Yes. You can convert batches of up to 50 images (up to 25 MB each) across JPG, PNG, WebP, AVIF, BMP, and ICO without accounts, server queues, or output watermarks.',
      },
      {
        id: 'hub-privacy',
        question: 'Are my photos or documents uploaded to a remote server?',
        answer:
          'No. Every decoding, resizing, and Canvas encoding operation executes strictly in your own browser tab, and EXIF metadata such as GPS location is automatically stripped.',
      },
      {
        id: 'hub-avif',
        question: 'Why does AVIF output show disabled on older Safari or mobile versions?',
        answer:
          'While most browsers decode AVIF, browser-level HTML5 Canvas AVIF encoding depends on OS and engine version. The tool tests native browser support before offering AVIF so you never receive a mislabeled file.',
      },
      {
        id: 'hub-ico',
        question: 'Can I create multi-size Windows or website favicons (.ico)?',
        answer:
          'Yes. Selecting ICO packages standard 16px, 32px, and 48px PNG frames cleanly into a single favicon bundle with preserved alpha transparency.',
      },
    ],
  },
  '/png-to-jpg': {
    path: '/png-to-jpg',
    defaultOutputFormat: 'jpg',
    title: 'PNG to JPG Converter - Free Online Batch Image Tool', // 51 chars
    description:
      'Convert PNG to JPG online with custom quality and background fill so transparent graphics never turn black. Free, private batch processing in browser.', // 148 chars
    h1: 'PNG to JPG Converter',
    subheading:
      'Turn heavy PNG screenshots and graphics into compact JPG files right inside your browser.',
    badgeText: 'PNG to JPG · Custom Background Fill',
    introHeading: 'Why convert PNG to JPG?',
    introParagraphs: [
      'Lossless PNG screenshots, digital illustrations, and product mockups often weigh several megabytes each—especially when captured on Retina or 4K displays. Converting PNG to JPG slashes file sizes for email attachments, blog posts, ecommerce forms, and CMS upload limits while keeping everyday visual detail clean.',
      'Because JPG does not store an alpha transparency channel, naive converters often fill transparent PNG edges with solid black. This tool lets you pick an exact background color (white by default) before encoding, processes up to 50 files at once in your browser, and strips EXIF metadata automatically.',
    ],
    deepGuideHeading: 'Preventing Black Boxes & Choosing the Sweet-Spot JPG Quality',
    deepGuideParagraphs: [
      'When flattening PNG graphics into JPG, two engineering details decide whether the final file looks studio-clean or damaged: background matting and chroma subsampling. A PNG stores four channels per pixel (Red, Green, Blue, plus Alpha transparency), whereas standard Baseline JPEG stores only three opaque color channels. If an encoder drops the alpha mask without compositing over a backing color first, transparent pixels evaluate to zero RGB—producing harsh black rectangles behind dark logos.',
      'Our converter paints your chosen background color—crisp white (#FFFFFF) for documents and product listings, or any custom hex brand tint—across the HTML5 Canvas before drawing the source PNG. Semi-transparent drop shadows and anti-aliased rounded borders blend naturally into the canvas rather than showing jagged fringes.',
      'For quality tuning, setting JPG quality to 100 inflates file size unnecessarily with almost zero visual benefit over quality 88–90. Use quality 85–90 for scanned documents, student certificates, and product photos (typically cutting a 4.5 MB PNG screenshot down to 220–380 KB), and quality 78–82 when emailing heavy batches under strict attachment caps.',
    ],
    benchmarkSummary:
      'Example saving: a 3840x2160 macOS/Windows PNG screenshot weighing 4.8 MB drops to ~340 KB at JPG quality 88 (93% lighter) while remaining crisp for email and WordPress.',
    routeFaqs: [
      {
        id: 'pngjpg-alpha',
        question: 'Why do transparent PNG logos turn black in some JPG converters?',
        answer:
          'JPG does not support transparency, so naive tools discard the alpha channel and leave transparent pixel RGB values at zero (black). Here, the converter fills a selectable background color (white by default) before encoding.',
      },
      {
        id: 'pngjpg-quality',
        question: 'What JPG quality setting avoids blurry text on screenshots?',
        answer:
          'Setting the quality slider between 85 and 92 keeps screen text legible while still reducing PNG screenshot sizes by 75% to 90%.',
      },
      {
        id: 'pngjpg-portal',
        question: 'Will converted JPGs work on Pakistani job, visa, and university portals?',
        answer:
          'Yes. Standard baseline JPG with EXIF stripped and optional max-width resizing fits common 200 KB–2 MB portal upload rules across universities and exam boards.',
      },
      {
        id: 'pngjpg-batch',
        question: 'Can I convert dozens of screenshots into JPG in one go?',
        answer:
          'Yes. Drop up to 50 PNG files simultaneously, preview exact before/after KB savings, and download every converted JPG inside a single ZIP archive.',
      },
    ],
  },
  '/webp-to-png': {
    path: '/webp-to-png',
    defaultOutputFormat: 'png',
    title: 'WebP to PNG Converter - Keep Transparency Free Online', // 53 chars
    description:
      'Convert WebP to PNG in your browser while preserving transparent backgrounds cleanly. Free batch image converter with zero server uploads.', // 138 chars
    h1: 'WebP to PNG Converter',
    subheading:
      'Convert saved WebP images into universal PNG files with full alpha transparency kept intact.',
    badgeText: 'WebP to PNG · Alpha Preserved',
    introHeading: 'Why convert WebP to PNG?',
    introParagraphs: [
      'Many modern websites serve images in WebP format to speed up page loads, which works great in Chrome and Safari but still trips up older office suites, presentation apps, print shops, and desktop editors when you save them locally.',
      'Converting WebP to PNG produces a widely accepted lossless PNG image that preserves transparent backgrounds cleanly for slides, Figma mockups, Canva uploads, and document embeds—all locally in your browser without sending images to a remote server.',
    ],
    deepGuideHeading: 'Preserving Lossless Edges & 32-Bit Alpha Channels from WebP',
    deepGuideParagraphs: [
      'Right-clicking and saving product stickers, UI icons, or illustrations from modern online stores frequently downloads a .webp file even when the original graphic had clean transparency. Older versions of Microsoft Word, Excel, PowerPoint, Adobe print workflows, and WhatsApp desktop sticker importers still reject .webp inputs or flatten transparency incorrectly.',
      'Because both WebP and PNG natively carry an 8-bit alpha channel alongside 24-bit RGB color (32-bit RGBA), decoding WebP through browser Canvas into PNG preserves crisp cutouts, soft drop shadows, and semi-opaque overlays pixel for pixel without re-introducing JPEG block artifacts.',
      'One important expectation to note is file size growth: lossy WebP files rely on predictive VP8 block coding to pack high detail into tiny KB footprints, whereas PNG applies lossless Deflate filtering across every decoded pixel. Expect a 60 KB WebP photo to expand to 350–650 KB as lossless PNG—which is normal and desirable whenever software compatibility or zero extra compression loss is the goal.',
    ],
    benchmarkSummary:
      'Compatibility note: 32-bit PNG retains 100% of a WebP file’s transparent cutout alpha mask and opens natively across every Windows, macOS, print shop, and Office suite.',
    routeFaqs: [
      {
        id: 'webppng-alpha',
        question: 'Does converting WebP to PNG keep transparent backgrounds intact?',
        answer:
          'Yes. Both formats support full alpha channels, so cutouts, logos, and soft drop shadows from your WebP image remain cleanly transparent inside the exported PNG.',
      },
      {
        id: 'webppng-size',
        question: 'Why does the PNG output have a larger file size than the WebP original?',
        answer:
          'WebP typically uses high-efficiency lossy compression, while PNG stores lossless pixel data. A larger byte size is expected in exchange for universal compatibility and zero generational loss.',
      },
      {
        id: 'webppng-animated',
        question: 'What happens if I upload an animated WebP file?',
        answer:
          'Standard PNG output captures the first rendered frame cleanly as a static PNG image. If you need animation frames, convert using a video or GIF tool instead.',
      },
      {
        id: 'webppng-office',
        question: 'Can I paste or insert the converted PNG straight into PowerPoint or Canva?',
        answer:
          'Yes. Standard PNG works seamlessly in PowerPoint, Google Slides, Microsoft Word, Photoshop, Figma, Canva, and commercial printing workflows.',
      },
    ],
  },
  '/heic-to-jpg': {
    path: '/heic-to-jpg',
    defaultOutputFormat: 'jpg',
    title: 'HEIC to JPG Converter - Open iPhone Photos Anywhere', // 51 chars
    description:
      'Convert iPhone HEIC and HEIF photos to universal JPG directly in your browser. Free private batch image converter with quality and resize controls.', // 146 chars
    h1: 'HEIC to JPG Converter',
    subheading:
      'Decode iPhone and iPad HEIC photos into universally compatible JPG files privately in your browser.',
    badgeText: 'HEIC / HEIF to JPG · Client-Side',
    introHeading: 'Why convert HEIC to JPG?',
    introParagraphs: [
      'Apple iPhones and iPads save camera shots in High Efficiency Image Container (HEIC) format by default to conserve phone storage. While Apple devices preview HEIC natively, Windows software, legacy portals, job application sites, and many web forms frequently reject .heic uploads.',
      'When you add HEIC or HEIF photos here, the converter loads the decoder library on demand inside your own browser, converts up to 50 photos locally into standard JPG files, removes location and camera EXIF metadata, and lets you grab them individually or inside a single ZIP archive.',
    ],
    deepGuideHeading: 'How Local iPhone HEIC Decoding Protects Private Photos & GPS Data',
    deepGuideParagraphs: [
      'Since iOS 11, Apple cameras default to High Efficiency mode, wrapping HEVC (H.265) intra-frame images inside .heic containers that consume roughly half the storage of legacy JPEG. However, copying photos off an iPhone via AirDrop, iCloud Download, or USB cable onto a Windows laptop often leaves users with unopenable files—and uploading personal ID cards, family portraits, or house documents to random cloud converter servers creates genuine privacy risk.',
      'Here, adding a .heic or .heif file dynamically loads a sandboxed browser-side decoder directly into your tab memory. Because decoding happens entirely on your own CPU, personal photos never travel over the internet to an external server.',
      'As an extra privacy bonus for portal submissions and marketplace listings, drawing decoded pixels onto HTML5 Canvas automatically scrubs sensitive iPhone EXIF headers—including exact GPS home coordinates, lens serial metadata, and capture timestamps—while applying proper portrait/landscape orientation so vertical iPhone photos stay upright on Windows and Android.',
    ],
    benchmarkSummary:
      'Typical iPhone workflow: converting a 12-megapixel 1.9 MB iPhone HEIC shot at quality 88 produces a crisp ~2.1 MB universal JPG with GPS EXIF metadata scrubbed cleanly.',
    routeFaqs: [
      {
        id: 'heicjpg-ios',
        question: 'Does HEIC to JPG work directly on iPhone Safari without a computer?',
        answer:
          'Yes. Tap Choose images on your iPhone or iPad to pick photos from your Camera Roll or Files app, convert them locally to JPG, and save them individually or as a ZIP.',
      },
      {
        id: 'heicjpg-privacy',
        question: 'Does converting iPhone HEIC photos remove GPS location metadata?',
        answer:
          'Yes. Canvas encoding strips EXIF headers—including GPS coordinates and camera identifiers—while locking visual orientation upright.',
      },
      {
        id: 'heicjpg-setting',
        question: 'How can I stop my iPhone from saving future photos as HEIC?',
        answer:
          'On iOS, open Settings > Camera > Formats and choose "Most Compatible" instead of "High Efficiency" to capture standard JPGs automatically going forward.',
      },
      {
        id: 'heicjpg-live',
        question: 'What happens to iPhone Live Photos or Burst HEIC files?',
        answer:
          'The converter extracts the high-resolution primary still frame from your .heic/.heif container cleanly into a standard JPG photograph.',
      },
    ],
  },
  '/jpg-to-webp': {
    path: '/jpg-to-webp',
    defaultOutputFormat: 'webp',
    title: 'JPG to WebP Converter - Smaller Web Images Online', // 49 chars
    description:
      'Convert JPG photos into lighter WebP assets right in your browser with quality and resize controls. Free batch image converter for faster web pages.', // 145 chars
    h1: 'JPG to WebP Converter',
    subheading:
      'Shrink heavy JPG photographs into modern WebP images for faster websites—100% locally.',
    badgeText: 'JPG to WebP · Web Performance',
    introHeading: 'Why convert JPG to WebP?',
    introParagraphs: [
      'Large JPG hero banners and blog thumbnails slow down Core Web Vitals and Largest Contentful Paint scores. Switching photographic assets from JPG to WebP typically trims 25% to 35% off file weight at comparable perceived sharpness.',
      'Drag your site images into the drop zone, dial in lossy quality between 75 and 85, optionally cap max pixel width for responsive layouts, and inspect the before/after preview and exact KB savings before downloading your ZIP bundle.',
    ],
    deepGuideHeading: 'Optimizing Core Web Vitals & LCP Payloads with WebP Quality Tuning',
    deepGuideParagraphs: [
      'Google PageSpeed Insights and Core Web Vitals flag unoptimized JPEG hero images because Largest Contentful Paint (LCP) waits for the largest visible above-the-fold asset to finish downloading. Switching hero banners, WooCommerce/Shopify product galleries, and blog thumbnails from JPEG to WebP cuts transfer bytes significantly without downgrading perceived crispness on mobile 4G connections.',
      'Why does WebP outperform JPEG on modern websites? Standard JPEG compresses 8x8 pixel blocks independently using Huffman coding, which leaves faint blocking or color banding in skies and studio backgrounds at lower bitrates. WebP applies macroblock prediction inspired by the VP8 video codec alongside smarter entropy coding—delivering cleaner gradients at 25% to 38% smaller file sizes.',
      'For editorial blogs and ecommerce catalogs, combine two levers inside this tool: first cap maximum width at 1200–1600 px (since mobile phones and desktop content columns rarely need 4000 px raw width), then set WebP quality between 78 and 84. Always compare the before/after byte counter—for already heavily compressed tiny thumbnails, keeping quality around 82 prevents unnecessary generational softening.',
    ],
    benchmarkSummary:
      'Core Web Vitals example: resizing a 1.4 MB 3000px JPG blog hero to max 1600px width at WebP quality 80 commonly drops payload below 120 KB—over 90% bandwidth savings.',
    routeFaqs: [
      {
        id: 'jpgwebp-cwv',
        question: 'Will converting JPG to WebP improve Google PageSpeed and SEO scores?',
        answer:
          'Yes. Serving WebP assets resolves PageSpeed Insights "Serve images in next-gen formats" warnings and lowers Largest Contentful Paint load times on mobile networks.',
      },
      {
        id: 'jpgwebp-support',
        question: 'Do all modern browsers support WebP images in 2026?',
        answer:
          'Yes. Chrome, Safari, Firefox, Edge, iOS Safari, and Android browsers all natively render WebP images, covering over 97% of global web traffic.',
      },
      {
        id: 'jpgwebp-sweetspot',
        question: 'What quality slider number works best for JPG to WebP conversion?',
        answer:
          'Between 78 and 84 offers the strongest balance for ecommerce photos and blog banners—noticeably smaller than quality 90+ while preserving natural textures.',
      },
      {
        id: 'jpgwebp-larger',
        question: 'Why did an already compressed tiny JPG get slightly larger as WebP?',
        answer:
          'If a source JPG was saved at very aggressive low quality (e.g. quality 45), re-encoding at a higher WebP quality (90) tries to preserve the compression blocks. Lower the slider to 75–80 to shrink it cleanly.',
      },
    ],
  },
};

export const IMAGE_CONVERTER_FAQ: ImageConverterFaqItem[] = [
  {
    id: 'is-free',
    question: 'Is this free online image converter really free?',
    answer:
      'Yes. You can convert batches of images between JPG, PNG, WebP, AVIF, BMP, and ICO without watermarks, sign-ups, or usage subscriptions.',
  },
  {
    id: 'privacy-uploads',
    question: 'Are my images uploaded anywhere?',
    answer:
      'No. Every decoding, resizing, and Canvas encoding step runs locally in your own web browser. Your files never leave your computer or phone.',
  },
  {
    id: 'file-limits',
    question: 'Is there a file count or size limit?',
    answer:
      'Each batch accepts up to 50 files at a time, with a 25 MB limit per file so browser memory stays responsive on laptops and smartphones.',
  },
  {
    id: 'quality-loss',
    question: 'Does converting reduce image quality?',
    answer:
      'Converting to lossy formats (JPG, WebP, AVIF) discards subtle visual data according to the quality slider (default 90). Converting a raster image to PNG or BMP stores uncompressed or lossless pixel data, though decoding a lossy JPG first cannot restore detail that was already compressed away.',
  },
  {
    id: 'png-bigger-than-jpg',
    question: 'Why is my converted PNG much bigger than the original JPG?',
    answer:
      'JPG uses lossy photographic compression designed to make smooth gradients tiny, whereas PNG uses lossless compression that preserves every exact pixel value. A 300 KB JPG photograph often expands to 2 MB or more as PNG.',
  },
  {
    id: 'transparency',
    question: 'Does the converter keep transparent backgrounds?',
    answer:
      'Yes when converting to PNG, WebP, AVIF, or ICO. When converting transparent PNG, WebP, or SVG graphics to JPG or BMP (which have no alpha channel), the tool fills transparent pixels with your chosen background color (white by default) so they do not turn solid black.',
  },
  {
    id: 'exif-metadata',
    question: 'Does it keep EXIF camera or GPS location data?',
    answer:
      'No. Drawing images onto an HTML Canvas naturally removes EXIF metadata such as GPS coordinates, camera serial details, and orientation tags while baking visual orientation cleanly into the pixels.',
  },
  {
    id: 'avif-unavailable',
    question: 'Why is AVIF disabled or unavailable in my browser?',
    answer:
      'Browser engines support decoding AVIF widely, but encoding AVIF via canvas.toBlob depends on your specific browser version (Chrome and Firefox support it cleanly on most desktops, while some Safari or mobile browsers do not). The tool checks encoding support at runtime and disables unsupported output formats rather than silently giving you a mislabeled PNG.',
  },
  {
    id: 'heic-iphone',
    question: 'Can I convert HEIC and HEIF photos from my iPhone?',
    answer:
      'Yes. Drop .heic or .heif photos taken on iOS devices and the page loads a browser-side HEIC decoder on demand, converting them cleanly to JPG, PNG, or WebP right on your device.',
  },
  {
    id: 'animated-gifs',
    question: 'Do animated GIFs stay animated after conversion?',
    answer:
      'No. Browser Canvas decoding renders only the first frame of an animated GIF, producing a static image in your chosen output format.',
  },
  {
    id: 'works-offline',
    question: 'Does the image converter work offline once loaded?',
    answer:
      'Yes for standard formats (JPG, PNG, WebP, AVIF, SVG, BMP, ICO) and ZIP downloads once the page bundle has loaded. Note that if your first HEIC file is added while offline and the lazy HEIC decoder chunk was not yet cached, you will need a connection the first time that decoder downloads.',
  },
  {
    id: 'works-mobile',
    question: 'Does it work on iPhone and Android phones?',
    answer:
      'Yes. You can tap Choose images on iOS Safari or Android Chrome to pick from your photo library or Files app, adjust quality or resize rules, and save individual files or a ZIP archive directly to your phone.',
  },
];

export interface FormatComparisonRow {
  format: string;
  bestUse: string;
  transparency: string;
  compression: string;
  typicalSize: string;
  browserSupport: string;
}

export const FORMAT_COMPARISON_ROWS: FormatComparisonRow[] = [
  {
    format: 'JPG / JPEG',
    bestUse: 'Photographs, blog hero banners, camera exports, social posts',
    transparency: 'No (uses solid fill)',
    compression: 'Lossy',
    typicalSize: 'Small to medium',
    browserSupport: 'Universal (all browsers & apps)',
  },
  {
    format: 'PNG',
    bestUse: 'Logos, UI screenshots, crisp text, transparent overlays',
    transparency: 'Yes (full alpha channel)',
    compression: 'Lossless',
    typicalSize: 'Large for photos; compact for flat UI',
    browserSupport: 'Universal (all browsers & apps)',
  },
  {
    format: 'WebP',
    bestUse: 'Modern websites, ecommerce galleries, stickers & balanced web assets',
    transparency: 'Yes (full alpha channel)',
    compression: 'Lossy or lossless (lossy here)',
    typicalSize: 'Smaller than JPG & PNG',
    browserSupport: 'Modern Chrome, Safari, Edge, Firefox',
  },
  {
    format: 'AVIF',
    bestUse: 'Next-gen web photography where tiny byte size matters most',
    transparency: 'Yes (full alpha channel)',
    compression: 'Lossy (high efficiency)',
    typicalSize: 'Smallest for high-detail photos',
    browserSupport: 'Modern Chrome, Firefox, Edge (encoding varies on Safari)',
  },
  {
    format: 'BMP',
    bestUse: 'Legacy Windows software, raw pixel workflows, hardware tools',
    transparency: 'No (24-bit RGB)',
    compression: 'Uncompressed',
    typicalSize: 'Very large',
    browserSupport: 'Desktop OS & legacy viewers (heavy for web)',
  },
  {
    format: 'ICO',
    bestUse: 'Website favicons and Windows desktop application icons',
    transparency: 'Yes (multi-size PNG frames)',
    compression: 'Lossless PNG-in-ICO',
    typicalSize: 'Very small (multi-icon bundle)',
    browserSupport: 'All desktop browsers for favicons; Windows native',
  },
];

export interface PopularConversionItem {
  title: string;
  route?: ImageConverterRoutePath;
  explanation: string;
}

export const POPULAR_CONVERSIONS: PopularConversionItem[] = [
  {
    title: 'PNG to JPG',
    route: '/png-to-jpg',
    explanation:
      'People convert PNG to JPG when high-resolution screenshots or mockups are too large for email attachments, WordPress libraries, or upload forms. Setting a white background fill keeps transparent areas clean instead of turning dark.',
  },
  {
    title: 'JPG to PNG',
    explanation:
      'Designers convert JPG to PNG before importing graphics into presentation decks, print tools, or editors that prefer lossless editing baselines or exact pixel preservation—keeping in mind PNG files will be larger.',
  },
  {
    title: 'WebP to JPG',
    explanation:
      'Saving an image from a modern website often yields a .webp file that older desktop software, photo viewers, or submission portals still refuse to open. Converting WebP to JPG gives you an instant universal photo file.',
  },
  {
    title: 'WebP to PNG',
    route: '/webp-to-png',
    explanation:
      'WebP product cutouts and icons often include transparent backgrounds. Converting WebP to PNG keeps that transparency intact so you can layer the image inside PowerPoint, Photoshop, or Canva.',
  },
  {
    title: 'HEIC to JPG',
    route: '/heic-to-jpg',
    explanation:
      'iPhone camera rolls save Space-saving HEIC files that Windows PCs, Android devices, and many online forms cannot preview natively. Converting HEIC to JPG turns Apple camera shots into standard shareable photos.',
  },
  {
    title: 'AVIF to JPG',
    explanation:
      'Modern content networks serve AVIF images for ultra-low bandwidth, yet email clients and older design programs frequently fail to open them. Converting AVIF to JPG makes downloaded web images usable anywhere.',
  },
  {
    title: 'JPG to WebP',
    route: '/jpg-to-webp',
    explanation:
      'Website owners convert JPG to WebP to improve page speed and Core Web Vitals scores without visibly hurting product or blog photography, commonly cutting payload sizes by a quarter or more.',
  },
  {
    title: 'SVG to PNG',
    explanation:
      'Scalable SVG vector logos look crisp at any zoom level but are often blocked by social media profile uploaders and messaging apps. Rasterizing SVG to PNG lets you lock in exact dimensions with clean edges.',
  },
  {
    title: 'PNG to ICO',
    explanation:
      'Web developers convert square PNG brand marks into multi-size .ico bundles (combining 16px, 32px, 48px, and up to 256px frames) so website favicons and Windows shortcuts stay sharp on both standard and high-DPI screens.',
  },
];
