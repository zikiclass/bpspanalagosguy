import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/api';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/inquiry', '/wishlist', '/compare'] }],
    sitemap: `${SITE_URL || 'https://example.com'}/sitemap.xml`,
  };
}
