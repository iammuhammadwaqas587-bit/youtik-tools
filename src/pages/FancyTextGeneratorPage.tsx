import React, { useState, useMemo } from 'react';
import { ToolLayout, RelatedToolItem } from '../components/ToolLayout';
import { TOOLS_SEO_9 } from '../data/toolsSeo9';
import {
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  Sun,
  Moon,
  AlertTriangle,
} from 'lucide-react';

interface FancyTextGeneratorPageProps {
  onNavigate: (path: string) => void;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';

function mapChars(
  text: string,
  upperMap?: string[],
  lowerMap?: string[],
  digitMap?: string[]
): string {
  return Array.from(text)
    .map((ch) => {
      const ui = UPPER.indexOf(ch);
      if (ui !== -1 && upperMap?.[ui]) return upperMap[ui];
      const li = LOWER.indexOf(ch);
      if (li !== -1 && lowerMap?.[li]) return lowerMap[li];
      const di = DIGITS.indexOf(ch);
      if (di !== -1 && digitMap?.[di]) return digitMap[di];
      return ch;
    })
    .join('');
}

function makeRange(startUpper: number, startLower: number, startDigit?: number) {
  const u = Array.from({ length: 26 }, (_, i) => String.fromCodePoint(startUpper + i));
  const l = Array.from({ length: 26 }, (_, i) => String.fromCodePoint(startLower + i));
  const d =
    startDigit !== undefined
      ? Array.from({ length: 10 }, (_, i) => String.fromCodePoint(startDigit + i))
      : undefined;
  return { u, l, d };
}

function splitStr(s: string): string[] {
  return Array.from(s);
}

// Unicode mapping tables (A-Z, a-z, 0-9)
const BOLD_SERIF = makeRange(0x1d400, 0x1d41a, 0x1d7ce);
const ITALIC_SERIF = {
  u: makeRange(0x1d434, 0x1d44e).u,
  l: splitStr('𝑎𝑏𝑐𝑑𝑒𝑓𝑔ℎ𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧').map((c, i) =>
    i === 7 ? 'ℎ' : String.fromCodePoint(0x1d44e + i)
  ),
};
const BOLD_ITALIC_SERIF = makeRange(0x1d468, 0x1d482);
const SCRIPT = {
  u: splitStr('𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵'),
  l: splitStr('𝒶𝒷𝒸𝒹ℯ𝒻ℊ𝒽𝒾𝒿𝓀𝓁𝓂𝓃ℴ𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏'),
};
const BOLD_SCRIPT = makeRange(0x1d4d0, 0x1d4ea);
const FRAKTUR = {
  u: splitStr('𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ'),
  l: makeRange(0x1d51e, 0x1d51e).u, // lowercase starts at 0x1D51E
};
const BOLD_FRAKTUR = makeRange(0x1d56c, 0x1d586);
const DOUBLE_STRUCK = {
  u: splitStr('𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ'),
  l: makeRange(0x1d552, 0x1d552).u,
  d: makeRange(0x1d7d8, 0x1d7d8, 0x1d7d8).d,
};
const SANS_NORMAL = makeRange(0x1d5a0, 0x1d5ba, 0x1d7e2);
const SANS_BOLD = makeRange(0x1d5d4, 0x1d5ee, 0x1d7ec);
const SANS_ITALIC = makeRange(0x1d608, 0x1d622);
const SANS_BOLD_ITALIC = makeRange(0x1d63c, 0x1d656);
const MONOSPACE = makeRange(0x1d670, 0x1d68a, 0x1d7f6);

const CIRCLED = {
  u: makeRange(0x24b6, 0x24d0).u,
  l: makeRange(0x24b6, 0x24d0).l,
  d: splitStr('⓪①②③④⑤⑥⑦⑧⑨'),
};
const NEG_CIRCLED = {
  u: makeRange(0x1f150, 0x1f150).u,
  l: makeRange(0x1f150, 0x1f150).u,
  d: splitStr('⓿❶❷❸❹❺❻❼❽❾'),
};
const SQUARED = {
  u: makeRange(0x1f130, 0x1f130).u,
  l: makeRange(0x1f130, 0x1f130).u,
};
const NEG_SQUARED = {
  u: makeRange(0x1f170, 0x1f170).u,
  l: makeRange(0x1f170, 0x1f170).u,
};
const PARENTHESIZED = {
  u: makeRange(0x249c, 0x249c).u,
  l: makeRange(0x249c, 0x249c).u,
};
const SMALL_CAPS = {
  u: splitStr('ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ'),
  l: splitStr('ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ'),
};
const SUPERSCRIPT = {
  u: splitStr('ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾQᴿˢᵀᵁⱽᵂˣʸᶻ'),
  l: splitStr('ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖqʳˢᵗᵘᵛʷˣʸᶻ'),
  d: splitStr('⁰¹²³⁴⁵⁶⁷⁸⁹'),
};
const SUBSCRIPT = {
  u: splitStr('ₐbcdₑfgₕᵢⱼₖₗₘₙₒₚqᵣₛₜᵤᵥwₓyz'),
  l: splitStr('ₐbcdₑfgₕᵢⱼₖₗₘₙₒₚqᵣₛₜᵤᵥwₓyz'),
  d: splitStr('₀₁₂₃₄₅₆₇₈₉'),
};
const WIDE_FULLWIDTH = {
  u: makeRange(0xff21, 0xff41, 0xff10).u,
  l: makeRange(0xff21, 0xff41, 0xff10).l,
  d: makeRange(0xff21, 0xff41, 0xff10).d,
};
const BUBBLE_CURVY = {
  u: splitStr('ǟɮƈɖɛʄɢɦɨʝӄʟʍռօքզʀֆȶʊʋաӼʏʐ').map((c) => c.toUpperCase()),
  l: splitStr('ǟɮƈɖɛʄɢɦɨʝӄʟʍռօքզʀֆȶʊʋաӼʏʐ'),
};
const TINY_SMOOTH = {
  u: splitStr('ค๒ς๔єŦﻮђเןкɭ๓ภ๏קợгรՇยשฬאץչ'),
  l: splitStr('ค๒ς๔єŦﻮђเןкɭ๓ภ๏קợгรՇยשฬאץչ'),
};

const UPSIDE_DOWN_MAP: Record<string, string> = {
  a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ',
  n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z',
  A: '∀', B: '𐐒', C: 'Ɔ', D: 'ᗡ', E: 'Ǝ', F: 'Ⅎ', G: '⅁', H: 'H', I: 'I', J: 'ſ', K: '⋊', L: '˥', M: 'W',
  N: 'N', O: 'O', P: 'Ԁ', Q: 'Ό', R: 'ᴚ', S: 'S', T: '⊥', U: '∩', V: 'Λ', W: 'M', X: 'X', Y: '⅄', Z: 'Z',
  '0': '0', '1': 'Ɩ', '2': 'ᄅ', '3': 'Ɛ', '4': 'ㄣ', '5': 'ϛ', '6': '9', '7': 'ㄥ', '8': '8', '9': '6',
  '.': '˙', ',': "'", '?': '¿', '!': '¡', '(': ')', ')': '(',
};

const MIRROR_MAP: Record<string, string> = {
  a: 'ɒ', b: 'd', c: 'ɔ', d: 'b', e: 'ɘ', f: 'ꟻ', g: 'ǫ', h: 'ʜ', i: 'i', j: 'ꞁ', k: 'ʞ', l: 'l', m: 'm',
  n: 'ᴎ', o: 'o', p: 'q', q: 'p', r: 'ɿ', s: 'ꙅ', t: 'ƚ', u: 'u', v: 'v', w: 'w', x: 'x', y: 'ʏ', z: 'z',
  A: 'A', B: 'ᙠ', C: 'Ɔ', D: 'ᗡ', E: 'Ǝ', F: 'ꟻ', G: 'Ә', H: 'H', I: 'I', J: 'ᒐ', K: 'ꓘ', L: '⅃', M: 'M',
  N: 'И', O: 'O', P: 'ꟼ', Q: 'Ọ', R: 'Я', S: 'Ꙅ', T: 'T', U: 'U', V: 'V', W: 'W', X: 'X', Y: 'Y', Z: 'Ƹ',
};

function flipText(text: string): string {
  return Array.from(text)
    .reverse()
    .map((ch) => UPSIDE_DOWN_MAP[ch] || ch)
    .join('');
}

function mirrorText(text: string): string {
  return Array.from(text)
    .reverse()
    .map((ch) => MIRROR_MAP[ch] || ch)
    .join('');
}

function addCombining(text: string, mark: string): string {
  return Array.from(text)
    .map((ch) => (ch === ' ' || ch === '\n' ? ch : `${ch}${mark}`))
    .join('');
}

interface StyleResult {
  id: string;
  label: string;
  output: string;
}

function generateFancyStyles(input: string): StyleResult[] {
  const txt = input || 'YouTikTools';
  const bold = mapChars(txt, BOLD_SERIF.u, BOLD_SERIF.l, BOLD_SERIF.d);
  const italic = mapChars(txt, ITALIC_SERIF.u, ITALIC_SERIF.l);
  const boldItalic = mapChars(txt, BOLD_ITALIC_SERIF.u, BOLD_ITALIC_SERIF.l);
  const script = mapChars(txt, SCRIPT.u, SCRIPT.l);
  const boldScript = mapChars(txt, BOLD_SCRIPT.u, BOLD_SCRIPT.l);
  const fraktur = mapChars(txt, FRAKTUR.u, FRAKTUR.l);
  const boldFraktur = mapChars(txt, BOLD_FRAKTUR.u, BOLD_FRAKTUR.l);
  const doubleStruck = mapChars(txt, DOUBLE_STRUCK.u, DOUBLE_STRUCK.l, DOUBLE_STRUCK.d);
  const sans = mapChars(txt, SANS_NORMAL.u, SANS_NORMAL.l, SANS_NORMAL.d);
  const sansBold = mapChars(txt, SANS_BOLD.u, SANS_BOLD.l, SANS_BOLD.d);
  const sansItalic = mapChars(txt, SANS_ITALIC.u, SANS_ITALIC.l);
  const sansBoldItalic = mapChars(txt, SANS_BOLD_ITALIC.u, SANS_BOLD_ITALIC.l);
  const monospace = mapChars(txt, MONOSPACE.u, MONOSPACE.l, MONOSPACE.d);
  const circled = mapChars(txt, CIRCLED.u, CIRCLED.l, CIRCLED.d);
  const negCircled = mapChars(txt, NEG_CIRCLED.u, NEG_CIRCLED.l, NEG_CIRCLED.d);
  const squared = mapChars(txt, SQUARED.u, SQUARED.l);
  const negSquared = mapChars(txt, NEG_SQUARED.u, NEG_SQUARED.l);
  const parenthesized = mapChars(txt, PARENTHESIZED.u, PARENTHESIZED.l);
  const smallCaps = mapChars(txt, SMALL_CAPS.u, SMALL_CAPS.l);
  const superscript = mapChars(txt, SUPERSCRIPT.u, SUPERSCRIPT.l, SUPERSCRIPT.d);
  const subscript = mapChars(txt, SUBSCRIPT.u, SUBSCRIPT.l, SUBSCRIPT.d);
  const wide = mapChars(txt, WIDE_FULLWIDTH.u, WIDE_FULLWIDTH.l, WIDE_FULLWIDTH.d);
  const bubble = mapChars(txt, BUBBLE_CURVY.u, BUBBLE_CURVY.l);
  const tinySmooth = mapChars(txt, TINY_SMOOTH.u, TINY_SMOOTH.l);

  return [
    { id: 'bold-serif', label: 'Bold Serif', output: bold },
    { id: 'italic-serif', label: 'Italic Serif', output: italic },
    { id: 'bold-italic-serif', label: 'Bold Italic Serif', output: boldItalic },
    { id: 'script', label: 'Cursive Script', output: script },
    { id: 'bold-script', label: 'Bold Cursive Script', output: boldScript },
    { id: 'fraktur', label: 'Gothic Fraktur', output: fraktur },
    { id: 'bold-fraktur', label: 'Bold Gothic Fraktur', output: boldFraktur },
    { id: 'double-struck', label: 'Double-Struck Outline', output: doubleStruck },
    { id: 'monospace', label: 'Typewriter Monospace', output: monospace },
    { id: 'sans-normal', label: 'Clean Sans-Serif', output: sans },
    { id: 'sans-bold', label: 'Sans-Serif Bold', output: sansBold },
    { id: 'sans-italic', label: 'Sans-Serif Italic', output: sansItalic },
    { id: 'sans-bold-italic', label: 'Sans Bold Italic', output: sansBoldItalic },
    { id: 'circled', label: 'Circled Bubbles', output: circled },
    { id: 'neg-circled', label: 'Filled Dark Circles', output: negCircled },
    { id: 'squared', label: 'Squared Boxes', output: squared },
    { id: 'neg-squared', label: 'Filled Squares', output: negSquared },
    { id: 'parenthesized', label: 'Parenthesized', output: parenthesized },
    { id: 'small-caps', label: 'Small Caps', output: smallCaps },
    { id: 'superscript', label: 'Superscript Tiny', output: superscript },
    { id: 'subscript', label: 'Subscript', output: subscript },
    { id: 'upside-down', label: 'Upside-Down', output: flipText(txt) },
    { id: 'mirrored', label: 'Mirrored Reverse', output: mirrorText(txt) },
    { id: 'wide', label: 'Aesthetic Wide', output: wide },
    { id: 'strikethrough', label: 'Strikethrough', output: addCombining(txt, '\u0336') },
    { id: 'underline', label: 'Underline', output: addCombining(txt, '\u0332') },
    { id: 'double-underline', label: 'Double Underline', output: addCombining(txt, '\u0333') },
    { id: 'slash', label: 'Slash Through', output: addCombining(txt, '\u0338') },
    { id: 'dotted', label: 'Dotted Above', output: addCombining(txt, '\u0307') },
    { id: 'wavy-underline', label: 'Wavy Underline', output: addCombining(txt, '\u0330') },
    { id: 'bubble-curvy', label: 'Curvy Bubble Style', output: bubble },
    { id: 'tiny-smooth', label: 'Exotic Smooth', output: tinySmooth },
    { id: 'overline', label: 'Overline Top', output: addCombining(txt, '\u0305') },
    { id: 'cross-above', label: 'X-Marked Above', output: addCombining(txt, '\u033D') },
    { id: 'wrap-star-sh', label: 'Star Wings ★彡', output: `★彡 ${boldScript} 彡★` },
    { id: 'wrap-heart', label: 'Heart Frame ♡', output: `♡ ${script} ♡` },
    { id: 'wrap-royal', label: 'Royal Brackets ꧁꧂', output: `꧁ ${boldFraktur} ꧂` },
    { id: 'wrap-jp', label: 'Japanese Corner 「」', output: `「 ${smallCaps} 」` },
    { id: 'wrap-crown', label: 'Crown Frame 👑', output: `👑✨ ${sansBold} ✨👑` },
    { id: 'wrap-music', label: 'Music Notes 🎵', output: `🎵🎶 ${sansItalic} 🎶🎵` },
    { id: 'wrap-sparkle', label: 'Sparkle Banner ✨', output: `✨✦ ${doubleStruck} ✦✨` },
    { id: 'wrap-arrow', label: 'Arrow Tag ➤', output: `➤➤ ${monospace} ◄◄` },
    { id: 'wrap-fire', label: 'Gamer Badge 🔥', output: `🔥⚡ ${sansBoldItalic} ⚡🔥` },
    { id: 'wrap-divider', label: 'Minimalist Line ━', output: `━━ ${wide} ━━` },
  ];
}

const SYMBOL_GROUPS: { title: string; symbols: string[] }[] = [
  { title: 'Hearts & Love', symbols: ['♡', '♥', '❤', '❥', '❣', '💕', '💖', '💗', '🖤', '🤍'] },
  { title: 'Stars & Sparkles', symbols: ['★', '☆', '✦', '✧', '✩', '✪', '✫', '✨', '🌟', '⚡'] },
  { title: 'Arrows & Pointers', symbols: ['→', '←', '↑', '↓', '➤', '➢', '➜', '➔', '»', '«'] },
  { title: 'Crowns & Decor', symbols: ['👑', '꧁', '꧂', '彡', '「', '」', '『', '』', '【', '】'] },
  { title: 'Music & Media', symbols: ['♩', '♪', '♫', '♬', '🎵', '🎶', '🎧', '🎤', '📷', '🎬'] },
  { title: 'Currency & Math', symbols: ['₨', '$', '€', '£', '¥', '₹', '±', '×', '÷', '∞', '≈', '✓', '✔', '✕'] },
];

export const FancyTextGeneratorPage: React.FC<FancyTextGeneratorPageProps> = ({ onNavigate }) => {
  const seo = TOOLS_SEO_9['/fancy-text-generator'];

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

  const [inputText, setInputText] = useState<string>('YouTikTools');
  const [activeTab, setActiveTab] = useState<'fonts' | 'symbols' | 'bios'>('fonts');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const generatedStyles = useMemo(() => generateFancyStyles(inputText), [inputText]);

  const displayWord = inputText.trim() || 'YourName';
  const boldWord = mapChars(displayWord, SANS_BOLD.u, SANS_BOLD.l, SANS_BOLD.d);
  const scriptWord = mapChars(displayWord, BOLD_SCRIPT.u, BOLD_SCRIPT.l);
  const smallCapsWord = mapChars(displayWord, SMALL_CAPS.u, SMALL_CAPS.l);

  const bioTemplates = [
    {
      platform: 'Instagram Bio',
      text: `✨ ${boldWord} ✨\n📍 Lahore, Pakistan\n📸 Photography · Daily Notes\n👇 Latest updates below`,
    },
    {
      platform: 'TikTok Bio',
      text: `🎬 ${scriptWord} 🎵\n🔥 Daily Clips & Tutorials\n💬 DM for collabs\n✨ Goal: 100K Family`,
    },
    {
      platform: 'YouTube Channel Bio',
      text: `「 ${smallCapsWord} 」\n🎥 Tech, Reviews & Step-by-Step Guides\n📅 New videos every week\n🔔 Subscribe & turn on alerts!`,
    },
    {
      platform: 'Gaming Name (PUBG / Free Fire)',
      text: `꧁★ ${boldWord} ★꧂`,
    },
    {
      platform: 'Gaming Clan Tag',
      text: `⚡彡${smallCapsWord}彡⚡`,
    },
    {
      platform: 'Aesthetic Minimal Bio',
      text: `♡ ${scriptWord} ♡ | ☕ Coffee · Books · Code`,
    },
  ];

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleReset = () => {
    setInputText('YouTikTools');
    setCopiedId(null);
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
  const subtleText = isDarkTheme ? 'text-slate-400' : 'text-slate-500';
  const focusRing =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600';

  const relatedTools: RelatedToolItem[] = [
    {
      name: 'YouTube Tag Generator',
      path: '/youtube-tag-generator',
      description: 'Generate SEO tags, hashtags & title ideas in English and Urdu.',
      icon: '🏷️',
    },
    {
      name: 'QR Code Generator',
      path: '/qr-code-generator',
      description: 'Create branded PNG & SVG QR codes for social links and Wi-Fi.',
      icon: '📱',
    },
    {
      name: 'YouTube Thumbnails',
      path: '/youtube-thumbnail-downloader',
      description: 'Preview and save 1280×720 HD thumbnails from YouTube links.',
      icon: '📸',
    },
    {
      name: 'Image Format Converter',
      path: '/image-converter',
      description: 'Convert PNG, WebP, HEIC & JPG images privately in browser.',
      icon: '🖼️',
    },
    {
      name: 'Image to Text (OCR)',
      path: '/image-to-text',
      description: 'Extract editable English and Urdu text from screenshots or PDFs.',
      icon: '📝',
    },
  ];

  return (
    <ToolLayout
      title={seo.h1}
      badgeText="44 Unicode Styles & Bio Templates"
      badgeIcon={<Sparkles className="h-3.5 w-3.5 text-amber-500" />}
      description="Type or paste any text to instantly generate 40+ stylish Unicode fonts, combining decorations, clickable symbols, and ready-to-paste Instagram, TikTok, YouTube, and gaming bios."
      howItWorks={{
        heading: 'How the Unicode Fancy Text Generator Works',
        text: 'Each letter (A–Z, a–z) and digit (0–9) is translated into standard mathematical or decorative Unicode characters in real time inside your browser—any unmapped character stays untouched.',
        steps: [
          {
            number: 1,
            title: 'Type or Paste Your Text',
            description:
              'Enter a name, bio line, or channel title into the input box above—everything updates live.',
          },
          {
            number: 2,
            title: 'Pick a Font, Symbol, or Bio Template',
            description:
              'Browse 40+ stylish fonts, switch to Symbols & Special Characters, or grab ready-made social and gaming bios.',
          },
          {
            number: 3,
            title: 'Copy & Paste Anywhere',
            description:
              'Click Copy next to any style and paste it into Instagram, TikTok, YouTube, WhatsApp, or game nicknames.',
          },
        ],
      }}
      tips={[
        'Clean Sans Bold, Cursive Script, and Monospace styles render reliably across nearly all Android, iPhone, and desktop apps.',
        'Avoid pasting heavily stacked combining characters into strict game username fields that limit character count.',
        'Use standard plain text for passwords, email addresses, and official paperwork.',
      ]}
      faqs={seo.faqs}
      relatedTools={relatedTools}
      relatedHeading="Related Tools"
      relatedSubheading="Explore creator SEO tags, thumbnail downloads, and custom QR generators."
      onNavigate={onNavigate}
      showResponsibleUse={false}
      toolPath="/fancy-text-generator"
    >
      <div className={`rounded-2xl border p-3.5 sm:p-6 space-y-5 transition-colors ${shellSurface}`}>
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="text-xs font-extrabold flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500" aria-hidden="true" />
            <span>{generatedStyles.length} Live Unicode Styles</span>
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

        {/* Accessibility & Compatibility Warning */}
        <div
          role="note"
          className={`rounded-xl border p-3.5 text-xs leading-relaxed flex items-start gap-2.5 ${
            isDarkTheme
              ? 'bg-amber-950/45 border-amber-700 text-amber-100'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Compatibility &amp; Accessibility Note:</strong> Fancy text uses Unicode symbols.
            It may not display correctly on every app or device, and screen readers may not read it
            properly, so avoid it for important text such as passwords, emails or official
            documents.
          </p>
        </div>

        {/* Input Box */}
        <section className={`rounded-2xl border p-4 space-y-2 ${cardSurface}`}>
          <label htmlFor="fancy-text-input" className="block text-xs font-bold">
            Type or Paste Text Here
          </label>
          <textarea
            id="fancy-text-input"
            rows={2}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your name, bio, or gaming tag..."
            className={`w-full p-3 rounded-xl border text-sm sm:text-base resize-y ${inputSurface} ${focusRing}`}
          />
        </section>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Fancy text sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'fonts'}
            onClick={() => setActiveTab('fonts')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              activeTab === 'fonts'
                ? 'bg-red-600 text-white'
                : `${cardSurface} border hover:border-red-400`
            } ${focusRing}`}
          >
            Fancy fonts ({generatedStyles.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'symbols'}
            onClick={() => setActiveTab('symbols')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              activeTab === 'symbols'
                ? 'bg-red-600 text-white'
                : `${cardSurface} border hover:border-red-400`
            } ${focusRing}`}
          >
            Symbols &amp; special characters
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'bios'}
            onClick={() => setActiveTab('bios')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              activeTab === 'bios'
                ? 'bg-red-600 text-white'
                : `${cardSurface} border hover:border-red-400`
            } ${focusRing}`}
          >
            Name &amp; bio ideas
          </button>
        </div>

        {/* Tab 1: 40+ Fancy Fonts */}
        {activeTab === 'fonts' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {generatedStyles.map((style) => (
              <div
                key={style.id}
                className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 ${cardSurface}`}
              >
                <div className="min-w-0 flex-1">
                  <div className={`text-[10px] font-bold uppercase tracking-wider ${subtleText}`}>
                    {style.label}
                  </div>
                  <div className="text-sm sm:text-base mt-1 break-all select-all">
                    {style.output}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(style.output, style.id)}
                  aria-label={`Copy ${style.label} text`}
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                    copiedId === style.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900 text-white dark:bg-red-600'
                  } ${focusRing}`}
                >
                  {copiedId === style.id ? (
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
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Symbols & Special Characters */}
        {activeTab === 'symbols' && (
          <div className="space-y-4">
            {SYMBOL_GROUPS.map((group) => (
              <div key={group.title} className={`rounded-2xl border p-4 space-y-2.5 ${cardSurface}`}>
                <h2 className="text-xs font-extrabold uppercase tracking-wider">{group.title}</h2>
                <div className="flex flex-wrap gap-2">
                  {group.symbols.map((sym, idx) => {
                    const symId = `${group.title}-${idx}`;
                    return (
                      <button
                        key={symId}
                        type="button"
                        onClick={() => handleCopy(sym, symId)}
                        title={`Copy ${sym}`}
                        className={`min-w-[44px] h-11 px-3 rounded-xl border text-base font-semibold cursor-pointer transition-colors flex items-center justify-center ${
                          copiedId === symId
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : `${subSurface} hover:border-red-400`
                        } ${focusRing}`}
                      >
                        {copiedId === symId ? '✓' : sym}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Name & Bio Ideas */}
        {activeTab === 'bios' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {bioTemplates.map((tpl, idx) => {
              const id = `bio-${idx}`;
              return (
                <div
                  key={id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${cardSurface}`}
                >
                  <div className="space-y-1.5">
                    <div className={`text-[11px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400`}>
                      {tpl.platform}
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed">
                      {tpl.text}
                    </pre>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(tpl.text, id)}
                    className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      copiedId === id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 text-white dark:bg-red-600'
                    } ${focusRing}`}
                  >
                    {copiedId === id ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copied Bio!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Template</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ToolLayout>
  );
};
