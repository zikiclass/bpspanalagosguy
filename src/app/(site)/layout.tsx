'use client';
import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { Phone, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Header } from '@/components/site/Header';
import { Footer, FloatingContact, ConsentAndIntegrations } from '@/components/site/Chrome';
import { useSite } from '@/components/SiteProvider';
import { getToken } from '@/lib/api';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { site, t, dir } = useSite();
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => setIsAdmin(!!getToken()), []);
  useEffect(() => { document.documentElement.dir = dir; }, [dir]);
  const s = site?.settings || {};

  if (s.maintenance_mode === '1' && !isAdmin) {
    return (
      <main data-testid="maintenance-screen" className="grid min-h-screen place-items-center bg-forest px-6 text-center text-ivory">
        <div className="max-w-lg">
          <Wrench className="mx-auto h-10 w-10 text-gold" />
          <h1 className="mt-6 text-5xl">{t('maint.title')}</h1>
          <p className="mt-4 text-ivory/70">{t('maint.text')}</p>
          {s.phone && <a href={`tel:${s.phone}`} className="btn-gold mt-8"><Phone className="h-4 w-4" />{s.phone}</a>}
        </div>
      </main>
    );
  }
  return (
    <>
      <Header />
      <motion.main key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: 'easeOut' }} className="min-h-[60vh]">
        {children}
      </motion.main>
      <Footer />
      <FloatingContact />
      <ConsentAndIntegrations />
    </>
  );
}
