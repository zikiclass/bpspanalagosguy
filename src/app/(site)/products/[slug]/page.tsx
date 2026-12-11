import type { Metadata } from 'next';
import { serverFetch } from '@/lib/api';
import type { Product } from '@/lib/types';
import ProductDetail from './ProductDetail';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const data = await serverFetch<{ product: Product }>(`/products/${params.slug}?noview=1`);
  const p = data?.product;
  if (!p) return { title: 'Product' };
  const title = p.seo_title || p.name;
  const description = p.seo_description || p.short_description || '';
  return { title, description, alternates: { canonical: `/products/${p.slug}` }, openGraph: { title, description, images: p.image ? [p.image] : [], type: 'website' } };
}

export default function Page({ params }: { params: { slug: string } }) {
  return <ProductDetail slug={params.slug} />;
}
