/**
 * Single master switch to hide YouTube, TikTok, Facebook, and Instagram tool pages
 * from search engine crawlers and Google AdSense review bots until AdSense approves the site.
 *
 * Flip HIDE_SOCIAL_TOOLS_FOR_ADSENSE_REVIEW to `false` after approval to restore
 * all social tool links, sitemap entries, and crawler indexing in one edit.
 */
export const HIDE_SOCIAL_TOOLS_FOR_ADSENSE_REVIEW = true;

export const HIDDEN_SOCIAL_TOOL_PATHS: ReadonlySet<string> = new Set([
  '/youtube-video-downloader',
  '/tiktok-video-downloader',
  '/facebook-video-downloader',
  '/instagram-video-downloader',
  '/youtube-to-mp3',
  '/youtube-player',
  '/video-captions-downloader',
  '/youtube-tags-extractor',
  '/video-script-transcript-downloader',
  '/batch-downloader',
  '/youtube-thumbnail-downloader',
  '/youtube-tag-generator',
]);

export function normalizeVisibilityPath(pathname: string): string {
  const clean = (pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '');
  return clean || '/';
}

export function isToolHiddenFromCrawlers(pathname: string): boolean {
  if (!HIDE_SOCIAL_TOOLS_FOR_ADSENSE_REVIEW) return false;
  return HIDDEN_SOCIAL_TOOL_PATHS.has(normalizeVisibilityPath(pathname));
}
