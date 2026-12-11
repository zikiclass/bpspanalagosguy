'use client';
import Link from 'next/link';
import { ClipboardList, Heart, Trash2, GitCompare } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSite } from '@/components/SiteProvider';
import { PageHero } from '@/components/site/PageHero';
import { AvailabilityBadge, PriceLabel } from '@/components/site/ProductCard';
import { api } from '@/lib/api';
import type { ListItem, Product } from '@/lib/types';

function Empty({ text, testid }: { text: string; testid: string }) {
  const { t } = useSite();
  return <div data-testid={testid} className="card grid place-items-center p-16 text-center"><ClipboardList className="h-10 w-10 text-accent" /><p className="mt-4 font-serif text-2xl">{text}</p><Link href="/products" className="btn-primary mt-6">{t('common.viewall')}</Link></div>;
}

function Row({ i, children }: { i: ListItem; children?: React.ReactNode }) {
  return (
    <div className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center" data-testid={`list-row-${i.slug}`}>
      <Link href={`/products/${i.slug}`} className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-soft">{i.image && <img src={i.image} alt="" className="h-full w-full object-cover" />}</Link>
      <Link href={`/products/${i.slug}`} className="flex-1 font-serif text-xl hover:text-accent">{i.name}</Link>
      {children}
    </div>
  );
}

export function InquiryView() {
  const { t, inquiry, removeInquiry, setQty } = useSite();
  return (
    <>
      <PageHero eyebrow={t('nav.inquiry')} title={t('inq.title')} sub={t('sales.notice')} testid="inquiry-page-title" />
      <section className="container max-w-4xl space-y-4 py-16">
        {inquiry.length === 0 ? <Empty text={t('inq.empty')} testid="inquiry-empty" /> : (
          <>
            {inquiry.map(i => (
              <Row key={i.id} i={i}>
                <input data-testid={`inquiry-qty-${i.slug}`} value={i.quantity || ''} onChange={e => setQty(i.id, e.target.value)} placeholder={`${t('f.quantity')} (${i.unit})`} className="input sm:w-52" />
                <button data-testid={`inquiry-remove-${i.slug}`} onClick={() => removeInquiry(i.id)} aria-label={t('inq.remove')} className="grid h-11 w-11 place-items-center rounded-xl text-muted hover:bg-soft hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
              </Row>
            ))}
            <div className="flex justify-end pt-4"><Link href="/quote" data-testid="inquiry-continue-btn" className="btn-primary px-10">{t('inq.submit')}</Link></div>
          </>
        )}
      </section>
    </>
  );
}

export function WishlistView() {
  const { t, wishlist, toggleWish, addInquiry } = useSite();
  return (
    <>
      <PageHero eyebrow={t('nav.wishlist')} title={t('wish.title')} testid="wishlist-page-title" />
      <section className="container max-w-4xl space-y-4 py-16">
        {wishlist.length === 0 ? <Empty text={t('wish.empty')} testid="wishlist-empty" /> : wishlist.map(i => (
          <Row key={i.id} i={i}>
            <button onClick={() => addInquiry(i)} className="btn-outline py-2 text-xs"><ClipboardList className="h-4 w-4" />{t('p.add')}</button>
            <button onClick={() => toggleWish(i)} aria-label={t('inq.remove')} className="grid h-11 w-11 place-items-center rounded-xl text-accent hover:bg-soft"><Heart className="h-4 w-4 fill-current" /></button>
          </Row>
        ))}
      </section>
    </>
  );
}

export function CompareView() {
  const { t, compare, toggleCompare, lang, addInquiry } = useSite();
  const [items, setItems] = useState<Product[]>([]);
  useEffect(() => { if (compare.length) api(`/products?ids=${compare.join(',')}&per_page=4&lang=${lang}`).then(r => setItems(r.items)); else setItems([]); }, [compare, lang]);
  const specLabels = Array.from(new Set(items.flatMap(p => p.specifications.map(s => s.label))));
  const rows: [string, (p: Product) => React.ReactNode][] = [
    [t('p.price'), p => <PriceLabel p={p} />], [t('p.availability'), p => <AvailabilityBadge value={p.availability} />],
    [t('p.moq'), p => p.min_order || '—'], [t('p.unit'), p => p.unit], [t('p.packaging'), p => p.packaging || '—'],
    ...specLabels.map(l => [l, (p: Product) => p.specifications.find(s => s.label === l)?.value || '—'] as [string, (p: Product) => React.ReactNode]),
  ];
  return (
    <>
      <PageHero eyebrow={t('nav.compare')} title={t('compare.title')} sub={t('compare.empty')} testid="compare-page-title" />
      <section className="container py-16">
        {compare.length === 0 ? <Empty text={t('compare.empty')} testid="compare-empty" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm" data-testid="compare-table">
              <thead><tr><th className="w-48" />{items.map(p => (
                <th key={p.id} className="w-64 p-3 align-top text-start">
                  <div className="h-40 overflow-hidden rounded-xl bg-soft">{p.image && <img src={p.image} alt="" className="h-full w-full object-cover" />}</div>
                  <Link href={`/products/${p.slug}`} className="mt-3 block font-serif text-xl font-normal">{p.name}</Link>
                  <div className="mt-3 flex gap-2"><button onClick={() => addInquiry(p)} className="btn-primary px-3 py-2 text-xs">{t('p.add')}</button><button onClick={() => toggleCompare(p.id)} className="btn-outline px-3 py-2 text-xs"><GitCompare className="h-3.5 w-3.5" />{t('inq.remove')}</button></div>
                </th>
              ))}</tr></thead>
              <tbody>{rows.map(([label, fn]) => <tr key={label} className="border-t border-line/10"><th className="p-3 text-start text-xs uppercase tracking-wider text-muted">{label}</th>{items.map(p => <td key={p.id} className="p-3">{fn(p)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
