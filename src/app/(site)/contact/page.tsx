'use client';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useSite } from '@/components/SiteProvider';
import { PageHero } from '@/components/site/PageHero';
import { ContactForm } from '@/components/site/Forms';
import { TelegramIcon, WhatsAppIcon } from '@/components/site/Chrome';
import { Locations } from '@/components/site/Locations';
import { waLink } from '@/lib/api';

export default function ContactPage() {
  const { t, site } = useSite();
  const s = site?.settings || {};
  const channels = [
    s.phone && { k: 'phone', I: Phone, label: t('contact.phone'), value: s.phone, href: `tel:${s.phone}` },
    s.email && { k: 'email', I: Mail, label: t('contact.email'), value: s.email, href: `mailto:${s.email}` },
    s.whatsapp_enabled === '1' && s.whatsapp_number && { k: 'whatsapp', I: WhatsAppIcon, label: t('contact.whatsapp'), value: s.whatsapp_number, href: waLink(s.whatsapp_number) },
    s.telegram_enabled === '1' && s.telegram_link && { k: 'telegram', I: TelegramIcon, label: t('contact.telegram'), value: s.telegram_link.replace('https://', ''), href: s.telegram_link },
  ].filter(Boolean) as { k: string; I: any; label: string; value: string; href: string }[];
  return (
    <>
      <PageHero eyebrow={t('nav.contact')} title={t('contact.title')} sub={t('contact.sub')} testid="contact-page-title" />
      <section className="container grid gap-10 py-16 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {[{ k: 'loc.head', n: s.head_office_name, a: s.head_office_address }, { k: 'loc.branch', n: s.branch_office_name, a: s.branch_office_address }].map(o => (
            <div key={o.k} className="card p-7" data-testid={`contact-${o.k.replace('.', '-')}`}>
              <span className="eyebrow">{t(o.k)}</span><h3 className="mt-3 text-2xl">{o.n}</h3>
              <p className="mt-2 flex gap-2 text-muted"><MapPin className="mt-1 h-4 w-4 shrink-0 text-accent" />{o.a}</p>
            </div>
          ))}
          <div className="card divide-y divide-line/10">
            {channels.map(c => (
              <a key={c.k} href={c.href} target={c.k === 'phone' || c.k === 'email' ? undefined : '_blank'} rel="noopener noreferrer" data-testid={`contact-channel-${c.k}`}
                className="flex items-center gap-4 p-5 transition-colors hover:bg-soft/60 [&_svg]:h-5 [&_svg]:w-5">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-primary/10 text-primary"><c.I /></span>
                <span><span className="block text-xs uppercase tracking-widest text-muted">{c.label}</span><bdi dir="ltr" className="font-semibold">{c.value}</bdi></span>
              </a>
            ))}
            {s.business_hours && <p className="flex items-center gap-4 p-5"><span className="grid h-11 w-11 place-items-center rounded-full bg-primary/10 text-primary"><Clock className="h-5 w-5" /></span><span><span className="block text-xs uppercase tracking-widest text-muted">{t('contact.hours')}</span><span className="font-semibold">{s.business_hours}</span></span></p>}
          </div>
        </div>
        <div className="lg:col-span-7"><ContactForm /></div>
      </section>
      <Locations />
    </>
  );
}
