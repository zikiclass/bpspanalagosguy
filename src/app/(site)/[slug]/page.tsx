'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useSite } from '@/components/SiteProvider';
import { PageHero } from '@/components/site/PageHero';
import { Markdown, Skeleton } from '@/components/ui';
import { api } from '@/lib/api';
import type { Page } from '@/lib/types';
import NotFound from '@/app/not-found';

function Faq({ text }: { text: string }) {
  const blocks = text.split(/^###\s+/m).slice(1).map(b => { const [q, ...rest] = b.split('\n'); return { q: q.trim(), a: rest.join('\n').trim() }; });
  const intro = text.split(/^###\s+/m)[0];
  const [open, setOpen] = useState<number | null>(0);
  return (
    <>
      {intro.trim() && <Markdown text={intro} className="mb-8" />}
      <div className="divide-y divide-line/10 rounded-2xl border border-line/10 bg-card" data-testid="faq-list">
        {blocks.map((b, i) => (
          <div key={i}>
            <button data-testid={`faq-question-${i}`} onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-6 p-6 text-start">
              <span className="font-serif text-xl">{b.q}</span>
              <Plus className={`h-5 w-5 shrink-0 text-accent transition-transform duration-300 ${open === i ? 'rotate-45' : ''}`} />
            </button>
            <AnimatePresence initial={false}>
              {open === i && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><Markdown text={b.a} className="px-6 pb-6" /></motion.div>}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </>
  );
}

export default function CmsPage({ params }: { params: { slug: string } }) {
  const { lang, site } = useSite();
  const [page, setPage] = useState<Page | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { setMissing(false); api(`/pages/${params.slug}?lang=${lang}`).then(r => setPage(r.page)).catch(() => setMissing(true)); }, [params.slug, lang]);
  useEffect(() => { if (page) document.title = `${page.seo_title || page.title} | ${site?.settings.company_name || ''}`; }, [page, site]);
  if (missing) return <NotFound />;
  if (!page) return <div className="container py-24"><Skeleton className="h-96" /></div>;
  return (
    <article data-testid={`cms-page-${page.slug}`}>
      <PageHero eyebrow={site?.settings.company_name} title={page.title} image={page.hero_image} testid="cms-page-title" />
      <div className="container max-w-3xl py-16">{page.slug === 'faq' ? <Faq text={page.content || ''} /> : <Markdown text={page.content} />}</div>
    </article>
  );
}
