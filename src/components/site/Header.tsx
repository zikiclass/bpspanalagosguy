'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ClipboardList, Globe, Heart, Menu, Moon, Search, Sun, X, Phone } from 'lucide-react';
import { useSite } from '@/components/SiteProvider';
import { LANGUAGES, type Lang } from '@/lib/i18n';
import { api } from '@/lib/api';

function SearchBox({ onDone }: { onDone?: () => void }) {
  const { t, lang } = useSite();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [items, setItems] = useState<{ id: number; slug: string; name: string; image: string; category_name: string }[]>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (q.trim().length < 2) { setItems([]); return; }
    const h = setTimeout(() => api(`/products/suggest?lang=${lang}&q=${encodeURIComponent(q)}`).then(r => { setItems(r.items); setOpen(true); }).catch(() => {}), 220);
    return () => clearTimeout(h);
  }, [q, lang]);
  const go = (e: React.FormEvent) => { e.preventDefault(); setOpen(false); router.push(`/products?q=${encodeURIComponent(q)}`); onDone?.(); };
  return (
    <form onSubmit={go} className="relative w-full" role="search">
      <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input data-testid="header-search-input" value={q} onChange={e => setQ(e.target.value)} onFocus={() => items.length && setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 180)}
        placeholder={t('p.search')} aria-label={t('p.search')} className="input rounded-full py-2.5 ps-10" />
      <AnimatePresence>
        {open && items.length > 0 && (
          <motion.ul initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} data-testid="search-suggestions"
            className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-line/10 bg-surface shadow-lift">
            {items.map(i => (
              <li key={i.id}>
                <Link href={`/products/${i.slug}`} onClick={onDone} data-testid={`suggestion-${i.slug}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-soft">
                  {i.image && <img src={i.image} alt="" className="h-10 w-10 rounded-lg object-cover" />}
                  <span><span className="block text-sm font-semibold">{i.name}</span><span className="text-xs text-muted">{i.category_name}</span></span>
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </form>
  );
}

function LangSelect() {
  const { lang, setLang } = useSite();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false); document.addEventListener('click', h); return () => document.removeEventListener('click', h); }, []);
  return (
    <div ref={ref} className="relative">
      <button data-testid="language-selector" onClick={() => setOpen(o => !o)} aria-haspopup="listbox" aria-expanded={open}
        className="flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors hover:bg-soft">
        <Globe className="h-4 w-4" /> {lang.toUpperCase()}
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} role="listbox"
            className="absolute end-0 top-12 z-50 w-48 overflow-hidden rounded-2xl border border-line/10 bg-surface py-2 shadow-lift">
            {LANGUAGES.map(l => (
              <li key={l.code}>
                <button data-testid={`lang-option-${l.code}`} onClick={() => { setLang(l.code as Lang); setOpen(false); }}
                  className={`flex w-full items-center justify-between px-4 py-2 text-start text-sm transition-colors hover:bg-soft ${lang === l.code ? 'font-bold text-bronze dark:text-accent' : ''}`}>
                  {l.label}<span className="text-xs text-muted">{l.code.toUpperCase()}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Header() {
  const { t, theme, toggleTheme, inquiry, wishlist, site } = useSite();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const s = site?.settings || {};
  useEffect(() => { const h = () => setScrolled(window.scrollY > 24); h(); window.addEventListener('scroll', h); return () => window.removeEventListener('scroll', h); }, []);
  useEffect(() => setMenu(false), [pathname]);
  const nav = [['/', 'nav.home'], ['/products', 'nav.products'], ['/about', 'nav.about'], ['/faq', 'nav.faq'], ['/contact', 'nav.contact']];
  const active = (h: string) => (h === '/' ? pathname === '/' : pathname.startsWith(h));

  return (
    <>
      {s.announcement_enabled === '1' && (
        <div data-testid="announcement-bar" className="bg-forest text-ivory">
          <div className="container flex items-center justify-between gap-4 py-2 text-xs">
            <p className="truncate tracking-wide">{t('announce.text')}</p>
            {s.phone && <a href={`tel:${s.phone.replace(/\s/g, '')}`} className="hidden shrink-0 items-center gap-1.5 text-gold transition-colors hover:text-ivory md:flex"><Phone className="h-3.5 w-3.5" /><bdi dir="ltr">{s.phone}</bdi></a>}
          </div>
        </div>
      )}
      <header data-testid="site-header" className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300 ${scrolled ? 'border-line/10 bg-bg/85 shadow-card backdrop-blur-xl' : 'border-transparent bg-bg'}`}>
        <div className="container flex h-20 items-center gap-6">
          <Link href="/" data-testid="header-logo" className="flex shrink-0 items-center gap-3">
            {s.logo_url ? <img src={s.logo_url} alt={s.company_name} className="h-10 w-auto" /> : (
              <>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-primary font-serif text-lg text-bg">bp</span>
                <span className="leading-tight"><span className="block font-serif text-lg">BP Energía</span><span className="block text-[10px] font-semibold uppercase tracking-[0.25em] text-muted">España S.A.U.</span></span>
              </>
            )}
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {nav.map(([h, k]) => (
              <Link key={h} href={h} data-testid={`nav-${k.split('.')[1]}`} className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:text-bronze dark:hover:text-accent ${active(h) ? 'text-bronze dark:text-accent' : ''}`}>
                {t(k)}
                {active(h) && <motion.span layoutId="nav-dot" className="absolute inset-x-4 -bottom-0.5 h-px bg-accent" />}
              </Link>
            ))}
          </nav>
          <div className="ms-auto hidden max-w-xs flex-1 xl:block"><SearchBox /></div>
          <div className="ms-auto flex items-center gap-1 xl:ms-0">
            <LangSelect />
            <button data-testid="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme" className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-soft">
              <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}>{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</motion.span>
            </button>
            <Link href="/wishlist" data-testid="header-wishlist" aria-label={t('nav.wishlist')} className="relative hidden h-10 w-10 place-items-center rounded-full transition-colors hover:bg-soft sm:grid">
              <Heart className="h-4 w-4" />{wishlist.length > 0 && <span className="absolute end-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-charcoal">{wishlist.length}</span>}
            </Link>
            <Link href="/inquiry" data-testid="header-inquiry-list" aria-label={t('nav.inquiry')} className="relative grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-soft">
              <ClipboardList className="h-4 w-4" />{inquiry.length > 0 && <span data-testid="inquiry-count" className="absolute end-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-charcoal">{inquiry.length}</span>}
            </Link>
            <Link href="/quote" data-testid="header-quote-btn" className="btn-primary ms-2 hidden py-2.5 md:inline-flex">{t('nav.quote')}</Link>
            <button data-testid="mobile-menu-toggle" onClick={() => setMenu(m => !m)} aria-label="Menu" className="grid h-10 w-10 place-items-center rounded-full hover:bg-soft lg:hidden">{menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </div>
        </div>
        <AnimatePresence>
          {menu && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-line/10 bg-bg lg:hidden" data-testid="mobile-menu">
              <div className="container space-y-1 py-5">
                <SearchBox onDone={() => setMenu(false)} />
                {[...nav, ['/quote', 'nav.quote'], ['/wishlist', 'nav.wishlist'], ['/compare', 'nav.compare']].map(([h, k]) => (
                  <Link key={h} href={h} className="block rounded-xl px-3 py-3 font-serif text-xl transition-colors hover:bg-soft">{t(k)}</Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
