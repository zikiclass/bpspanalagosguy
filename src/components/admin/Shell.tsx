'use client';
import Link from 'next/link';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Activity, Bell, Boxes, ExternalLink, FileText, Inbox, Languages, LayoutDashboard, LogOut, Menu, Moon, Newspaper, Settings, Sun, Tags, Users, X } from 'lucide-react';
import { adminApi, getToken, setToken } from '@/lib/api';
import { useSite } from '@/components/SiteProvider';
import { fmtDate } from '@/components/admin/kit';

export interface Me { id: number; name: string; email: string; role: string }
const Ctx = createContext<{ me: Me; can: (p: string) => boolean } | null>(null);
export const useAdmin = () => useContext(Ctx)!;

const NAV = [
  { href: '/admin', label: 'Dashboard', I: LayoutDashboard, perm: '' },
  { href: '/admin/products', label: 'Products', I: Boxes, perm: 'products' },
  { href: '/admin/categories', label: 'Categories', I: Tags, perm: 'products' },
  { href: '/admin/inquiries', label: 'Inquiries', I: Inbox, perm: 'inquiries' },
  { href: '/admin/newsletter', label: 'Newsletter', I: Newspaper, perm: 'inquiries' },
  { href: '/admin/pages', label: 'Pages', I: FileText, perm: 'content' },
  { href: '/admin/content', label: 'Homepage & Text', I: Languages, perm: 'content' },
  { href: '/admin/settings', label: 'Settings', I: Settings, perm: 'settings' },
  { href: '/admin/users', label: 'Administrators', I: Users, perm: 'super' },
  { href: '/admin/activity', label: 'Activity Log', I: Activity, perm: 'activity' },
];
export const ROLE_LABEL: Record<string, string> = { super_admin: 'Super Administrator', admin: 'Administrator', product_manager: 'Product Manager', inquiry_manager: 'Inquiry Manager' };

function Notifications() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<{ items: any[]; unread: number }>({ items: [], unread: 0 });
  const load = () => adminApi('/admin/notifications').then(setData).catch(() => {});
  useEffect(() => { load(); const h = setInterval(load, 60000); return () => clearInterval(h); }, []);
  const toggle = async () => { setOpen(!open); if (!open && data.unread) { await adminApi('/admin/notifications/read', { method: 'POST' }); setData(d => ({ ...d, unread: 0 })); } };
  return (
    <div className="relative">
      <button onClick={toggle} data-testid="admin-notifications-btn" aria-label="Notifications" className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-soft">
        <Bell className="h-4 w-4" />{data.unread > 0 && <span data-testid="admin-notifications-count" className="absolute end-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-charcoal">{data.unread}</span>}
      </button>
      {open && (
        <div className="absolute end-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-line/10 bg-surface shadow-lift" data-testid="admin-notifications-panel">
          <p className="border-b border-line/10 px-4 py-3 text-sm font-semibold">Notifications</p>
          <ul className="max-h-96 overflow-y-auto">
            {data.items.length === 0 && <li className="p-4 text-sm text-muted">No notifications yet.</li>}
            {data.items.map(n => (
              <li key={n.id}><Link href={n.link || '/admin'} onClick={() => setOpen(false)} className="block border-b border-line/5 px-4 py-3 hover:bg-soft">
                <p className="text-sm font-semibold">{n.title}</p><p className="text-xs text-muted">{n.body}</p><p className="mt-1 text-[10px] text-muted">{fmtDate(n.created_at)}</p>
              </Link></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggleTheme } = useSite();
  const [me, setMe] = useState<Me | null>(null);
  const [perms, setPerms] = useState<string[]>([]);
  const [side, setSide] = useState(false);

  useEffect(() => { document.documentElement.dir = 'ltr'; }, []);
  useEffect(() => {
    if (!getToken()) { router.replace('/admin/login'); return; }
    adminApi('/auth/me').then(r => { setMe(r.user); setPerms(r.permissions); }).catch(() => router.replace('/admin/login'));
  }, [router]);
  useEffect(() => setSide(false), [pathname]);

  if (!me) return <div className="grid min-h-screen place-items-center text-muted" data-testid="admin-loading">Loading…</div>;
  const can = (p: string) => !p || perms.includes('*') || (p !== 'super' && perms.includes(p));
  const logout = async () => { await adminApi('/auth/logout', { method: 'POST' }).catch(() => {}); setToken(null); router.replace('/admin/login'); };
  const routeNav = [...NAV].reverse().find(n => n.href !== '/admin' && pathname.startsWith(n.href));
  const routeAllowed = !routeNav || can(routeNav.perm);
  const active = (h: string) => (h === '/admin' ? pathname === '/admin' : pathname.startsWith(h));

  return (
    <Ctx.Provider value={{ me, can }}>
      <div className="flex min-h-screen bg-bg" data-testid="admin-shell">
        <aside className={`fixed inset-y-0 start-0 z-50 w-64 transform bg-[#0E1714] text-ivory transition-transform lg:translate-x-0 ${side ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex h-20 items-center justify-between px-6">
            <Link href="/admin" className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-gold font-serif text-charcoal">bp</span><span className="font-serif text-lg">Admin</span></Link>
            <button className="lg:hidden" onClick={() => setSide(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
          </div>
          <nav className="space-y-1 px-3" aria-label="Admin">
            {NAV.filter(n => can(n.perm)).map(({ href, label, I }) => (
              <Link key={href} href={href} data-testid={`admin-nav-${label.toLowerCase().replace(/[^a-z]+/g, '-')}`} className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-colors ${active(href) ? 'bg-ivory/10 text-gold' : 'text-ivory/70 hover:bg-ivory/5 hover:text-ivory'}`}>
                <I className="h-4 w-4" />{label}
              </Link>
            ))}
          </nav>
          <div className="absolute inset-x-0 bottom-0 border-t border-ivory/10 p-4 text-xs">
            <p className="font-semibold">{me.name}</p><p className="text-ivory/50">{ROLE_LABEL[me.role]}</p>
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col lg:ms-64">
          <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-line/10 bg-bg/85 px-4 backdrop-blur-xl md:px-8">
            <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-soft lg:hidden" onClick={() => setSide(true)} aria-label="Menu" data-testid="admin-menu-toggle"><Menu className="h-5 w-5" /></button>
            <Link href="/" target="_blank" className="btn hidden px-3 py-2 text-xs text-muted hover:text-accent sm:inline-flex"><ExternalLink className="h-3.5 w-3.5" />View website</Link>
            <div className="ms-auto flex items-center gap-1">
              <Notifications />
              <button onClick={toggleTheme} aria-label="Toggle theme" data-testid="admin-theme-toggle" className="grid h-10 w-10 place-items-center rounded-full hover:bg-soft">{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
              <Link href="/admin/account" className="btn px-3 py-2 text-xs hover:bg-soft" data-testid="admin-account-link">{me.email}</Link>
              <button onClick={logout} data-testid="admin-logout-btn" className="btn px-3 py-2 text-xs text-red-600 hover:bg-soft"><LogOut className="h-4 w-4" />Sign out</button>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-8">{routeAllowed ? children : <div className="card p-10 text-center" data-testid="admin-no-permission"><p className="font-serif text-3xl">No permission</p><p className="mt-2 text-muted">Your role ({ROLE_LABEL[me.role]}) cannot access this section.</p><Link href="/admin" className="btn-primary mt-6">Back to dashboard</Link></div>}</main>
        </div>
        {side && <div className="fixed inset-0 z-40 bg-charcoal/40 lg:hidden" onClick={() => setSide(false)} />}
      </div>
    </Ctx.Provider>
  );
}
