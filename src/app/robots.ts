import type { MetadataRoute } from 'next';
import { abs } from '@/site/seo';

/** Search engines may read the whole shop, but not the admin or the internal API. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] },
    sitemap: abs('/sitemap.xml'),
  };
}
