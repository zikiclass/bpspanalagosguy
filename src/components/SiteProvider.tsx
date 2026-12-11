'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '@/lib/api';
import { DICTS, EN, RTL, LANGUAGES, type DictKey, type Lang } from '@/lib/i18n';
import type { ListItem, Product, SiteData } from '@/lib/types';

type Theme = 'light' | 'dark';
interface Toast { id: number; msg: string; tone: 'ok' | 'err' }
interface Ctx {
  site: SiteData | null; lang: Lang; setLang: (l: Lang) => void; t: (k: DictKey | string) => string; dir: 'ltr' | 'rtl';
  theme: Theme; toggleTheme: () => void; reloadSite: () => void;
  inquiry: ListItem[]; addInquiry: (p: Product | ListItem) => void; removeInquiry: (id: number) => void; setQty: (id: number, q: string) => void; clearInquiry: () => void;
  wishlist: ListItem[]; toggleWish: (p: Product | ListItem) => void; compare: number[]; toggleCompare: (id: number) => void;
  recent: ListItem[]; pushRecent: (p: Product) => void; toast: (msg: string, tone?: 'ok' | 'err') => void;
}
const SiteCtx = createContext<Ctx | null>(null);
export const useSite = () => useContext(SiteCtx)!;

const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const toItem = (p: Product | ListItem): ListItem => ({ id: p.id, slug: p.slug, name: p.name, image: p.image, unit: p.unit, quantity: (p as ListItem).quantity || '' });
const hexToRgb = (h?: string) => (h && /^#[0-9a-f]{6}$/i.test(h) ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(' ') : null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  const [theme, setTheme] = useState<Theme>('light');
  const [site, setSite] = useState<SiteData | null>(null);
  const [inquiry, setInquiry] = useState<ListItem[]>([]);
  const [wishlist, setWishlist] = useState<ListItem[]>([]);
  const [compare, setCompare] = useState<number[]>([]);
  const [recent, setRecent] = useState<ListItem[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('bp_lang') as Lang | null;
    if (stored && DICTS[stored]) setLangState(stored);
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    setInquiry(load('bp_inquiry', [])); setWishlist(load('bp_wishlist', [])); setCompare(load('bp_compare', [])); setRecent(load('bp_recent', []));
    setReady(true);
  }, []);

  const fetchSite = useCallback(() => { api<SiteData>(`/site?lang=${lang}`).then(setSite).catch(() => setSite(s => s)); }, [lang]);
  useEffect(() => { if (ready) fetchSite(); }, [ready, fetchSite]);

  useEffect(() => {
    if (!site) return;
    if (!localStorage.getItem('bp_lang') && site.settings.default_language && DICTS[site.settings.default_language as Lang] && site.settings.default_language !== lang) setLangState(site.settings.default_language);
    if (!localStorage.getItem('bp_theme') && ['light', 'dark'].includes(site.settings.default_theme)) {
      setTheme(site.settings.default_theme); document.documentElement.classList.toggle('dark', site.settings.default_theme === 'dark');
    }
    const root = document.documentElement.style;
    const p = hexToRgb(site.settings.color_primary), a = hexToRgb(site.settings.color_accent);
    if (p) { root.setProperty('--brand-primary', p); }
    if (a) { root.setProperty('--brand-accent', a); }
    if (site.settings.favicon_url) {
      let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
      link.href = site.settings.favicon_url;
    }
  }, [site]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const dir = RTL.includes(lang) ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    if (!location.pathname.startsWith('/admin')) document.documentElement.dir = dir;
  }, [lang]);

  const persist = <T,>(k: string, v: T) => localStorage.setItem(k, JSON.stringify(v));
  const toast = useCallback((msg: string, tone: 'ok' | 'err' = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, tone }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  const t = useCallback((k: string) => site?.ui?.[k] || (DICTS[lang] as Record<string, string>)[k] || (EN as Record<string, string>)[k] || k, [site, lang]);

  const value: Ctx = useMemo(() => ({
    site, lang, t, dir: RTL.includes(lang) ? 'rtl' : 'ltr', theme, reloadSite: fetchSite,
    setLang: (l) => { if (!LANGUAGES.find(x => x.code === l)) return; localStorage.setItem('bp_lang', l); setLangState(l); },
    toggleTheme: () => { const n = theme === 'dark' ? 'light' : 'dark'; setTheme(n); localStorage.setItem('bp_theme', n); document.documentElement.classList.toggle('dark', n === 'dark'); },
    inquiry,
    addInquiry: (p) => setInquiry(list => { if (list.find(i => i.id === p.id)) return list; const n = [...list, toItem(p)]; persist('bp_inquiry', n); return n; }),
    removeInquiry: (id) => setInquiry(list => { const n = list.filter(i => i.id !== id); persist('bp_inquiry', n); return n; }),
    setQty: (id, q) => setInquiry(list => { const n = list.map(i => (i.id === id ? { ...i, quantity: q } : i)); persist('bp_inquiry', n); return n; }),
    clearInquiry: () => { setInquiry([]); persist('bp_inquiry', []); },
    wishlist,
    toggleWish: (p) => setWishlist(list => { const n = list.find(i => i.id === p.id) ? list.filter(i => i.id !== p.id) : [...list, toItem(p)]; persist('bp_wishlist', n); return n; }),
    compare,
    toggleCompare: (id) => setCompare(list => { const n = list.includes(id) ? list.filter(i => i !== id) : [...list, id].slice(-4); persist('bp_compare', n); return n; }),
    recent,
    pushRecent: (p) => setRecent(list => { const n = [toItem(p), ...list.filter(i => i.id !== p.id)].slice(0, 8); persist('bp_recent', n); return n; }),
    toast,
  }), [site, lang, t, theme, fetchSite, inquiry, wishlist, compare, recent, toast]);

  return (
    <SiteCtx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-6 left-1/2 z-[100] flex -translate-x-1/2 flex-col items-center gap-2" aria-live="polite">
        <AnimatePresence>
          {toasts.map(x => (
            <motion.div key={x.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} data-testid="toast"
              className={`pointer-events-auto rounded-full px-5 py-3 text-sm font-medium shadow-lift ${x.tone === 'ok' ? 'bg-forest text-ivory' : 'bg-red-700 text-white'}`}>
              {x.msg}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </SiteCtx.Provider>
  );
}
