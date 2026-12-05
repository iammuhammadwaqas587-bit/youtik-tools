import { SEO_ROUTES, type SeoRouteInfo } from './routesData';
import { TOOLS_CATALOG, TOTAL_TOOLS_COUNT, type CatalogToolItem } from '../data/toolsCatalog';
import { BLOG_POSTS } from '../data/blogPosts';
import { IMAGE_CONVERTER_ROUTES } from '../data/imageConverterSeo';
import { TOOLS_SEO_9 } from '../data/toolsSeo9';
import { LESCO_BILL_FAQ } from '../data/lescoBillSeo';
import { isToolHiddenFromCrawlers } from '../config/crawlerVisibility';
import { toIsoDateString, toUpdatedIsoDateString } from '../utils/blogInterlinking';

function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = (baseUrl || 'https://youtiktools.com').trim().replace(/\/+$/, '');
  return trimmed || 'https://youtiktools.com';
}

function getVisibleRoutes(): SeoRouteInfo[] {
  return Object.values(SEO_ROUTES).filter((route) => !isToolHiddenFromCrawlers(route.path));
}

function formatRouteLine(baseUrl: string, path: string, title: string, description: string): string {
  const fullUrl = path === '/' ? `${baseUrl}/` : `${baseUrl}${path}`;
  return `- [${title}](${fullUrl}): ${description}`;
}

export function generateLlmTxt(baseUrl: string): string {
  const cleanBase = normalizeBaseUrl(baseUrl);
  const visibleRoutes = getVisibleRoutes();
  const visibleRouteMap = new Map(visibleRoutes.map((r) => [r.path, r]));

  const corePaths = ['/', '/tools', '/blog'];
  const trustPaths = ['/about', '/contact', '/privacy-policy', '/terms-of-service', '/copyright-policy', '/disclaimer'];

  // Categorize visible tools from catalog + image converter subroutes
  const calculatorTools = TOOLS_CATALOG.filter((t) => t.category === 'calculators');
  const conversionTools = TOOLS_CATALOG.filter((t) => t.category === 'conversion');
  const editingCompressionAnalysis = TOOLS_CATALOG.filter(
    (t) => t.category === 'editing' || t.category === 'compression' || t.category === 'analysis'
  );
  const creatorAndDownloadTools = TOOLS_CATALOG.filter(
    (t) => t.category === 'creator' || t.category === 'download'
  );

  const imageSubRoutes = Object.values(IMAGE_CONVERTER_ROUTES).filter(
    (r) => r.path !== '/image-converter' && !isToolHiddenFromCrawlers(r.path)
  );

  // Track covered paths so any unlisted visible route gets picked up automatically
  const coveredPaths = new Set<string>([
    ...corePaths,
    ...trustPaths,
    ...TOOLS_CATALOG.map((t) => t.path),
    ...imageSubRoutes.map((r) => r.path),
  ]);
  const extraVisibleRoutes = visibleRoutes.filter((r) => !coveredPaths.has(r.path));

  // Group blog posts by category preserving insertion order
  const postsByCategory = new Map<string, typeof BLOG_POSTS>();
  for (const post of BLOG_POSTS) {
    const list = postsByCategory.get(post.category) || [];
    list.push(post);
    postsByCategory.set(post.category, list);
  }

  const lines: string[] = [
    '# YouTikTools',
    '',
    `> Free browser-first utility suite (${TOTAL_TOOLS_COUNT} active public tools & ${BLOG_POSTS.length} editorial Knowledge Hub guides) offering Pakistan finance & tax calculators, Islamic Zakat/Wirasat/Salah/Ramadan/Hijri tools, university GPA & property Marla converters, private browser-local OCR, passport photo maker, audio/video editors, and HTML5 Canvas image converters.`,
    '',
    '## Key Platform Architecture & Discovery Endpoints',
    '',
    `- [XML Sitemap](${cleanBase}/sitemap.xml): Complete machine-readable XML index of all ${visibleRoutes.length} public pages and ${BLOG_POSTS.length} guides.`,
    `- [Robots Policy](${cleanBase}/robots.txt): Search engine and crawler directives.`,
    `- [LLMs Directory](${cleanBase}/llm.txt): Concise Markdown site directory (also served at ${cleanBase}/llms.txt).`,
    `- [LLMs Full Reference](${cleanBase}/llms-full.txt): Extended Markdown documentation with tool specifications, formulas, FAQs, and full guide summaries.`,
    '- **Privacy Model**: Calculations, CNIC formatting checks, LESCO reference number storage, OCR text recognition, passport photo cropping, QR generation, and image/audio/video conversions execute client-side inside browser memory.',
    '- **Server-Side Rendering**: Every public route and blog article renders semantic HTML, metadata, canonical tags, and Schema.org JSON-LD directly in the initial HTTP HTML response.',
    '',
    '## Core Pages & Directories',
    '',
    ...corePaths
      .filter((p) => visibleRouteMap.has(p))
      .map((p) => {
        const r = visibleRouteMap.get(p)!;
        return formatRouteLine(cleanBase, r.path, r.h1, r.description);
      }),
    '',
    '## Islamic, Pakistan Finance & Daily Calculators',
    '',
    ...calculatorTools.map((tool: CatalogToolItem) => {
      const seo = visibleRouteMap.get(tool.path);
      return formatRouteLine(cleanBase, tool.path, tool.name, seo?.description || tool.description);
    }),
    '',
    '## Image, OCR, QR & Format Conversion Tools',
    '',
    ...conversionTools.map((tool: CatalogToolItem) => {
      const seo = visibleRouteMap.get(tool.path);
      return formatRouteLine(cleanBase, tool.path, tool.name, seo?.description || tool.description);
    }),
    ...imageSubRoutes.map((img) =>
      formatRouteLine(cleanBase, img.path, img.h1, img.description)
    ),
    '',
    '## Audio, Passport Photo, Video Editing & Technical Analysis',
    '',
    ...editingCompressionAnalysis.map((tool: CatalogToolItem) => {
      const seo = visibleRouteMap.get(tool.path);
      return formatRouteLine(cleanBase, tool.path, tool.name, seo?.description || tool.description);
    }),
  ];

  if (creatorAndDownloadTools.length > 0) {
    lines.push(
      '',
      '## Creator & Text Utilities',
      '',
      ...creatorAndDownloadTools.map((tool: CatalogToolItem) => {
        const seo = visibleRouteMap.get(tool.path);
        return formatRouteLine(cleanBase, tool.path, tool.name, seo?.description || tool.description);
      })
    );
  }

  if (extraVisibleRoutes.length > 0) {
    lines.push(
      '',
      '## Additional Utility Pages',
      '',
      ...extraVisibleRoutes.map((r) => formatRouteLine(cleanBase, r.path, r.h1, r.description))
    );
  }

  lines.push(
    '',
    '## Trust, Legal & Editorial Information',
    '',
    ...trustPaths
      .filter((p) => visibleRouteMap.has(p))
      .map((p) => {
        const r = visibleRouteMap.get(p)!;
        return formatRouteLine(cleanBase, r.path, r.h1, r.description);
      }),
    '',
    `## Knowledge Hub & Editorial Guides (${BLOG_POSTS.length} Articles)`
  );

  for (const [category, posts] of postsByCategory.entries()) {
    lines.push('', `### ${category} (${posts.length})`);
    for (const post of posts) {
      lines.push(formatRouteLine(cleanBase, `/blog/${post.slug}`, post.title, post.excerpt));
    }
  }

  lines.push('');
  return lines.join('\n');
}

export function generateLlmsFullTxt(baseUrl: string): string {
  const cleanBase = normalizeBaseUrl(baseUrl);
  const visibleRoutes = getVisibleRoutes();
  const visibleRouteMap = new Map(visibleRoutes.map((r) => [r.path, r]));

  const lines: string[] = [
    '# YouTikTools — Complete Site & Catalog Reference',
    '',
    `> Full-context Markdown reference for ${cleanBase} covering ${visibleRoutes.length} public pages (${TOTAL_TOOLS_COUNT} interactive browser tools) and ${BLOG_POSTS.length} original editorial guides.`,
    '',
    `Base URL: ${cleanBase}`,
    `Sitemap: ${cleanBase}/sitemap.xml`,
    `Concise Directory: ${cleanBase}/llm.txt`,
    '',
    '---',
    '',
    '## 1. Public Tools & Core Pages',
  ];

  for (const route of visibleRoutes) {
    const fullUrl = route.path === '/' ? `${cleanBase}/` : `${cleanBase}${route.path}`;
    lines.push(
      '',
      `### ${route.h1}`,
      `- URL: ${fullUrl}`,
      `- Category: ${route.category}`,
      `- Title: ${route.title}`,
      `- Summary: ${route.description}`
    );

    const catalogMatch = TOOLS_CATALOG.find((t) => t.path === route.path);
    if (catalogMatch && catalogMatch.description !== route.description) {
      lines.push(`- Tool Highlight: ${catalogMatch.description}`);
    }

    if (route.path in IMAGE_CONVERTER_ROUTES) {
      const img = IMAGE_CONVERTER_ROUTES[route.path as keyof typeof IMAGE_CONVERTER_ROUTES];
      lines.push(`- Overview: ${img.introParagraphs[0]}`);
      if (img.routeFaqs.length > 0) {
        lines.push('- Key FAQs:');
        for (const faq of img.routeFaqs.slice(0, 3)) {
          lines.push(`  - Q: ${faq.question} A: ${faq.answer}`);
        }
      }
    } else if (route.path in TOOLS_SEO_9) {
      const t9 = TOOLS_SEO_9[route.path];
      if (t9.faqs.length > 0) {
        lines.push('- Key FAQs:');
        for (const faq of t9.faqs.slice(0, 3)) {
          lines.push(`  - Q: ${faq.question} A: ${faq.answer}`);
        }
      }
    } else if (route.path === '/lesco-bill-check') {
      lines.push('- Key FAQs:');
      for (const faq of LESCO_BILL_FAQ.slice(0, 3)) {
        lines.push(`  - Q: ${faq.question} A: ${faq.answer}`);
      }
    }
  }

  lines.push(
    '',
    '---',
    '',
    `## 2. Knowledge Hub Guides (${BLOG_POSTS.length} Articles)`
  );

  for (const post of BLOG_POSTS) {
    const postUrl = `${cleanBase}/blog/${post.slug}`;
    const headings = post.content
      .map((sec) => sec.heading)
      .filter((h): h is string => Boolean(h));
    const visibleToolLinks = (post.tools || [])
      .filter((t) => !isToolHiddenFromCrawlers(t.path))
      .map((t) => `${t.name} (${cleanBase}${t.path})`);

    lines.push(
      '',
      `### ${post.title}`,
      `- URL: ${postUrl}`,
      `- Category: ${post.category} | Read Time: ${post.readTime} | Published: ${toIsoDateString(post)} | Updated: ${toUpdatedIsoDateString(post)}`,
      `- Summary: ${post.excerpt}`
    );
    if (headings.length > 0) {
      lines.push(`- Sections: ${headings.join(' | ')}`);
    }
    if (visibleToolLinks.length > 0) {
      lines.push(`- Companion Tools: ${visibleToolLinks.join(', ')}`);
    }
    if (post.faqs && post.faqs.length > 0) {
      const firstFaq = post.faqs[0];
      lines.push(`- Highlight FAQ: ${firstFaq.question} — ${firstFaq.answer}`);
    }
  }

  lines.push('');
  return lines.join('\n');
}
