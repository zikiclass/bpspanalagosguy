'use client';
import Link from 'next/link';
import { Compass } from 'lucide-react';
import { useSite } from '@/components/SiteProvider';

export default function NotFound() {
  const { t } = useSite();
  return (
    <section data-testid="not-found-page" className="container grid min-h-[70vh] place-items-center py-24 text-center">
      <div>
        <p className="font-serif text-[9rem] leading-none text-accent/80">404</p>
        <Compass className="mx-auto -mt-4 h-8 w-8 text-muted" />
        <h1 className="mt-6 text-4xl">{t('nf.title')}</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">{t('nf.text')}</p>
        <Link href="/" data-testid="not-found-home-btn" className="btn-primary mt-8">{t('nf.back')}</Link>
      </div>
    </section>
  );
}
