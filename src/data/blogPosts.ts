import { SEO_BLOG_POSTS_BATCH_1 } from './seoBlogPostsBatch1';
import { SEO_BLOG_POSTS_BATCH_2 } from './seoBlogPostsBatch2';
import { SEO_BLOG_POSTS_BATCH_3 } from './seoBlogPostsBatch3';
import { SEO_BLOG_POSTS_BATCH_4 } from './seoBlogPostsBatch4';
import { SEO_BLOG_POSTS_BATCH_5 } from './seoBlogPostsBatch5';
import { SEO_BLOG_POSTS_BATCH_6 } from './seoBlogPostsBatch6';
import { SEO_BLOG_POSTS_BATCH_7A } from './seoBlogPostsBatch7a';
import { SEO_BLOG_POSTS_BATCH_7B } from './seoBlogPostsBatch7b';
import { LEGACY_POSTS_PART_1 } from './legacyPostsPart1';
import { LEGACY_POSTS_PART_2 } from './legacyPostsPart2';
import { LEGACY_POSTS_PART_3 } from './legacyPostsPart3';
import { LEGACY_POSTS_PART_4 } from './legacyPostsPart4';
import { LEGACY_POSTS_PART_5 } from './legacyPostsPart5';

export interface BlogSubsection {
  subheading: string;
  body: string[];
  example?: string;
}

export interface BlogSection {
  heading?: string;
  subheading?: string;
  body: string[];
  example?: string;
  subsections?: BlogSubsection[];
  tips?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  coverImage: string;
  imageAlt?: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  publishDate: string;
  isoDate?: string;
  updatedDate?: string;
  updatedIsoDate?: string;
  readTime: string;
  category: string;
  tags: string[];
  keywords?: string[];
  relatedSlugs?: string[];
  tools?: {
    path: string;
    name: string;
    description?: string;
  }[];
  relatedTools?: {
    label: string;
    path: string;
    description: string;
  }[];
  faqs?: {
    question: string;
    answer: string;
  }[];
  content: BlogSection[];
}

const RAW_BLOG_POSTS: BlogPost[] = [
  ...SEO_BLOG_POSTS_BATCH_7A,
  ...SEO_BLOG_POSTS_BATCH_7B,
  ...SEO_BLOG_POSTS_BATCH_5,
  ...SEO_BLOG_POSTS_BATCH_6,
  ...[...SEO_BLOG_POSTS_BATCH_4].reverse(),
  ...[...SEO_BLOG_POSTS_BATCH_3].reverse(),
  ...[...SEO_BLOG_POSTS_BATCH_2].reverse(),
  ...[...SEO_BLOG_POSTS_BATCH_1].reverse(),
  ...LEGACY_POSTS_PART_1,
  ...LEGACY_POSTS_PART_2,
  ...LEGACY_POSTS_PART_3,
  ...LEGACY_POSTS_PART_4,
  ...LEGACY_POSTS_PART_5,
];

export const BLOG_POSTS: BlogPost[] = RAW_BLOG_POSTS.map((post) => ({
  ...post,
  coverImage: `/blog-assets/covers/${post.slug}.jpg`,
}));

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find(p => p.slug === slug);
}
