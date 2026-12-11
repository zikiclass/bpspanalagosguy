import type { MetadataRoute } from 'next';
import { SITE_URL, serverFetch } from '@/lib/api';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL || 'https://example.com';
  const [products, site] = await Promise.all([
    serverFetch<{ items: { slug: string }[] }>('/products?per_page=48'),
    serverFetch<{ pages: { slug: string }[] }>('/site'),
  ]);
  const staticPaths = ['', '/products', '/quote', '/contact'];
  return [
    ...staticPaths.map(p => ({ url: `${base}${p}`, changeFrequency: 'weekly' as const, priority: p ? 0.8 : 1 })),
    ...(site?.pages || []).map(p => ({ url: `${base}/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.5 })),
    ...(products?.items || []).map(p => ({ url: `${base}/products/${p.slug}`, changeFrequency: 'weekly' as const, priority: 0.9 })),
  ];
}
