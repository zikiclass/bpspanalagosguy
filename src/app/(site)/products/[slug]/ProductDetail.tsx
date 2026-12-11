'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronRight, ClipboardList, GitCompare, Heart, Mail, Package, Share2, Ship } from 'lucide-react';
import { Facebook, Linkedin } from '@/components/site/BrandIcons';
import { useSite } from '@/components/SiteProvider';
import { AvailabilityBadge, PriceLabel, ProductCard } from '@/components/site/ProductCard';
import { WhatsAppIcon } from '@/components/site/Chrome';
import { Markdown, Skeleton } from '@/components/ui';
import { api, waLink } from '@/lib/api';
import type { Product } from '@/lib/types';
import NotFound from '@/app/not-found';

export default function ProductDetail({ slug }: { slug: string }) {
  const { t, lang, addInquiry, inquiry, wishlist, toggleWish, compare, toggleCompare, pushRecent, recent, site, toast } = useSite();
  const [data, setData] = useState<{ product: Product; related: Product[] } | null>(null);
  const [missing, setMissing] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    api(`/products/${slug}?lang=${lang}`).then(r => { setData(r); setActive(0); pushRecent(r.product); }).catch(() => setMissing(true));
  }, [slug, lang]); // eslint-disable-line

  if (missing) return <NotFound />;
  if (!data) return <div className="container grid gap-10 py-16 lg:grid-cols-2"><Skeleton className="aspect-square" /><Skeleton className="h-96" /></div>;
  const p = data.product;
  const images = [p.image, ...(p.gallery || [])].filter(Boolean) as string[];
  const inList = inquiry.some(i => i.id === p.id);
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const share = [
    { k: 'linkedin', I: Linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { k: 'facebook', I: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { k: 'whatsapp', I: WhatsAppIcon, href: `https://wa.me/?text=${encodeURIComponent(`${p.name} ${url}`)}` },
    { k: 'email', I: Mail, href: `mailto:?subject=${encodeURIComponent(p.name)}&body=${encodeURIComponent(url)}` },
  ];
  const info: [string, string | null][] = [[t('p.moq'), p.min_order], [t('p.qty'), p.stock_quantity], [t('p.unit'), p.unit]];
  const waSales = site?.settings.whatsapp_enabled === '1' ? waLink(site.settings.whatsapp_number, `${t('nav.quote')}: ${p.name}`) : '';

  return (
    <div data-testid="product-detail-page">
      <div className="container py-6">
        <nav className="flex items-center gap-1.5 text-xs text-muted" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-accent">{t('nav.home')}</Link><ChevronRight className="h-3 w-3 rtl:rotate-180" />
          <Link href="/products" className="hover:text-accent">{t('nav.products')}</Link><ChevronRight className="h-3 w-3 rtl:rotate-180" />
          <Link href={`/products?category=${p.category_slug}`} className="hover:text-accent">{p.category_name}</Link>
        </nav>
      </div>
      <section className="container grid gap-12 pb-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-soft shadow-card" data-testid="product-gallery-main">
            <AnimatePresence mode="wait">
              <motion.img key={images[active]} src={images[active]} alt={p.name} initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} className="h-full w-full object-cover" />
            </AnimatePresence>
            {p.featured && <span className="absolute start-5 top-5 rounded-full bg-accent px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-charcoal">{t('p.featured')}</span>}
          </div>
          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-3">
              {images.map((src, i) => (
                <button key={src + i} data-testid={`gallery-thumb-${i}`} onClick={() => setActive(i)} className={`aspect-square overflow-hidden rounded-xl border-2 transition-[border-color,opacity] ${active === i ? 'border-accent' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <span className="eyebrow">{p.category_name}</span>
            <h1 className="mt-4 text-4xl leading-tight md:text-5xl" data-testid="product-name">{p.name}</h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">{p.short_description}</p>
            <div className="mt-8 flex items-center justify-between rounded-2xl border border-line/10 bg-soft/60 p-5">
              <div data-testid="product-price"><p className="label">{t('p.price')}</p><PriceLabel p={p} large /></div>
              <AvailabilityBadge value={p.availability} />
            </div>
            <dl className="mt-6 grid grid-cols-3 gap-3">
              {info.map(([k, v]) => <div key={k} className="rounded-xl border border-line/10 p-4"><dt className="text-[10px] uppercase tracking-widest text-muted">{k}</dt><dd className="mt-1 text-sm font-semibold">{v || '—'}</dd></div>)}
            </dl>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link href={`/quote?product=${p.slug}`} data-testid="product-request-quote-btn" className="btn-primary py-4">{t('nav.quote')}</Link>
              <button data-testid="product-add-inquiry-btn" onClick={() => { addInquiry(p); toast(`${p.name} → ${t('nav.inquiry')}`); }} className="btn-outline py-4">
                {inList ? <><Check className="h-4 w-4" />{t('p.added')}</> : <><ClipboardList className="h-4 w-4" />{t('p.add')}</>}
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button data-testid="product-wishlist-btn" onClick={() => toggleWish(p)} className="btn px-4 py-2 text-xs hover:bg-soft"><Heart className={`h-4 w-4 ${wishlist.some(w => w.id === p.id) ? 'fill-accent text-accent' : ''}`} />{t('p.save')}</button>
              <button data-testid="product-compare-btn" onClick={() => toggleCompare(p.id)} className="btn px-4 py-2 text-xs hover:bg-soft"><GitCompare className={`h-4 w-4 ${compare.includes(p.id) ? 'text-accent' : ''}`} />{t('p.compare')}</button>
              <span className="ms-auto flex items-center gap-1 text-xs text-muted"><Share2 className="h-3.5 w-3.5" />{t('p.share')}</span>
              {share.map(({ k, I, href }) => <a key={k} href={href} target="_blank" rel="noopener noreferrer" aria-label={k} data-testid={`share-${k}`} className="grid h-8 w-8 place-items-center rounded-full border border-line/10 transition-colors hover:border-accent hover:text-accent [&_svg]:h-3.5 [&_svg]:w-3.5"><I /></a>)}
            </div>
            <p className="mt-6 rounded-xl border-s-2 border-accent bg-soft/50 p-4 text-sm text-muted" data-testid="sales-notice">{t('sales.notice')}{waSales && <> · <a href={waSales} target="_blank" rel="noopener noreferrer" className="font-semibold text-bronze underline dark:text-accent">WhatsApp</a></>}</p>
          </div>
        </div>
      </section>

      <section className="border-y border-line/10 bg-soft/50 py-20">
        <div className="container grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-3xl">{t('p.description')}</h2>
            <Markdown text={p.description} className="mt-4" />
            <h2 className="mt-12 text-3xl">{t('p.specs')}</h2>
            {p.specifications?.length ? (
              <table className="mt-6 w-full overflow-hidden rounded-2xl border border-line/10 bg-card text-sm" data-testid="product-specs-table">
                <tbody>{p.specifications.map((s, i) => <tr key={i} className="border-b border-line/10 last:border-0"><th className="w-1/2 bg-soft/50 p-4 text-start font-semibold">{s.label}</th><td className="p-4 text-muted">{s.value}</td></tr>)}</tbody>
              </table>
            ) : <p className="mt-4 text-muted" data-testid="product-specs-tbc">{t('p.tbc')}</p>}
          </div>
          <div className="space-y-6 lg:col-span-5">
            {[[Package, t('p.packaging'), p.packaging], [Ship, t('p.shipping'), p.shipping_info]].map(([I, title, body]: any) => (
              <div key={title} className="card p-7"><I className="h-6 w-6 text-accent" strokeWidth={1.5} /><h3 className="mt-4 text-2xl">{title}</h3><div className="mt-3">{body ? <Markdown text={body} /> : <p className="text-muted">{t('p.tbc')}</p>}</div></div>
            ))}
          </div>
        </div>
      </section>

      {data.related.length > 0 && (
        <section className="container py-20" data-testid="related-products">
          <h2 className="mb-10 text-4xl">{t('p.related')}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{data.related.map((r, i) => <ProductCard key={r.id} p={r} index={i} />)}</div>
        </section>
      )}
      {recent.filter(r => r.id !== p.id).length > 0 && (
        <section className="container pb-20" data-testid="recently-viewed">
          <h2 className="mb-6 text-2xl">{t('recent.title')}</h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {recent.filter(r => r.id !== p.id).map(r => (
              <Link key={r.id} href={`/products/${r.slug}`} className="group w-48 shrink-0">
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-soft">{r.image && <img src={r.image} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />}</div>
                <p className="mt-2 text-sm font-semibold">{r.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
