import { SEO_BLOG_POSTS_BATCH_1 } from './seoBlogPostsBatch1';
import { SEO_BLOG_POSTS_BATCH_2 } from './seoBlogPostsBatch2';
import { SEO_BLOG_POSTS_BATCH_3 } from './seoBlogPostsBatch3';
import { SEO_BLOG_POSTS_BATCH_4 } from './seoBlogPostsBatch4';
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

export const BLOG_POSTS: BlogPost[] = [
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

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find(p => p.slug === slug);
}
