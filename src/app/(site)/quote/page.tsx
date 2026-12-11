'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSite } from '@/components/SiteProvider';
import { PageHero } from '@/components/site/PageHero';
import { QuoteForm } from '@/components/site/Forms';

function Inner() {
  const { t } = useSite();
  const sp = useSearchParams();
  return (
    <>
      <PageHero eyebrow={t('nav.quote')} title={t('quote.title')} sub={t('quote.sub')} testid="quote-page-title" />
      <section className="container grid gap-10 py-16 lg:grid-cols-12">
        <div className="lg:col-span-8"><QuoteForm presetSlug={sp.get('product') || undefined} /></div>
        <aside className="space-y-4 lg:col-span-4">
          <div className="card p-7"><h3 className="text-2xl">{t('b2b.title')}</h3>
            <ol className="mt-5 space-y-4">{['b2b.s1', 'b2b.s2', 'b2b.s3', 'b2b.s4'].map((k, i) => <li key={k} className="flex gap-4 text-sm"><span className="font-serif text-2xl text-accent">0{i + 1}</span><span className="pt-1 text-muted">{t(k)}</span></li>)}</ol>
          </div>
          <p className="rounded-2xl border-s-2 border-accent bg-soft/60 p-5 text-sm text-muted">{t('sales.notice')}</p>
        </aside>
      </section>
    </>
  );
}
export default function QuotePage() { return <Suspense><Inner /></Suspense>; }
