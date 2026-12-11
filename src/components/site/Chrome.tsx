'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Phone, Mail, Send, MessageCircle } from 'lucide-react';
import { Facebook, Instagram, Linkedin, Twitter } from '@/components/site/BrandIcons';
import { useSite } from '@/components/SiteProvider';
import { api, waLink } from '@/lib/api';
import { Spinner } from '@/components/ui';

export function Newsletter({ compact = false }: { compact?: boolean }) {
  const { t, lang, toast } = useSite();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try { await api('/newsletter', { method: 'POST', json: { email, language: lang } }); setDone(true); setEmail(''); toast(t('news.ok')); }
    catch (err: any) { toast(err.message || t('f.error'), 'err'); } finally { setBusy(false); }
  };
  if (done) return <p data-testid="newsletter-success" className="font-serif text-xl text-accent">{t('news.ok')}</p>;
  return (
    <form onSubmit={submit} className={`flex w-full gap-2 ${compact ? 'flex-col sm:flex-row' : 'flex-col sm:flex-row'}`} data-testid="newsletter-form">
      <input data-testid="newsletter-email-input" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder={t('news.placeholder')} aria-label={t('news.placeholder')}
        className="w-full rounded-full border border-ivory/20 bg-ivory/5 px-5 py-3 text-sm text-ivory placeholder:text-ivory/50 focus:border-gold focus:outline-none" />
      <button data-testid="newsletter-submit-btn" disabled={busy} className="btn-gold shrink-0">{busy ? <Spinner /> : t('news.btn')}</button>
    </form>
  );
}

export function Footer() {
  const { t, site } = useSite();
  const s = site?.settings || {};
  const social = s.social_links || {};
  const icons: Record<string, any> = { linkedin: Linkedin, facebook: Facebook, instagram: Instagram, x: Twitter };
  return (
    <footer data-testid="site-footer" className="grain relative overflow-hidden bg-[#0E1714] text-ivory">
      <div className="container relative z-10 grid gap-12 py-20 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="font-serif text-3xl">{s.company_name || 'BP Energía España S.A.U.'}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/60">{t('footer.tagline')}</p>
          <div className="mt-6 flex gap-2">
            {Object.entries(social).filter(([, v]) => v).map(([k, v]) => { const I = icons[k] || Send; return (
              <a key={k} href={v as string} target="_blank" rel="noopener noreferrer" aria-label={k} className="grid h-10 w-10 place-items-center rounded-full border border-ivory/15 transition-colors hover:border-gold hover:text-gold"><I className="h-4 w-4" /></a>
            ); })}
          </div>
        </div>
        <div className="md:col-span-2">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold">{t('footer.products')}</p>
          <ul className="space-y-2.5 text-sm text-ivory/70">
            {(site?.categories || []).map(c => <li key={c.id}><Link href={`/products?category=${c.slug}`} className="transition-colors hover:text-gold">{c.name}</Link></li>)}
            <li><Link href="/quote" className="transition-colors hover:text-gold">{t('nav.quote')}</Link></li>
          </ul>
        </div>
        <div className="md:col-span-2">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold">{t('footer.company')}</p>
          <ul className="space-y-2.5 text-sm text-ivory/70">
            {[['/about', 'nav.about'], ['/contact', 'nav.contact'], ['/faq', 'nav.faq'], ['/shipping', 'nav.shipping']].map(([h, k]) => <li key={h}><Link href={h} className="transition-colors hover:text-gold">{t(k)}</Link></li>)}
            {(site?.pages || []).filter(p => !['about', 'faq', 'shipping', 'privacy', 'terms', 'cookies'].includes(p.slug)).map(p => <li key={p.id}><Link href={`/${p.slug}`} className="transition-colors hover:text-gold">{p.title}</Link></li>)}
          </ul>
        </div>
        <div className="space-y-4 text-sm text-ivory/70 md:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">{t('loc.head')}</p>
          <p className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span><strong className="text-ivory">{s.head_office_name}</strong><br />{s.head_office_address}</span></p>
          <p className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span><strong className="text-ivory">{s.branch_office_name}</strong> — {t('loc.branch')}<br />{s.branch_office_address}</span></p>
          {s.phone && <a href={`tel:${s.phone}`} className="flex gap-3 transition-colors hover:text-gold"><Phone className="h-4 w-4 text-gold" /><bdi dir="ltr">{s.phone}</bdi></a>}
          {s.email && <a href={`mailto:${s.email}`} className="flex gap-3 transition-colors hover:text-gold"><Mail className="h-4 w-4 text-gold" />{s.email}</a>}
        </div>
      </div>
      <div className="relative z-10 border-t border-ivory/10">
        <div className="container flex flex-col items-center justify-between gap-3 py-6 text-xs text-ivory/50 md:flex-row">
          <p>© {new Date().getFullYear()} {s.company_name}. {t('footer.rights')}</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-gold">{t('legal.privacy')}</Link>
            <Link href="/terms" className="hover:text-gold">{t('legal.terms')}</Link>
            <Link href="/cookies" className="hover:text-gold">{t('legal.cookies')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

const TelegramIcon = () => (<svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden><path d="M9.04 15.6 8.9 19.4c.4 0 .58-.17.8-.38l1.9-1.82 3.95 2.9c.72.4 1.24.19 1.43-.67l2.6-12.2c.24-1.08-.38-1.5-1.08-1.24L3.2 10.3c-1.04.4-1.03.99-.18 1.25l3.9 1.22 9.05-5.7c.43-.28.81-.13.5.16z" /></svg>);
const WhatsAppIcon = () => (<svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden><path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41" /></svg>);

export function FloatingContact() {
  const { site, t } = useSite();
  const s = site?.settings || {};
  const wa = s.whatsapp_enabled === '1' ? waLink(s.whatsapp_number) : '';
  const tg = s.telegram_enabled === '1' && s.telegram_link ? s.telegram_link : '';
  if (!wa && !tg) return null;
  return (
    <div className="fixed bottom-28 right-5 z-40 flex flex-col gap-3" data-testid="floating-contact">
      {wa && (
        <motion.a initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6 }} whileHover={{ scale: 1.08 }} href={wa} target="_blank" rel="noopener noreferrer"
          data-testid="floating-whatsapp-btn" aria-label={t('contact.whatsapp')} className="group relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lift">
          <WhatsAppIcon /><span className="pointer-events-none absolute right-16 whitespace-nowrap rounded-full bg-charcoal px-3 py-1.5 text-xs text-ivory opacity-0 transition-opacity group-hover:opacity-100">{t('contact.whatsapp')}</span>
        </motion.a>
      )}
      {tg && (
        <motion.a initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.75 }} whileHover={{ scale: 1.08 }} href={tg} target="_blank" rel="noopener noreferrer"
          data-testid="floating-telegram-btn" aria-label={t('contact.telegram')} className="group relative grid h-14 w-14 place-items-center rounded-full bg-[#229ED9] text-white shadow-lift">
          <TelegramIcon /><span className="pointer-events-none absolute right-16 whitespace-nowrap rounded-full bg-charcoal px-3 py-1.5 text-xs text-ivory opacity-0 transition-opacity group-hover:opacity-100">{t('contact.telegram')}</span>
        </motion.a>
      )}
    </div>
  );
}

export { WhatsAppIcon, TelegramIcon };

// Cookie consent + third-party integrations (Smartsupp, Google Analytics) – public pages only, loaded after consent.
export function ConsentAndIntegrations() {
  const { site, t } = useSite();
  const [consent, setConsent] = useState<string | null>('pending');
  useEffect(() => setConsent(localStorage.getItem('bp_consent')), []);
  const s = site?.settings || {};

  useEffect(() => {
    if (consent !== 'all' || !site) return;
    const w = window as any;
    if (s.smartsupp_enabled === '1' && /^[a-f0-9]{30,64}$/.test(s.smartsupp_key || '') && !w.smartsupp) {
      w._smartsupp = w._smartsupp || {}; w._smartsupp.key = s.smartsupp_key;
      const o: any = (w.smartsupp = function () { o._.push(arguments); }); o._ = [];
      const sc = document.createElement('script'); sc.async = true; sc.charset = 'utf-8'; sc.src = 'https://www.smartsuppchat.com/loader.js?'; sc.id = 'smartsupp-loader';
      document.body.appendChild(sc);
    }
    if (/^G-[A-Z0-9]{4,16}$/.test(s.ga_measurement_id || '') && !w.gtag) {
      const sc = document.createElement('script'); sc.async = true; sc.src = `https://www.googletagmanager.com/gtag/js?id=${s.ga_measurement_id}`; document.head.appendChild(sc);
      w.dataLayer = w.dataLayer || []; w.gtag = function () { w.dataLayer.push(arguments); }; w.gtag('js', new Date()); w.gtag('config', s.ga_measurement_id);
    }
  }, [consent, site]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (v: string) => { localStorage.setItem('bp_consent', v); setConsent(v); };
  return (
    <AnimatePresence>
      {consent === null && (
        <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} data-testid="cookie-banner"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-3xl rounded-2xl border border-line/10 bg-surface/95 p-5 shadow-lift backdrop-blur-xl md:flex md:items-center md:gap-6">
          <p className="text-sm text-muted"><MessageCircle className="me-2 inline h-4 w-4 text-accent" />{t('cookie.text')} <Link href="/cookies" className="underline">{t('legal.cookies')}</Link></p>
          <div className="mt-4 flex shrink-0 gap-2 md:mt-0">
            <button data-testid="cookie-decline-btn" onClick={() => choose('essential')} className="btn-outline py-2.5">{t('cookie.decline')}</button>
            <button data-testid="cookie-accept-btn" onClick={() => choose('all')} className="btn-primary py-2.5">{t('cookie.accept')}</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
