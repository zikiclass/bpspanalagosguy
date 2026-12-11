'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Building2, FileText, Globe2, Handshake, MapPin, MessagesSquare, Phone, Ship } from 'lucide-react';
import { useSite } from '@/components/SiteProvider';
import { Reveal, SectionHead, Skeleton } from '@/components/ui';
import { ProductCard } from '@/components/site/ProductCard';
import { QuoteForm } from '@/components/site/Forms';
import { Newsletter } from '@/components/site/Chrome';
import { api } from '@/lib/api';
import { Locations } from '@/components/site/Locations';
import type { Product } from '@/lib/types';

function Hero() {
  const { t, site } = useSite();
  const img = site?.settings.hero_image;
  return (
    <section data-testid="hero-section" className="grain relative isolate overflow-hidden bg-[#0E1714] text-ivory">
      {img && <motion.img initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease: 'easeOut' }} src={img} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-70" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0E1714] via-[#0E1714]/80 to-transparent rtl:bg-gradient-to-l" />
      <div className="container grid min-h-[82vh] items-end gap-12 pb-20 pt-28 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="eyebrow !text-gold">{t('hero.eyebrow')}</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            data-testid="hero-title" className="mt-6 text-5xl leading-[1.02] sm:text-6xl lg:text-7xl xl:text-[5.5rem]">{t('hero.title')}</motion.h1>
          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.8 }} className="mt-8 max-w-xl text-base leading-relaxed text-ivory/75 md:text-lg">{t('hero.subtitle')}</motion.p>
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="mt-10 flex flex-wrap gap-3">
            <Link href="/products" data-testid="hero-explore-products-btn" className="btn-gold px-8 py-4">{t('hero.cta1')}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
            <Link href="/contact" data-testid="hero-contact-sales-btn" className="btn-ghost-light px-8 py-4">{t('hero.cta2')}</Link>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9, duration: 0.8 }} className="hidden lg:col-span-4 lg:col-start-9 lg:block">
          <div className="rounded-2xl border border-ivory/15 bg-ivory/5 p-6 backdrop-blur-xl">
            {(site?.categories || []).map((c, i) => (
              <Link key={c.id} href={`/products?category=${c.slug}`} className={`group flex items-center justify-between py-4 ${i ? 'border-t border-ivory/10' : ''}`}>
                <span><span className="block text-[10px] uppercase tracking-[0.25em] text-gold">0{i + 1}</span><span className="font-serif text-xl">{c.name}</span></span>
                <ArrowRight className="h-4 w-4 text-gold transition-transform group-hover:translate-x-1 rtl:rotate-180" />
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Intro() {
  const { t, site } = useSite();
  return (
    <section className="container py-24 md:py-32" data-testid="intro-section">
      <div className="grid items-center gap-14 lg:grid-cols-12">
        <Reveal className="lg:col-span-6">
          <div className="relative">
            {site?.settings.intro_image && <img src={site.settings.intro_image} alt="" className="aspect-[4/5] w-full rounded-2xl object-cover shadow-lift md:aspect-[5/4]" />}
            <div className="absolute -bottom-8 end-6 hidden rounded-2xl bg-primary p-6 text-bg shadow-lift md:block">
              <p className="font-serif text-4xl">{site?.categories.length || 3}</p><p className="text-xs uppercase tracking-widest opacity-80">{t('cats.title')}</p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-5 lg:col-start-8">
          <span className="eyebrow">{t('intro.eyebrow')}</span>
          <h2 className="mt-5 text-4xl leading-[1.1] md:text-5xl">{t('intro.title')}</h2>
          <p className="mt-6 text-lg leading-relaxed text-muted">{t('intro.text')}</p>
          <Link href="/about" data-testid="intro-about-link" className="mt-8 inline-flex items-center gap-2 font-semibold text-bronze transition-[gap] hover:gap-3 dark:text-accent">{t('nav.about')}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
        </Reveal>
      </div>
    </section>
  );
}

function Featured() {
  const { t, lang } = useSite();
  const [items, setItems] = useState<Product[] | null>(null);
  useEffect(() => { api(`/products?featured=1&per_page=6&lang=${lang}`).then(r => setItems(r.items)).catch(() => setItems([])); }, [lang]);
  return (
    <section className="bg-soft/70 py-24 md:py-32" data-testid="featured-section">
      <div className="container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead eyebrow={t('p.featured')} title={t('featured.title')} sub={t('featured.sub')} />
          <Link href="/products" className="btn-outline mb-12 shrink-0">{t('common.viewall')}</Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items === null ? [0, 1, 2].map(i => <Skeleton key={i} className="h-[460px]" />) : items.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
        </div>
      </div>
    </section>
  );
}

function Categories() {
  const { t, site } = useSite();
  return (
    <section className="container py-24 md:py-32" data-testid="categories-section">
      <SectionHead eyebrow={t('nav.products')} title={t('cats.title')} sub={t('cats.sub')} />
      <div className="grid gap-6 md:grid-cols-3">
        {(site?.categories || []).map((c, i) => (
          <Reveal key={c.id} delay={i * 0.1}>
            <Link href={`/products?category=${c.slug}`} data-testid={`category-card-${c.slug}`} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl shadow-card">
              {c.image && <img src={c.image} alt={c.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-105" />}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1714] via-[#0E1714]/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 text-ivory">
                <span className="text-[11px] uppercase tracking-[0.25em] text-gold">0{i + 1} · {c.product_count} {t('cats.products')}</span>
                <h3 className="mt-2 text-3xl">{c.name}</h3>
                <p className="mt-2 line-clamp-2 max-h-0 text-sm text-ivory/70 opacity-0 transition-[max-height,opacity] duration-500 group-hover:max-h-20 group-hover:opacity-100">{c.description}</p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Why() {
  const { t } = useSite();
  const items = [[Building2, 'why.1'], [FileText, 'why.2'], [MessagesSquare, 'why.3'], [Globe2, 'why.4']] as const;
  return (
    <section className="grain relative bg-forest py-24 text-ivory md:py-32" data-testid="why-section">
      <div className="container relative z-10 grid gap-14 lg:grid-cols-12">
        <Reveal className="lg:col-span-4"><span className="eyebrow !text-gold">{t('nav.about')}</span><h2 className="mt-5 text-4xl leading-tight md:text-5xl">{t('why.title')}</h2></Reveal>
        <div className="grid gap-px overflow-hidden rounded-2xl bg-ivory/10 sm:grid-cols-2 lg:col-span-8">
          {items.map(([I, k], i) => (
            <Reveal key={k} delay={i * 0.08} className="bg-forest p-8 transition-colors duration-500 hover:bg-emerald">
              <I className="h-7 w-7 text-gold" strokeWidth={1.4} />
              <h3 className="mt-6 text-2xl">{t(`${k}t`)}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ivory/70">{t(`${k}d`)}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function B2B() {
  const { t, site } = useSite();
  const steps = ['b2b.s1', 'b2b.s2', 'b2b.s3', 'b2b.s4'];
  return (
    <section className="container py-24 md:py-32" data-testid="b2b-section">
      <SectionHead eyebrow={t('b2b.eyebrow')} title={t('b2b.title')} sub={t('sales.notice')} />
      <ol className="grid gap-6 md:grid-cols-4">
        {steps.map((k, i) => (
          <Reveal key={k} delay={i * 0.1}>
            <li className="card h-full p-7 transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-lift">
              <span className="font-serif text-5xl text-accent">0{i + 1}</span>
              <p className="mt-6 font-semibold leading-snug">{t(k)}</p>
            </li>
          </Reveal>
        ))}
      </ol>
      {site?.settings.online_payment_enabled !== '1' && <p className="mt-8 flex items-center gap-2 text-sm text-muted"><Handshake className="h-4 w-4 text-accent" />{t('sales.notice')}</p>}
    </section>
  );
}

function QuoteSection() {
  const { t } = useSite();
  return (
    <section className="container py-24 md:py-32" data-testid="home-quote-section">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4"><SectionHead eyebrow={t('nav.quote')} title={t('quote.title')} sub={t('quote.sub')} />
          <Reveal><p className="flex items-center gap-3 text-sm text-muted"><Ship className="h-5 w-5 text-accent" />{t('sales.notice')}</p></Reveal></div>
        <div className="lg:col-span-8"><QuoteForm /></div>
      </div>
    </section>
  );
}

function NewsletterSection() {
  const { t } = useSite();
  return (
    <section className="container pb-24" data-testid="newsletter-section">
      <div className="grain relative overflow-hidden rounded-3xl bg-charcoal p-10 text-ivory md:p-16">
        <div className="relative z-10 grid items-center gap-8 md:grid-cols-2">
          <div><h2 className="text-4xl">{t('news.title')}</h2><p className="mt-3 text-ivory/60">{t('news.sub')}</p></div>
          <Newsletter />
        </div>
      </div>
    </section>
  );
}

const SECTIONS: Record<string, () => JSX.Element> = { intro: Intro, featured: Featured, categories: Categories, why: Why, b2b: B2B, locations: Locations, quote: QuoteSection, newsletter: NewsletterSection };

export default function HomePage() {
  const { site } = useSite();
  const order: string[] = Array.isArray(site?.settings.home_sections) ? site!.settings.home_sections : Object.keys(SECTIONS);
  return (
    <>
      <Hero />
      {order.filter(k => SECTIONS[k]).map(k => { const S = SECTIONS[k]; return <S key={k} />; })}
    </>
  );
}
