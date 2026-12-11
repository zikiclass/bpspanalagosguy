'use client';
import { MapPin, Phone } from 'lucide-react';
import { useSite } from '@/components/SiteProvider';
import { Reveal, SectionHead } from '@/components/ui';

export function Locations() {
  const { t, site } = useSite();
  const s = site?.settings || {};
  const offices = [
    { k: 'loc.head', name: s.head_office_name, addr: s.head_office_address, map: s.head_office_map },
    { k: 'loc.branch', name: s.branch_office_name, addr: s.branch_office_address, map: s.branch_office_map },
  ];
  return (
    <section className="bg-soft/70 py-24 md:py-32" data-testid="locations-section">
      <div className="container">
        <SectionHead eyebrow={t('nav.contact')} title={t('loc.title')} />
        <div className="grid gap-6 md:grid-cols-2">
          {offices.map((o, i) => (
            <Reveal key={o.k} delay={i * 0.1}>
              <div className="card overflow-hidden" data-testid={`office-card-${i}`}>
                {o.map && <iframe src={o.map} title={o.name} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-64 w-full border-0 grayscale-[40%] dark:invert-[0.9] dark:hue-rotate-180" />}
                <div className="p-7">
                  <span className="eyebrow">{t(o.k)}</span>
                  <h3 className="mt-3 text-2xl">{o.name}</h3>
                  <p className="mt-3 flex gap-2 text-muted"><MapPin className="mt-1 h-4 w-4 shrink-0 text-accent" />{o.addr}</p>
                  {i === 0 && s.phone && <a href={`tel:${s.phone}`} className="mt-2 flex gap-2 text-muted transition-colors hover:text-accent"><Phone className="mt-1 h-4 w-4 text-accent" /><bdi dir="ltr">{s.phone}</bdi></a>}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

