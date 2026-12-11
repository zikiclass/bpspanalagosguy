'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, GitCompare, Heart, Plus } from 'lucide-react';
import { useSite } from '@/components/SiteProvider';
import { formatPrice } from '@/lib/api';
import type { Availability, Product } from '@/lib/types';

const AV_STYLE: Record<Availability, string> = {
  in_stock: 'bg-emerald-600', limited: 'bg-amber-500', on_request: 'bg-accent', out_of_stock: 'bg-red-600',
};

export function AvailabilityBadge({ value }: { value: Availability }) {
  const { t } = useSite();
  return (
    <span data-testid="availability-badge" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
      <span className={`h-2 w-2 rounded-full ${AV_STYLE[value]} ${value === 'in_stock' ? 'animate-pulse' : ''}`} />{t(`avail.${value}`)}
    </span>
  );
}

export function PriceLabel({ p, large = false }: { p: Product; large?: boolean }) {
  const { t, lang } = useSite();
  const price = formatPrice(p.price, p.currency, lang);
  return price ? (
    <span className={large ? 'font-serif text-4xl' : 'font-serif text-xl'}>{price}<span className="ms-1 font-sans text-xs text-muted">/ {p.unit}</span></span>
  ) : <span className={`${large ? 'text-lg' : 'text-sm'} font-semibold text-bronze dark:text-accent`}>{t('p.onrequest')}</span>;
}

export function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { t, inquiry, addInquiry, wishlist, toggleWish, compare, toggleCompare, toast } = useSite();
  const inList = inquiry.some(i => i.id === p.id);
  const saved = wishlist.some(i => i.id === p.id);
  const comparing = compare.includes(p.id);
  return (
    <motion.article initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55, delay: (index % 3) * 0.08 }}
      data-testid={`product-card-${p.slug}`} className="group flex flex-col overflow-hidden rounded-2xl border border-line/10 bg-card shadow-card transition-[box-shadow,transform] duration-500 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-soft">
        <Link href={`/products/${p.slug}`} aria-label={p.name}>
          {p.image && <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105" />}
          <span className="absolute inset-0 bg-gradient-to-t from-charcoal/40 via-transparent to-transparent opacity-60" />
        </Link>
        {p.featured && <span data-testid="featured-badge" className="absolute start-4 top-4 rounded-full bg-accent px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-charcoal">{t('p.featured')}</span>}
        <div className="absolute end-3 top-3 flex flex-col gap-2">
          <button data-testid={`wishlist-toggle-${p.slug}`} onClick={() => toggleWish(p)} aria-label={t('p.save')} className={`grid h-9 w-9 place-items-center rounded-full backdrop-blur-md transition-colors ${saved ? 'bg-accent text-charcoal' : 'bg-ivory/80 text-charcoal hover:bg-ivory'}`}><Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} /></button>
          <button data-testid={`compare-toggle-${p.slug}`} onClick={() => toggleCompare(p.id)} aria-label={t('p.compare')} className={`grid h-9 w-9 place-items-center rounded-full backdrop-blur-md transition-colors ${comparing ? 'bg-accent text-charcoal' : 'bg-ivory/80 text-charcoal hover:bg-ivory'}`}><GitCompare className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-bronze dark:text-accent">{p.category_name}</p>
        <h3 className="mt-2 text-2xl leading-tight"><Link href={`/products/${p.slug}`} className="transition-colors hover:text-bronze dark:hover:text-accent">{p.name}</Link></h3>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{p.short_description}</p>
        <div className="mt-5 flex items-center justify-between border-t border-line/10 pt-4">
          <PriceLabel p={p} /><AvailabilityBadge value={p.availability} />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link href={`/products/${p.slug}`} data-testid={`view-details-${p.slug}`} className="btn-outline px-3 py-2.5 text-xs">{t('p.view')}<ArrowUpRight className="h-3.5 w-3.5" /></Link>
          <button data-testid={`add-inquiry-${p.slug}`} onClick={() => { addInquiry(p); toast(`${p.name} → ${t('nav.inquiry')}`); }}
            className={`btn px-3 py-2.5 text-xs ${inList ? 'bg-soft text-ink' : 'bg-btn text-btn-ink hover:shadow-lift'}`}>
            {inList ? <><Check className="h-3.5 w-3.5" />{t('p.added')}</> : <><Plus className="h-3.5 w-3.5" />{t('p.request')}</>}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
