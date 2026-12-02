import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { BLOG_POSTS, type BlogPost } from '../src/data/blogPosts';

const OUT_DIR = path.resolve(process.cwd(), 'public', 'blog-assets', 'covers');
fs.mkdirSync(OUT_DIR, { recursive: true });

interface ThemeSpec {
  id: string;
  bgStart: string;
  bgEnd: string;
  accent1: string;
  accent2: string;
  glow: string;
  badgeBg: string;
  badgeText: string;
  motif:
    | 'video'
    | 'audio'
    | 'shorts'
    | 'finance'
    | 'ocr'
    | 'thumbnail'
    | 'compress'
    | 'image'
    | 'player'
    | 'qr'
    | 'ramadan'
    | 'islamic'
    | 'pakistan'
    | 'education';
}

function hashSlug(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function detectTheme(post: BlogPost, h: number): ThemeSpec {
  const hay = `${post.slug} ${post.category} ${post.tags.join(' ')}`.toLowerCase();

  // Palettes rotate subtly per hash variation so even posts in the same cluster get unique color balances
  const variant = h % 3;

  if (hay.includes('ramadan') || hay.includes('sehri') || hay.includes('iftar') || hay.includes('hijri') || hay.includes('prayer')) {
    const palettes = [
      { bgStart: '#061A2B', bgEnd: '#0D334D', accent1: '#FBBF24', accent2: '#38BDF8', glow: '#0EA5E9' },
      { bgStart: '#0B172A', bgEnd: '#1A2D4F', accent1: '#F59E0B', accent2: '#34D399', glow: '#10B981' },
      { bgStart: '#141B34', bgEnd: '#252659', accent1: '#FCD34D', accent2: '#A78BFA', glow: '#8B5CF6' },
    ];
    const p = palettes[variant];
    return { ...p, id: 'ramadan', badgeBg: 'rgba(251,191,36,0.16)', badgeText: '#FDE68A', motif: 'ramadan' };
  }

  if (hay.includes('zakat') || hay.includes('wirasat') || hay.includes('islamic') || hay.includes('muslim') || hay.includes('names')) {
    const palettes = [
      { bgStart: '#05231C', bgEnd: '#0B4635', accent1: '#34D399', accent2: '#FBBF24', glow: '#10B981' },
      { bgStart: '#07242A', bgEnd: '#0E4852', accent1: '#2DD4BF', accent2: '#F59E0B', glow: '#14B8A6' },
      { bgStart: '#0C2318', bgEnd: '#19452C', accent1: '#4ADE80', accent2: '#FDE047', glow: '#22C55E' },
    ];
    const p = palettes[variant];
    return { ...p, id: 'islamic', badgeBg: 'rgba(52,211,153,0.16)', badgeText: '#A7F3D0', motif: 'islamic' };
  }

  if (hay.includes('mp3') || hay.includes('audio') || hay.includes('wav') || hay.includes('ringtone') || hay.includes('sound')) {
    const palettes = [
      { bgStart: '#1A0F2E', bgEnd: '#32185E', accent1: '#C084FC', accent2: '#38BDF8', glow: '#A855F7' },
      { bgStart: '#1E1136', bgEnd: '#431454', accent1: '#F472B6', accent2: '#818CF8', glow: '#EC4899' },
      { bgStart: '#131636', bgEnd: '#29225C', accent1: '#818CF8', accent2: '#22D3EE', glow: '#6366F1' },
    ];
    const p = palettes[variant];
    return { ...p, id: 'audio', badgeBg: 'rgba(192,132,252,0.18)', badgeText: '#E9D5FF', motif: 'audio' };
  }

  if (hay.includes('earnings') || hay.includes('rpm') || hay.includes('cpm') || hay.includes('tax') || hay.includes('currency') || hay.includes('gold') || hay.includes('pkr')) {
    const palettes = [
      { bgStart: '#091D1A', bgEnd: '#123A32', accent1: '#10B981', accent2: '#FBBF24', glow: '#059669' },
      { bgStart: '#0F1E2E', bgEnd: '#173A4A', accent1: '#2DD4BF', accent2: '#F59E0B', glow: '#0D9488' },
      { bgStart: '#141B14', bgEnd: '#233821', accent1: '#4ADE80', accent2: '#FACC15', glow: '#16A34A' },
    ];
    const p = palettes[variant];
    return { ...p, id: 'finance', badgeBg: 'rgba(16,185,129,0.18)', badgeText: '#A7F3D0', motif: 'finance' };
  }

  if (hay.includes('marla') || hay.includes('kanal') || hay.includes('lesco') || hay.includes('electricity') || hay.includes('cnic') || hay.includes('pakistan')) {
    const palettes = [
      { bgStart: '#07221B', bgEnd: '#104436', accent1: '#22C55E', accent2: '#38BDF8', glow: '#16A34A' },
      { bgStart: '#121B28', bgEnd: '#1C354D', accent1: '#38BDF8', accent2: '#34D399', glow: '#0284C7' },
      { bgStart: '#1B1910', bgEnd: '#3B3418', accent1: '#FACC15', accent2: '#4ADE80', glow: '#EAB308' },
    ];
    const p = palettes[variant];
    return { ...p, id: 'pakistan', badgeBg: 'rgba(34,197,94,0.18)', badgeText: '#BBF7D0', motif: 'pakistan' };
  }

  if (hay.includes('ocr') || hay.includes('subtitle') || hay.includes('srt') || hay.includes('vtt') || hay.includes('transcript') || hay.includes('caption') || hay.includes('script')) {
    const palettes = [
      { bgStart: '#0F172A', bgEnd: '#1E293B', accent1: '#38BDF8', accent2: '#A78BFA', glow: '#0EA5E9' },
      { bgStart: '#111827', bgEnd: '#26294A', accent1: '#60A5FA', accent2: '#34D399', glow: '#3B82F6' },
      { bgStart: '#131629', bgEnd: '#212D4A', accent1: '#22D3EE', accent2: '#F472B6', glow: '#06B6D4' },
    ];
    const p = palettes[variant];
    return { ...p, id: 'ocr', badgeBg: 'rgba(56,189,248,0.18)', badgeText: '#BAE6FD', motif: 'ocr' };
  }

  if (hay.includes('thumbnail') || hay.includes('tag') || hay.includes('fancy-text') || hay.includes('ctr')) {
    const palettes = [
      { bgStart: '#230D1B', bgEnd: '#47132E', accent1: '#FB7185', accent2: '#FBBF24', glow: '#E11D48' },
      { bgStart: '#261013', bgEnd: '#521A20', accent1: '#F87171', accent2: '#FCD34D', glow: '#DC2626' },
      { bgStart: '#211229', bgEnd: '#461C54', accent1: '#F472B6', accent2: '#FB923C', glow: '#DB2777' },
    ];
    const p = palettes[variant];
    return { ...p, id: 'thumbnail', badgeBg: 'rgba(251,113,133,0.18)', badgeText: '#FECDD3', motif: 'thumbnail' };
  }

  if (hay.includes('compress') || hay.includes('bitrate') || hay.includes('file-size')) {
    const palettes = [
      { bgStart: '#1D120D', bgEnd: '#3F2114', accent1: '#FB923C', accent2: '#FACC15', glow: '#EA580C' },
      { bgStart: '#18141E', bgEnd: '#362340', accent1: '#F97316', accent2: '#38BDF8', glow: '#EA580C' },
      { bgStart: '#1C1414', bgEnd: '#42201E', accent1: '#FB7185', accent2: '#FB923C', glow: '#E11D48' },
    ];
    const p = palettes[variant];
    return { ...p, id: 'compress', badgeBg: 'rgba(251,146,60,0.18)', badgeText: '#FED7AA', motif: 'compress' };
  }

  if (hay.includes('passport') || hay.includes('heic') || hay.includes('webp') || hay.includes('png') || hay.includes('image')) {
    const palettes = [
      { bgStart: '#0B1D26', bgEnd: '#143B4D', accent1: '#2DD4BF', accent2: '#60A5FA', glow: '#0D9488' },
      { bgStart: '#111B2E', bgEnd: '#1B365D', accent1: '#38BDF8', accent2: '#A78BFA', glow: '#0284C7' },
      { bgStart: '#17182B', bgEnd: '#2F2654', accent1: '#818CF8', accent2: '#2DD4BF', glow: '#6366F1' },
    ];
    const p = palettes[variant];
    return { ...p, id: 'image', badgeBg: 'rgba(45,212,191,0.18)', badgeText: '#99F6E4', motif: 'image' };
  }

  if (hay.includes('shorts') || hay.includes('tiktok') || hay.includes('reels') || hay.includes('aspect-ratio') || hay.includes('9-16')) {
    const palettes = [
      { bgStart: '#190F26', bgEnd: '#3B1547', accent1: '#F43F5E', accent2: '#22D3EE', glow: '#E11D48' },
      { bgStart: '#0D1C2B', bgEnd: '#1D2B54', accent1: '#22D3EE', accent2: '#FB7185', glow: '#06B6D4' },
      { bgStart: '#1E111E', bgEnd: '#421636', accent1: '#EC4899', accent2: '#FBBF24', glow: '#DB2777' },
    ];
    const p = palettes[variant];
    return { ...p, id: 'shorts', badgeBg: 'rgba(244,63,94,0.18)', badgeText: '#FECDD3', motif: 'shorts' };
  }

  if (hay.includes('qr') || hay.includes('metadata') || hay.includes('fps') || hay.includes('resolution') || hay.includes('frame-extractor')) {
    const palettes = [
      { bgStart: '#0B1324', bgEnd: '#162544', accent1: '#38BDF8', accent2: '#4ADE80', glow: '#0EA5E9' },
      { bgStart: '#0E1726', bgEnd: '#1D3248', accent1: '#22D3EE', accent2: '#FACC15', glow: '#06B6D4' },
      { bgStart: '#121329', bgEnd: '#252652', accent1: '#818CF8', accent2: '#34D399', glow: '#6366F1' },
    ];
    const p = palettes[variant];
    return { ...p, id: 'qr', badgeBg: 'rgba(56,189,248,0.18)', badgeText: '#BAE6FD', motif: 'qr' };
  }

  if (hay.includes('gpa') || hay.includes('cgpa') || hay.includes('age') || hay.includes('percentage') || hay.includes('study') || hay.includes('player')) {
    const palettes = [
      { bgStart: '#0D192B', bgEnd: '#1B365C', accent1: '#60A5FA', accent2: '#34D399', glow: '#2563EB' },
      { bgStart: '#131630', bgEnd: '#27295E', accent1: '#818CF8', accent2: '#FBBF24', glow: '#4F46E5' },
      { bgStart: '#0C1E26', bgEnd: '#19404F', accent1: '#2DD4BF', accent2: '#60A5FA', glow: '#0D9488' },
    ];
    const p = palettes[variant];
    return { ...p, id: 'education', badgeBg: 'rgba(96,165,250,0.18)', badgeText: '#BFDBFE', motif: hay.includes('player') ? 'player' : 'education' };
  }

  // Default creator & video palette rotation (6 distinct sub-variants so 50+ creator guides look clearly distinct)
  const creatorPalettes = [
    { bgStart: '#190B10', bgEnd: '#3B121D', accent1: '#EF4444', accent2: '#F59E0B', glow: '#DC2626' },
    { bgStart: '#0F1524', bgEnd: '#24294A', accent1: '#F43F5E', accent2: '#38BDF8', glow: '#E11D48' },
    { bgStart: '#151226', bgEnd: '#2E214D', accent1: '#FB7185', accent2: '#A78BFA', glow: '#DB2777' },
    { bgStart: '#1C110D', bgEnd: '#422216', accent1: '#F97316', accent2: '#F43F5E', glow: '#EA580C' },
    { bgStart: '#0B1824', bgEnd: '#1A344D', accent1: '#38BDF8', accent2: '#FB7185', glow: '#0284C7' },
    { bgStart: '#14141F', bgEnd: '#2C233B', accent1: '#E11D48', accent2: '#2DD4BF', glow: '#BE123C' },
  ];
  const cp = creatorPalettes[h % creatorPalettes.length];
  return { ...cp, id: 'video', badgeBg: 'rgba(239,68,68,0.18)', badgeText: '#FECACA', motif: 'video' };
}

function wrapTitle(title: string, maxCharsPerLine = 32, maxLines = 3): string[] {
  const words = title.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length === maxLines - 1) break;
    }
  }

  if (lines.length < maxLines && current) {
    const usedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
    const remainingWords = words.slice(usedWords);
    let lastLine = remainingWords.join(' ');
    if (lastLine.length > maxCharsPerLine + 2) {
      lastLine = lastLine.slice(0, maxCharsPerLine - 1).trimEnd() + '…';
    }
    lines.push(lastLine);
  }

  return lines.slice(0, maxLines);
}

function renderMotifSvg(motif: ThemeSpec['motif'], h: number, accent1: string, accent2: string): string {
  const shiftY = (h % 19) - 9;
  const shiftX = ((h >> 4) % 19) - 9;
  const rot = ((h >> 8) % 15) - 7;

  // Positioned around center-right panel (cx ≈ 955, cy ≈ 315)
  switch (motif) {
    case 'audio': {
      const bars = Array.from({ length: 18 }, (_, i) => {
        const barH = 38 + ((h * (i + 3) * 17) % 155);
        const x = 805 + i * 17;
        const y = 315 - barH / 2 + shiftY;
        const fill = i % 2 === 0 ? accent1 : accent2;
        return `<rect x="${x}" y="${y}" width="9" height="${barH}" rx="4.5" fill="${fill}" opacity="${0.72 + (i % 3) * 0.1}"/>`;
      }).join('');
      return `
        <g transform="translate(${shiftX}, 0)">
          <rect x="780" y="155" width="350" height="320" rx="28" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
          ${bars}
          <circle cx="955" cy="195" r="14" fill="none" stroke="${accent2}" stroke-width="2" opacity="0.6"/>
          <text x="955" y="452" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="700" fill="rgba(255,255,255,0.75)">MP3 · WAV · 320 KBPS</text>
        </g>`;
    }
    case 'finance': {
      const heights = [64, 96, 84, 134, 168, 208].map((v, i) => v + (((h >> (i * 2)) % 28) - 10));
      const bars = heights.map((bh, i) => {
        const x = 825 + i * 44;
        const y = 408 - bh;
        const fill = i >= 4 ? accent2 : accent1;
        return `<rect x="${x}" y="${y}" width="28" height="${bh}" rx="6" fill="${fill}" opacity="${0.65 + i * 0.06}"/>`;
      }).join('');
      return `
        <g transform="translate(${shiftX}, ${shiftY})">
          <rect x="790" y="145" width="335" height="335" rx="28" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
          <line x1="815" y1="408" x2="1098" y2="408" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
          ${bars}
          <polyline points="838,318 882,286 926,298 970,248 1014,210 1068,175" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="1068" cy="175" r="7" fill="${accent2}"/>
          <text x="958" y="448" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="700" fill="rgba(255,255,255,0.8)">USD / PKR · RPM · SLABS</text>
        </g>`;
    }
    case 'ramadan': {
      return `
        <g transform="translate(${shiftX}, ${shiftY}) rotate(${rot} 955 315)">
          <defs>
            <mask id="crescentCut">
              <rect x="790" y="145" width="330" height="340" fill="white"/>
              <circle cx="988" cy="268" r="72" fill="black"/>
            </mask>
          </defs>
          <rect x="790" y="145" width="330" height="340" rx="28" fill="rgba(255,255,255,0.05)" stroke="rgba(251,191,36,0.25)" stroke-width="1.5"/>
          <circle cx="952" cy="290" r="84" fill="${accent1}" opacity="0.94" mask="url(#crescentCut)"/>
          <polygon points="1032,226 1039,243 1057,245 1043,257 1047,275 1032,265 1017,275 1021,257 1007,245 1025,243" fill="${accent2}"/>
          <circle cx="848" cy="212" r="4" fill="${accent2}" opacity="0.8"/>
          <circle cx="1065" cy="368" r="5" fill="${accent1}" opacity="0.7"/>
          <text x="955" y="445" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="700" fill="rgba(255,255,255,0.85)">HIJRI · SEHRI &amp; IFTAR</text>
        </g>`;
    }
    case 'islamic': {
      return `
        <g transform="translate(${shiftX}, ${shiftY})">
          <rect x="790" y="145" width="330" height="340" rx="28" fill="rgba(255,255,255,0.05)" stroke="rgba(52,211,153,0.28)" stroke-width="1.5"/>
          <polygon points="955,188 1042,275 955,362 868,275" fill="none" stroke="${accent1}" stroke-width="3" opacity="0.9"/>
          <rect x="893" y="213" width="124" height="124" fill="none" stroke="${accent2}" stroke-width="3" opacity="0.85"/>
          <circle cx="955" cy="275" r="28" fill="${accent1}" opacity="0.25" stroke="${accent1}" stroke-width="2.5"/>
          <circle cx="955" cy="275" r="10" fill="${accent2}"/>
          <text x="955" y="445" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="700" fill="rgba(255,255,255,0.85)">AUTHENTIC GUIDE</text>
        </g>`;
    }
    case 'shorts': {
      return `
        <g transform="translate(${shiftX}, ${shiftY}) rotate(${rot} 955 315)">
          <rect x="862" y="140" width="186" height="330" rx="26" fill="rgba(15,23,42,0.85)" stroke="${accent1}" stroke-width="3"/>
          <rect x="880" y="170" width="150" height="250" rx="14" fill="rgba(255,255,255,0.06)"/>
          <polygon points="935,260 935,326 992,293" fill="${accent1}"/>
          <rect x="894" y="378" width="96" height="10" rx="5" fill="${accent2}" opacity="0.85"/>
          <rect x="894" y="396" width="64" height="8" rx="4" fill="rgba(255,255,255,0.4)"/>
          <circle cx="1014" cy="295" r="9" fill="rgba(255,255,255,0.35)"/>
          <circle cx="1014" cy="326" r="9" fill="rgba(255,255,255,0.35)"/>
          <rect x="932" y="152" width="46" height="5" rx="2.5" fill="rgba(255,255,255,0.35)"/>
        </g>`;
    }
    case 'ocr': {
      return `
        <g transform="translate(${shiftX}, ${shiftY})">
          <rect x="805" y="145" width="300" height="340" rx="24" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/>
          <rect x="842" y="192" width="130" height="14" rx="7" fill="${accent1}"/>
          <rect x="842" y="226" width="226" height="11" rx="5.5" fill="rgba(255,255,255,0.55)"/>
          <rect x="842" y="252" width="198" height="11" rx="5.5" fill="rgba(255,255,255,0.4)"/>
          <rect x="842" y="278" width="214" height="11" rx="5.5" fill="rgba(255,255,255,0.4)"/>
          <line x1="825" y1="305" x2="1085" y2="305" stroke="${accent2}" stroke-width="3" stroke-dasharray="8 6"/>
          <rect x="842" y="330" width="175" height="11" rx="5.5" fill="${accent2}" opacity="0.8"/>
          <rect x="842" y="356" width="210" height="11" rx="5.5" fill="${accent1}" opacity="0.65"/>
          <text x="955" y="445" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="700" fill="rgba(255,255,255,0.85)">SRT · VTT · PDF OCR</text>
        </g>`;
    }
    case 'compress': {
      return `
        <g transform="translate(${shiftX}, ${shiftY})">
          <rect x="795" y="150" width="320" height="330" rx="28" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
          <rect x="845" y="205" width="90" height="145" rx="14" fill="rgba(255,255,255,0.1)" stroke="${accent2}" stroke-width="2"/>
          <text x="890" y="285" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="700" fill="#FFFFFF">650 MB</text>
          <path d="M948 278 L985 278 M974 266 L986 278 L974 290" fill="none" stroke="${accent1}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="1002" y="232" width="76" height="92" rx="14" fill="${accent1}" opacity="0.25" stroke="${accent1}" stroke-width="2.5"/>
          <text x="1040" y="285" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="700" fill="${accent2}">15 MB</text>
          <text x="955" y="438" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="700" fill="rgba(255,255,255,0.85)">BITRATE · H.264 · MP4</text>
        </g>`;
    }
    case 'image': {
      return `
        <g transform="translate(${shiftX}, ${shiftY}) rotate(${rot} 955 315)">
          <rect x="795" y="155" width="320" height="320" rx="26" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/>
          <rect x="835" y="195" width="125" height="158" rx="14" fill="rgba(255,255,255,0.14)" stroke="${accent1}" stroke-width="2.5"/>
          <circle cx="897" cy="252" r="24" fill="${accent1}" opacity="0.8"/>
          <path d="M857 332 C857 302 937 302 937 332" fill="${accent1}" opacity="0.65"/>
          <rect x="982" y="205" width="96" height="68" rx="10" fill="${accent2}" opacity="0.25" stroke="${accent2}" stroke-width="2"/>
          <rect x="982" y="287" width="96" height="68" rx="10" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.3)" stroke-width="1.5"/>
          <text x="955" y="432" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="700" fill="rgba(255,255,255,0.85)">300 DPI · HEIC · WEBP</text>
        </g>`;
    }
    case 'qr': {
      let cells = '';
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isFinder = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
          const active = isFinder || ((h >> ((r * 7 + c) % 24)) & 1) === 1;
          if (active) {
            cells += `<rect x="${868 + c * 26}" y="${195 + r * 26}" width="20" height="20" rx="4" fill="${isFinder ? accent1 : accent2}" opacity="${isFinder ? 0.95 : 0.72}"/>`;
          }
        }
      }
      return `
        <g transform="translate(${shiftX}, ${shiftY})">
          <rect x="810" y="150" width="295" height="330" rx="28" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/>
          ${cells}
          <text x="957" y="438" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="700" fill="rgba(255,255,255,0.85)">FPS · METADATA · QR</text>
        </g>`;
    }
    case 'thumbnail': {
      return `
        <g transform="translate(${shiftX}, ${shiftY}) rotate(${rot} 955 315)">
          <rect x="785" y="160" width="340" height="205" rx="22" fill="rgba(255,255,255,0.07)" stroke="${accent1}" stroke-width="2.5"/>
          <circle cx="865" cy="252" r="36" fill="${accent2}" opacity="0.85"/>
          <rect x="922" y="218" width="165" height="22" rx="6" fill="#FFFFFF"/>
          <rect x="922" y="252" width="130" height="18" rx="6" fill="${accent1}" opacity="0.9"/>
          <rect x="1048" y="325" width="58" height="24" rx="6" fill="rgba(0,0,0,0.75)"/>
          <text x="1077" y="342" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="700" fill="#FFFFFF">1280px</text>
          <rect x="815" y="392" width="90" height="34" rx="17" fill="${accent1}" opacity="0.22" stroke="${accent1}" stroke-width="1.5"/>
          <rect x="918" y="392" width="105" height="34" rx="17" fill="${accent2}" opacity="0.22" stroke="${accent2}" stroke-width="1.5"/>
          <rect x="1036" y="392" width="75" height="34" rx="17" fill="rgba(255,255,255,0.1)"/>
        </g>`;
    }
    case 'pakistan':
    case 'education':
    case 'player': {
      return `
        <g transform="translate(${shiftX}, ${shiftY})">
          <rect x="795" y="155" width="320" height="320" rx="28" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
          <rect x="835" y="198" width="240" height="145" rx="16" fill="rgba(255,255,255,0.08)" stroke="${accent1}" stroke-width="2"/>
          <circle cx="955" cy="270" r="32" fill="${accent1}" opacity="0.9"/>
          <polygon points="945,253 945,287 976,270" fill="#FFFFFF"/>
          <rect x="835" y="366" width="150" height="14" rx="7" fill="${accent2}"/>
          <rect x="835" y="392" width="240" height="10" rx="5" fill="rgba(255,255,255,0.28)"/>
          <text x="955" y="446" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" fill="rgba(255,255,255,0.8)">STEP-BY-STEP TOOL GUIDE</text>
        </g>`;
    }
    case 'video':
    default: {
      return `
        <g transform="translate(${shiftX}, ${shiftY}) rotate(${rot} 955 315)">
          <rect x="785" y="155" width="340" height="320" rx="28" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
          <rect x="820" y="192" width="270" height="165" rx="18" fill="rgba(0,0,0,0.35)" stroke="${accent1}" stroke-width="2.5"/>
          <circle cx="955" cy="274" r="36" fill="${accent1}"/>
          <polygon points="943,254 943,294 978,274" fill="#FFFFFF"/>
          <rect x="820" y="382" width="270" height="10" rx="5" fill="rgba(255,255,255,0.18)"/>
          <rect x="820" y="382" width="${120 + (h % 120)}" height="10" rx="5" fill="${accent2}"/>
          <text x="955" y="438" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="700" fill="rgba(255,255,255,0.82)">1080P · 4K · BROWSER</text>
        </g>`;
    }
  }
}

function buildCoverSvg(post: BlogPost, index: number): string {
  const h = hashSlug(post.slug);
  const theme = detectTheme(post, h);
  const lines = wrapTitle(post.seoTitle || post.title, 26, 3);
  let subtitleText =
    post.tags && post.tags.length > 0
      ? post.tags.slice(0, 3).join('  •  ')
      : post.category;
  if (subtitleText.length > 48) {
    subtitleText = post.tags.slice(0, 2).join('  •  ');
  }

  const titleStartY = lines.length === 3 ? 255 : lines.length === 2 ? 280 : 310;
  const lineHeight = 58;

  const titleSvg = lines
    .map(
      (line, idx) =>
        `<text x="72" y="${titleStartY + idx * lineHeight}" font-family="'Noto Sans', 'Liberation Sans', 'DejaVu Sans', sans-serif" font-size="42" font-weight="800" fill="#FFFFFF" letter-spacing="-0.5">${escapeXml(line)}</text>`
    )
    .join('\n  ');

  // Unique background geometric accent circles per slug
  const cx1 = 180 + (h % 260);
  const cy1 = 80 + ((h >> 5) % 140);
  const cx2 = 850 + ((h >> 9) % 240);
  const cy2 = 430 + ((h >> 12) % 160);
  const postNum = String(index + 1).padStart(3, '0');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.bgStart}"/>
      <stop offset="100%" stop-color="${theme.bgEnd}"/>
    </linearGradient>
    <radialGradient id="glow1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${theme.glow}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${theme.glow}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${theme.accent2}" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="${theme.accent2}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.1" fill="rgba(255,255,255,0.08)"/>
    </pattern>
  </defs>

  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <circle cx="${cx1}" cy="${cy1}" r="320" fill="url(#glow1)"/>
  <circle cx="${cx2}" cy="${cy2}" r="340" fill="url(#glow2)"/>

  <!-- Top Brand & Article Index Bar -->
  <rect x="72" y="54" width="38" height="38" rx="10" fill="${theme.accent1}"/>
  <polygon points="86,65 86,81 99,73" fill="#FFFFFF"/>
  <text x="124" y="80" font-family="'Noto Sans', 'Liberation Sans', sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">YouTikTools</text>
  <text x="268" y="80" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="600" fill="rgba(255,255,255,0.55)">GUIDE #${postNum}</text>

  <!-- Category Pill -->
  <rect x="72" y="138" width="${Math.max(180, post.category.length * 11 + 48)}" height="38" rx="19" fill="${theme.badgeBg}" stroke="${theme.accent1}" stroke-width="1.2"/>
  <text x="94" y="163" font-family="'Noto Sans', 'Liberation Sans', sans-serif" font-size="16" font-weight="700" fill="${theme.badgeText}">${escapeXml(post.category.toUpperCase())}</text>

  <!-- Main Article Headline -->
  ${titleSvg}

  <!-- Divider + Tags + Read Time -->
  <rect x="72" y="458" width="96" height="5" rx="2.5" fill="${theme.accent1}"/>
  <rect x="176" y="458" width="36" height="5" rx="2.5" fill="${theme.accent2}"/>

  <text x="72" y="508" font-family="'Noto Sans', 'Liberation Sans', sans-serif" font-size="20" font-weight="600" fill="rgba(255,255,255,0.78)">${escapeXml(subtitleText)}</text>

  <text x="72" y="562" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="700" fill="${theme.accent2}">youtiktools.com</text>
  <text x="255" y="562" font-family="'JetBrains Mono', monospace" font-size="16" font-weight="600" fill="rgba(255,255,255,0.58)">•  ${escapeXml(post.readTime)}</text>

  <!-- Right-Side Unique Vector Motif -->
  ${renderMotifSvg(theme.motif, h, theme.accent1, theme.accent2)}
</svg>`;
}

async function main() {
  console.log(`Generating ${BLOG_POSTS.length} unique 1200x630 JPG blog covers...`);
  const started = Date.now();

  for (let i = 0; i < BLOG_POSTS.length; i++) {
    const post = BLOG_POSTS[i];
    const svg = buildCoverSvg(post, i);
    const outPath = path.join(OUT_DIR, `${post.slug}.jpg`);
    await sharp(Buffer.from(svg))
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(outPath);
  }

  const elapsed = ((Date.now() - started) / 1000).toFixed(2);
  console.log(`Generated ${BLOG_POSTS.length} unique covers in ${elapsed}s inside public/blog-assets/covers/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
