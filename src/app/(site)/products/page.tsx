'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useSite } from '@/components/SiteProvider';
import { ProductCard } from '@/components/site/ProductCard';
import { Skeleton, Spinner } from '@/components/ui';
import { api } from '@/lib/api';
import type { Product } from '@/lib/types';

function Catalogue() {
  const { t, lang, site } = useSite();
  const sp = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(sp.get('q') || '');
  const category = sp.get('category') || '';
  const sort = sp.get('sort') || 'featured';
  const [items, setItems] = useState<Product[] | null>(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [loadingMore, setLoadingMore] = useState(false);

  const setParam = (k: string, v: string) => {
    const p = new URLSearchParams(sp.toString());
    v ? p.set(k, v) : p.delete(k);
    router.replace(`/products?${p.toString()}`, { scroll: false });
  };
  useEffect(() => setQ(sp.get('q') || ''), [sp]);
  useEffect(() => { const h = setTimeout(() => { if (q !== (sp.get('q') || '')) setParam('q', q); }, 350); return () => clearTimeout(h); }, [q]); // eslint-disable-line

  const fetchPage = (n: number) => api(`/products?lang=${lang}&page=${n}&per_page=9&sort=${sort}&category=${encodeURIComponent(category)}&q=${encodeURIComponent(sp.get('q') || '')}`);
  useEffect(() => {
    setItems(null); setPage(1);
    fetchPage(1).then(r => { setItems(r.items); setMeta({ total: r.total, pages: r.pages }); }).catch(() => setItems([]));
  }, [lang, sp]); // eslint-disable-line
  const more = async () => {
    setLoadingMore(true);
    try { const r = await fetchPage(page + 1); setItems(i => [...(i || []), ...r.items]); setPage(page + 1); } finally { setLoadingMore(false); }
  };

  const cats = site?.categories || [];
  return (
    <>
      <section className="grain relative bg-forest text-ivory">
        <div className="container relative z-10 py-20 md:py-24">
          <span className="eyebrow !text-gold">{t('nav.products')}</span>
          <h1 className="mt-5 text-5xl md:text-6xl" data-testid="products-page-title">{t('p.title')}</h1>
          <p className="mt-4 max-w-xl text-ivory/70">{t('p.sub')}</p>
        </div>
      </section>
      <section className="container py-12">
        <div className="z-30 -mx-2 mb-10 md:sticky md:top-20 flex flex-col gap-3 rounded-2xl border border-line/10 bg-bg/90 p-3 backdrop-blur-xl md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input data-testid="products-search-input" value={q} onChange={e => setQ(e.target.value)} placeholder={t('p.search')} aria-label={t('p.search')} className="input rounded-full ps-11" />
          </div>
          <select data-testid="products-category-filter" value={category} onChange={e => setParam('category', e.target.value)} className="input rounded-full md:w-64" aria-label={t('p.all')}>
            <option value="">{t('p.all')}</option>
            {cats.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-muted" />
            <select data-testid="products-sort-select" value={sort} onChange={e => setParam('sort', e.target.value)} className="input rounded-full md:w-48" aria-label={t('p.sort')}>
              {['featured', 'newest', 'name', 'popular'].map(s => <option key={s} value={s}>{t(`p.sort.${s}`)}</option>)}
            </select>
          </div>
        </div>
        <div className="mb-8 flex flex-wrap gap-2">
          <button onClick={() => setParam('category', '')} data-testid="category-chip-all" className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${!category ? 'border-primary bg-primary text-bg' : 'border-line/15 hover:border-accent'}`}>{t('p.all')}</button>
          {cats.map(c => (
            <button key={c.id} onClick={() => setParam('category', c.slug)} data-testid={`category-chip-${c.slug}`} className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${category === c.slug ? 'border-primary bg-primary text-bg' : 'border-line/15 hover:border-accent'}`}>{c.name}</button>
          ))}
          <span className="ms-auto self-center text-sm text-muted" data-testid="products-count">{meta.total} {t('p.results')}</span>
        </div>
        {items === null ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-[460px]" />)}</div>
        ) : items.length === 0 ? (
          <div data-testid="products-empty" className="card grid place-items-center p-16 text-center"><Search className="h-10 w-10 text-accent" /><p className="mt-4 font-serif text-2xl">{t('p.empty')}</p></div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="products-grid">{items.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
        )}
        {items && page < meta.pages && (
          <div className="mt-12 text-center"><button data-testid="products-load-more-btn" onClick={more} disabled={loadingMore} className="btn-outline px-10">{loadingMore ? <Spinner /> : t('p.loadmore')}</button></div>
        )}
      </section>
    </>
  );
}

export default function ProductsPage() {
  return <Suspense fallback={<div className="container py-24"><Skeleton className="h-96" /></div>}><Catalogue /></Suspense>;
}
