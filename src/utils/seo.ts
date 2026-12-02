import { BlogPost } from '../data/blogPosts';
import { toIsoDateString, toUpdatedIsoDateString } from './blogInterlinking';
import { TOTAL_TOOLS_COUNT } from '../data/toolsCatalog';

export interface PageSeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: string;
  schema?: Record<string, any>;
}

export function updatePageSeo(config: PageSeoConfig) {
  if (typeof document === 'undefined') return;

  // 1. Page Title
  document.title = config.title;

  // 2. Meta description
  let descMeta = document.querySelector('meta[name="description"]');
  if (!descMeta) {
    descMeta = document.createElement('meta');
    descMeta.setAttribute('name', 'description');
    document.head.appendChild(descMeta);
  }
  descMeta.setAttribute('content', config.description);

  // 3. OpenGraph tags
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', config.title);

  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', config.description);

  const ogUrl = document.querySelector('meta[property="og:url"]');
  const fullUrl = window.location.origin + config.canonicalPath;
  if (ogUrl) {
    ogUrl.setAttribute('content', fullUrl);
  } else {
    const newOgUrl = document.createElement('meta');
    newOgUrl.setAttribute('property', 'og:url');
    newOgUrl.setAttribute('content', fullUrl);
    document.head.appendChild(newOgUrl);
  }

  // 4. Canonical link
  let canonicalLink = document.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', fullUrl);

  // 5. Schema.org JSON-LD injection
  if (config.schema) {
    let scriptTag = document.getElementById('dynamic-jsonld') as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'dynamic-jsonld';
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }
    scriptTag.text = JSON.stringify(config.schema);
  }
}

export function getHomePageSchema(): Record<string, any> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": "https://youtiktools.com/#app",
        "name": "YouTikTools",
        "url": "https://youtiktools.com",
        "applicationCategory": "UtilitiesApplication",
        "operatingSystem": "Windows, macOS, Android, iOS, Linux",
        "description": `${TOTAL_TOOLS_COUNT} free browser tools: Income Tax, Electricity Bill, Currency, CNIC, Zakat, Wirasat, OCR, Audio & creator utilities.`,
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        },
        "featureList": [
          "Zakat, Wirasat, Ramadan timetable, and Hijri calendar calculators",
          "GPA, Gold rate, Marla land area, and Age calculators",
          "Client-side image converter, video compressor, trimmer, and merger",
          "QR code generator, YouTube SEO tag helper, and thumbnail inspector",
          "Zero software installation required"
        ]
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Are YouTikTools calculators and media tools private?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. Image conversions, video trimming, QR generation, and financial or academic calculations run locally inside your browser using HTML5 Canvas, WebAssembly, and client-side JavaScript without uploading personal files."
            }
          },
          {
            "@type": "Question",
            "name": "Does YouTikTools work on mobile phones as well as laptops?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": `Yes. All ${TOTAL_TOOLS_COUNT} tools are responsive and run smoothly in Safari on iOS, Chrome on Android, and desktop browsers on Windows and macOS.`
            }
          },
          {
            "@type": "Question",
            "name": "How should I verify Zakat, Wirasat, or university GPA calculations?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "YouTikTools displays transparent formulas and scales directly on each calculator page. Because local policies, Nisab market rates, and madhhab rulings can vary, always confirm edge cases with a qualified scholar or your institution's handbook."
            }
          },
          {
            "@type": "Question",
            "name": "Is YouTikTools free to use?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. Every calculator, converter, and creator utility on YouTikTools is free to use in your browser without mandatory account registration."
            }
          }
        ]
      }
    ]
  };
}

export function getBlogPostSchema(post: BlogPost): Record<string, any> {
  const isoPublished = `${toIsoDateString(post)}T08:00:00Z`;
  const isoModified = `${toUpdatedIsoDateString(post)}T12:00:00Z`;
  const imageUrl = post.coverImage.startsWith('http')
    ? post.coverImage
    : `https://youtiktools.com${post.coverImage}`;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": post.metaDescription,
    "image": imageUrl,
    "datePublished": isoPublished,
    "dateModified": isoModified,
    "author": {
      "@type": "Organization",
      "name": post.author.name,
      "url": "https://youtiktools.com"
    },
    "publisher": {
      "@type": "Organization",
      "name": "YouTikTools",
      "logo": {
        "@type": "ImageObject",
        "url": "https://youtiktools.com/favicon.svg"
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://youtiktools.com/blog/${post.slug}`
    }
  };
}
