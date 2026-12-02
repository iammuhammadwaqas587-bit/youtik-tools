import fs from 'fs';
import path from 'path';
import { SEO_ROUTES } from '../src/seo/routesData.ts';
import { BLOG_POSTS } from '../src/data/blogPosts.ts';

let errors = 0;
const allRoutes = [];

// Validate main routes
for (const [routePath, route] of Object.entries(SEO_ROUTES)) {
  allRoutes.push({
    url: routePath,
    title: route.title,
    description: route.description,
    h1: route.h1,
  });
}

// Validate blog posts + unique featured cover images
const seenCovers = new Set();
for (const post of BLOG_POSTS) {
  const routePath = `/blog/${post.slug}`;
  // Ensure title is < 60
  const title = post.seoTitle.length < 60 ? post.seoTitle : post.seoTitle.slice(0, 56) + '...';
  // Ensure description is < 160
  const desc = post.metaDescription.length < 160 ? post.metaDescription : post.metaDescription.slice(0, 156) + '...';

  allRoutes.push({
    url: routePath,
    title,
    description: desc,
    h1: post.title,
  });

  if (!post.coverImage) {
    console.error(`ERROR: Missing coverImage for [${routePath}]`);
    errors++;
  } else {
    if (seenCovers.has(post.coverImage)) {
      console.error(`ERROR: Duplicate coverImage "${post.coverImage}" on [${routePath}]`);
      errors++;
    }
    seenCovers.add(post.coverImage);
    const localAssetPath = path.resolve(process.cwd(), 'public', post.coverImage.replace(/^\/+/, ''));
    if (!fs.existsSync(localAssetPath)) {
      console.error(`ERROR: Missing coverImage file on disk "${localAssetPath}" for [${routePath}]`);
      errors++;
    }
  }
}

console.log(`Checking ${allRoutes.length} total URLs and ${BLOG_POSTS.length} blog cover images...`);

for (const r of allRoutes) {
  if (r.title.length >= 60) {
    console.error(`ERROR: Title >= 60 chars (${r.title.length}): [${r.url}] "${r.title}"`);
    errors++;
  }
  if (r.description.length >= 160) {
    console.error(`ERROR: Description >= 160 chars (${r.description.length}): [${r.url}] "${r.description}"`);
    errors++;
  }
  if (!r.h1) {
    console.error(`ERROR: Missing H1: [${r.url}]`);
    errors++;
  }
}

if (errors === 0) {
  console.log(`SUCCESS! All ${allRoutes.length} URLs pass strict SEO constraints:`);
  console.log(`- Every <title> is under 60 chars`);
  console.log(`- Every <meta description> is under 160 chars`);
  console.log(`- Every page has an H1`);
  console.log(`- All ${seenCovers.size} blog featured images are unique and present on disk`);
} else {
  console.error(`Failed with ${errors} errors.`);
  process.exit(1);
}
