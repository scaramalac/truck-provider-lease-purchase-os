'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useId, useMemo, useState } from 'react';
import {
  Bell, BriefcaseBusiness, Calculator, ChevronDown, ChevronLeft, ChevronRight, ClipboardCheck, Command, FileText,
  Gauge, HandCoins, Home, Landmark, LayoutDashboard, Menu, PackageSearch, PieChart, Scale, Search, Settings,
  ShieldCheck, Star, Truck, UserRound, UsersRound, WalletCards, X
} from 'lucide-react';
import { clsx } from 'clsx';
import { ThemeSwitcher } from '@/components/shell/theme-switcher';
import { ShellPermissionRefusalBanner } from '@/components/shell/permission-refusal-banner-client';

export type ShellNavItem = { label: string; href: string; description?: string };
export type ShellNavSection = { title: string; items: ShellNavItem[] };

type Props = {
  organizationName: string;
  userName: string;
  roles: string[];
  environment: string;
  unreadCount: number;
  navSections: ShellNavSection[];
  homeHref: string;
  logoutControl: React.ReactNode;
  children: React.ReactNode;
};

const iconElementFor = (label: string, className = 'h-4 w-4') => {
  const key = label.toLowerCase();
  if (key.includes('dashboard')) return <LayoutDashboard className={className} aria-hidden="true" />;
  if (key.includes('profit') || key.includes('scenario')) return <PieChart className={className} aria-hidden="true" />;
  if (key.includes('kpi')) return <Gauge className={className} aria-hidden="true" />;
  if (key.includes('report')) return <FileText className={className} aria-hidden="true" />;
  if (key.includes('contractor')) return <UsersRound className={className} aria-hidden="true" />;
  if (key.includes('equipment financing')) return <Landmark className={className} aria-hidden="true" />;
  if (key.includes('equipment')) return <Truck className={className} aria-hidden="true" />;
  if (key.includes('ownership')) return <ClipboardCheck className={className} aria-hidden="true" />;
  if (key.includes('lease') || key.includes('legal') || key.includes('document')) return <Scale className={className} aria-hidden="true" />;
  if (key.includes('settlement')) return <WalletCards className={className} aria-hidden="true" />;
  if (key.includes('escrow') || key.includes('reserve')) return <HandCoins className={className} aria-hidden="true" />;
  if (key.includes('ancillary') || key.includes('service')) return <BriefcaseBusiness className={className} aria-hidden="true" />;
  if (key.includes('compliance') || key.includes('security') || key.includes('launch')) return <ShieldCheck className={className} aria-hidden="true" />;
  if (key.includes('admin') || key.includes('integration') || key.includes('configuration') || key.includes('user')) return <Settings className={className} aria-hidden="true" />;
  if (key.includes('uat') || key.includes('acceptance')) return <ClipboardCheck className={className} aria-hidden="true" />;
  if (key.includes('dispute')) return <Scale className={className} aria-hidden="true" />;
  if (key.includes('decision')) return <Command className={className} aria-hidden="true" />;
  return <Home className={className} aria-hidden="true" />;
};

function flatten(navSections: ShellNavSection[]) {
  return navSections.flatMap((section) => section.items.map((item) => ({ ...item, section: section.title })));
}

function pageTitle(pathname: string, items: ReturnType<typeof flatten>) {
  const exact = items.find((item) => item.href === pathname);
  if (exact) return exact.label;
  const parent = items.filter((item) => item.href !== '/' && pathname.startsWith(item.href + '/')).sort((a, b) => b.href.length - a.href.length)[0];
  return parent?.label ?? 'Workspace';
}

export function AppShell({ organizationName, userName, roles, environment, unreadCount, navSections, homeHref, logoutControl, children }: Props) {
  const pathname = usePathname();
  const notificationLabelId = useId();
  const notificationCountId = useId();
  const allItems = useMemo(() => flatten(navSections), [navSections]);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [queryText, setQueryText] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const storedCollapsed = localStorage.getItem('tp-sidebar-collapsed') === 'true';
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate persisted shell preferences once after mount
    setCollapsed(storedCollapsed);
    try {
      setRecent(JSON.parse(localStorage.getItem('tp-recent-pages') ?? '[]'));
      setFavorites(JSON.parse(localStorage.getItem('tp-favorite-pages') ?? '[]'));
    } catch { /* ignore malformed local preferences */ }
  }, []);

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if (event.key === 'Escape') {
        setPaletteOpen(false);
        setMobileOpen(false);
        setProfileOpen(false);
        setNotificationsOpen(false);
      }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  useEffect(() => {
    if (!pathname || pathname === '/login') return;
    try {
      const current = JSON.parse(localStorage.getItem('tp-recent-pages') ?? '[]') as string[];
      const next = [pathname, ...current.filter((href) => href !== pathname)].slice(0, 5);
      localStorage.setItem('tp-recent-pages', JSON.stringify(next));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronize the shell with navigation history written to local storage
      setRecent(next);
    } catch { /* ignore unavailable local preferences */ }
  }, [pathname]);

  const filtered = useMemo(() => {
    const needle = queryText.trim().toLowerCase();
    if (!needle) return allItems;
    return allItems.filter((item) => `${item.label} ${item.section} ${item.description ?? ''}`.toLowerCase().includes(needle));
  }, [allItems, queryText]);
  const title = pageTitle(pathname, allItems);
  const crumbs = pathname.split('/').filter(Boolean);
  const itemByHref = new Map(allItems.map((item) => [item.href, item]));
  const favoriteItems = favorites.map((href) => itemByHref.get(href)).filter(Boolean) as ShellNavItem[];
  const displayedRecentHrefs = recent.filter((href) => href !== pathname).filter((href, index, array) => array.indexOf(href) === index).slice(0, 5);
  const recentItems = displayedRecentHrefs.map((href) => {
    const exact = itemByHref.get(href);
    if (exact) return exact;
    const parent = allItems.filter((item) => item.href !== '/' && href.startsWith(item.href + '/')).sort((a, b) => b.href.length - a.href.length)[0];
    return parent ? { ...parent, href } : undefined;
  }).filter(Boolean) as ShellNavItem[];

  const toggleFavorite = (href: string) => {
    setFavorites((current) => {
      const next = current.includes(href) ? current.filter((item) => item !== href) : [href, ...current].slice(0, 6);
      localStorage.setItem('tp-favorite-pages', JSON.stringify(next));
      return next;
    });
  };
  const sidebarWidth = collapsed ? 'lg:w-20' : 'lg:w-72';
  const contentPadding = collapsed ? 'lg:pl-20' : 'lg:pl-72';

  const nav = <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
    {favoriteItems.length || recentItems.length ? <div className="space-y-3">
      {favoriteItems.length ? <div><div className={clsx('px-2 text-[11px] font-bold uppercase tracking-[.12em] text-slate-500', collapsed && 'lg:hidden')}>Favorites</div><div className="mt-1 space-y-1">{favoriteItems.map((item) => <ShellLink key={`fav-${item.href}`} item={item} pathname={pathname} collapsed={collapsed} closeMobile={() => setMobileOpen(false)} contextLabel="Favorite" favorite onToggleFavorite={toggleFavorite} />)}</div></div> : null}
      {recentItems.length ? <div><div className={clsx('px-2 text-[11px] font-bold uppercase tracking-[.12em] text-slate-500', collapsed && 'lg:hidden')}>Recent</div><div className="mt-1 space-y-1">{recentItems.slice(0, 3).map((item) => <ShellLink key={`recent-${item.href}`} item={item} pathname={pathname} collapsed={collapsed} closeMobile={() => setMobileOpen(false)} contextLabel="Recent" />)}</div></div> : null}
    </div> : null}
    {navSections.map((section) => <section key={section.title}>
      <div className={clsx('px-2 text-[11px] font-bold uppercase tracking-[.12em] text-slate-500', collapsed && 'lg:hidden')}>{section.title}</div>
      <div className="mt-1.5 space-y-1">{section.items.map((item) => <ShellLink key={item.href} item={item} pathname={pathname} collapsed={collapsed} closeMobile={() => setMobileOpen(false)} favorite={favorites.includes(item.href)} onToggleFavorite={toggleFavorite} showFavoriteAction />)}</div>
    </section>)}
  </nav>;

  return <div className="min-h-screen lg:flex">
    <a href="#main-content" className="sr-only z-[100] rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white shadow-elevated focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to main content</a>
    <div className={clsx('fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm transition-opacity lg:hidden', mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0')} onClick={() => setMobileOpen(false)} aria-hidden="true" />
    <aside className={clsx('z-50 flex flex-col text-white shadow-elevated transition-all duration-200 ease-premium max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:w-80 max-lg:max-w-[85vw] lg:fixed lg:inset-y-0', sidebarWidth, mobileOpen ? 'max-lg:translate-x-0' : 'max-lg:-translate-x-full')} style={{ background: 'linear-gradient(180deg, rgb(var(--sidebar-start)), rgb(var(--sidebar-end)))' }}>
      <div className="border-b border-white/10 p-4">
        <div className="flex items-center justify-between gap-3">
          <Link href={homeHref} onClick={() => setMobileOpen(false)} className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-violet-500 to-cyan-400 shadow-glow"><Truck className="h-5 w-5" aria-hidden="true" /></div>
            <div className={clsx('min-w-0', collapsed && 'lg:hidden')}><div className="truncate text-sm font-bold tracking-tight">Truck Provider OS</div><div className="truncate text-xs text-slate-400">{organizationName}</div></div>
          </Link>
          <button type="button" className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X className="h-5 w-5" /></button>
        </div>
        <div className={clsx('mt-4 flex flex-wrap gap-2', collapsed && 'lg:hidden')}><span className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-2 py-1 text-[11px] font-semibold text-cyan-200">{environment}</span><span className="rounded-full border border-amber-300/20 bg-amber-400/10 px-2 py-1 text-[11px] font-semibold text-amber-200">synthetic data</span></div>
      </div>
      {nav}
      <div className="border-t border-white/10 p-3">
        <button type="button" onClick={() => { const next = !collapsed; setCollapsed(next); localStorage.setItem('tp-sidebar-collapsed', String(next)); }} className="hidden w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10 lg:inline-flex" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}<span className={collapsed ? 'hidden' : ''}>{collapsed ? 'Expand' : 'Collapse'}</span>
        </button>
      </div>
    </aside>
    <div className={clsx('min-w-0 flex-1 transition-[padding] duration-200 ease-premium', contentPadding)}>
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="flex min-h-16 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-5 lg:px-7">
          <button type="button" className="rounded-xl border border-border bg-card p-2 shadow-sm lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
          <div className="order-last mt-1 w-full min-w-0 sm:order-none sm:mt-0 sm:w-auto sm:flex-1">
            <div className="hidden min-w-0 items-center gap-1 text-xs text-muted sm:flex" aria-label="Breadcrumbs"><Link href={homeHref} className="hover:text-primary">Home</Link>{crumbs.map((crumb, index) => <span key={`${crumb}-${index}`} className="flex min-w-0 items-center gap-1"><ChevronRight className="h-3 w-3 shrink-0" /><span className="truncate">{decodeURIComponent(crumb).replaceAll('-', ' ')}</span></span>)}</div>
            <div className="mt-0.5 truncate text-sm font-bold tracking-tight text-foreground sm:text-base">{title}</div>
          </div>
          <button type="button" onClick={() => setPaletteOpen(true)} className="hidden min-w-52 items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm text-muted shadow-sm transition hover:border-primary/40 hover:text-primary sm:inline-flex"><Search className="h-4 w-4" /><span>Search workspace</span><kbd className="ml-auto rounded border border-border bg-panel px-1.5 text-[10px]">⌘K</kbd></button>
          <button type="button" onClick={() => setPaletteOpen(true)} className="rounded-xl border border-border bg-card p-2 shadow-sm sm:hidden" aria-label="Search workspace"><Search className="h-5 w-5" /></button>
          <ThemeSwitcher />
          <div className="relative">
            <button type="button" onClick={() => { setNotificationsOpen((open) => !open); setProfileOpen(false); }} className="relative rounded-xl border border-border bg-card p-2 shadow-sm" aria-labelledby={unreadCount ? `${notificationLabelId} ${notificationCountId}` : notificationLabelId} aria-expanded={notificationsOpen}><span id={notificationLabelId} className="sr-only">Notifications</span><Bell className="h-5 w-5" aria-hidden="true" />{unreadCount ? <span id={notificationCountId} className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">{unreadCount}<span className="sr-only"> unread</span></span> : null}</button>
            {notificationsOpen ? <div className="absolute right-0 top-12 z-40 w-80 rounded-2xl border border-border bg-card p-4 shadow-elevated"><div className="text-sm font-bold">Notification center</div><p className="mt-2 text-sm text-muted">{unreadCount ? `${unreadCount} unread synthetic notification${unreadCount === 1 ? '' : 's'}. External delivery is not configured.` : 'No unread synthetic notifications.'}</p><Link className="mt-3 inline-flex text-sm font-semibold text-primary" href="/compliance#workflows">Open workflow notifications</Link></div> : null}
          </div>
          <div className="relative">
            <button type="button" onClick={() => { setProfileOpen((open) => !open); setNotificationsOpen(false); }} className="flex items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-2 shadow-sm" aria-expanded={profileOpen} aria-label={`User profile menu for ${userName}`}><span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-500 text-white"><UserRound className="h-4 w-4" /></span><span className="hidden max-w-28 truncate text-sm font-semibold md:inline">{userName}</span><ChevronDown className="h-4 w-4 text-muted" /></button>
            {profileOpen ? <div className="absolute right-0 top-12 z-40 w-72 rounded-2xl border border-border bg-card p-4 shadow-elevated"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-500 text-sm font-bold text-white"><UserRound className="h-5 w-5" /></span><div className="min-w-0"><div className="truncate text-sm font-bold">{userName}</div><div className="truncate text-xs text-muted">{roles.join(', ') || 'management'}</div></div></div><div className="mt-4 grid gap-2 text-sm"><Link className="rounded-lg px-2 py-1.5 font-semibold text-primary hover:bg-primary/10" href="/select-organization">Organization selector</Link><Link className="rounded-lg px-2 py-1.5 font-semibold text-primary hover:bg-primary/10" href="/portal">Contractor portal</Link><Link className="rounded-lg px-2 py-1.5 font-semibold text-primary hover:bg-primary/10" href="/help">Help and documentation</Link></div><div className="mt-4 border-t border-border pt-3">{logoutControl}</div></div> : null}
          </div>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1680px] p-4 sm:p-5 lg:p-8"><Suspense fallback={null}><ShellPermissionRefusalBanner /></Suspense>{children}</main>
    </div>
    {paletteOpen ? <div className="fixed inset-0 z-[70] bg-slate-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Command palette" onClick={() => setPaletteOpen(false)}>
      <div className="mx-auto mt-20 max-w-2xl overflow-hidden rounded-2xl border border-border bg-card shadow-elevated" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => {
          if (event.key !== 'Tab') return;
          const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((element) => !element.hasAttribute('hidden'));
          if (!focusable.length) return;
          const first = focusable[0]!;
          const last = focusable[focusable.length - 1]!;
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }}>
        <div className="flex items-center gap-3 border-b border-border px-4 py-3"><Command className="h-5 w-5 text-primary" /><input autoFocus value={queryText} onChange={(event) => setQueryText(event.target.value)} placeholder="Search pages, workflows, and quick actions…" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted" aria-label="Search workspace" /><button type="button" onClick={() => setPaletteOpen(false)} className="rounded-lg p-1 text-muted hover:bg-panel"><X className="h-4 w-4" /></button></div>
        <div className="max-h-[55vh] overflow-y-auto p-2">
          {filtered.length ? filtered.map((item) => { const icon = iconElementFor(item.label); return <Link key={`${item.section}-${item.href}`} href={item.href} onClick={() => setPaletteOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-primary/10"><span className="rounded-lg bg-primary/10 p-2 text-primary">{icon}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{item.label}</span><span className="block truncate text-xs text-muted">{item.section}{item.description ? ` — ${item.description}` : ''}</span></span></Link>; }) : <div className="p-6 text-center text-sm text-muted">No navigation results. Operational data search is intentionally not exposed in this control.</div>}
        </div>
        <div className="border-t border-border px-4 py-2 text-xs text-muted">Ctrl/⌘+K toggles search. Escape closes. Search is limited to navigation metadata and never exposes contractor financial data.</div>
      </div>
    </div> : null}
  </div>;
}

function ShellLink({ item, pathname, collapsed, closeMobile, contextLabel, favorite, onToggleFavorite, showFavoriteAction }: { item: ShellNavItem; pathname: string; collapsed: boolean; closeMobile: () => void; contextLabel?: string; favorite?: boolean; onToggleFavorite?: (href: string) => void; showFavoriteAction?: boolean }) {
  const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href + '/'));
  const icon = iconElementFor(item.label, 'h-4 w-4 shrink-0');
  return <div className="group relative flex items-center">
    <Link href={item.href} onClick={closeMobile} aria-label={contextLabel ? `${contextLabel}: ${item.label}` : undefined} title={collapsed ? item.label : undefined} className={clsx('flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-150', active ? 'bg-gradient-to-r from-blue-500/95 to-violet-500/90 text-white shadow-glow' : 'text-slate-300 hover:bg-white/10 hover:text-white')}>
      {icon}<span className={clsx('truncate', collapsed && 'lg:hidden')}>{item.label}</span>{favorite ? <Star className={clsx('ml-auto h-3.5 w-3.5 fill-current', collapsed && 'lg:hidden')} aria-label="Favorite" /> : null}
    </Link>
    {showFavoriteAction && onToggleFavorite ? <button type="button" onClick={() => onToggleFavorite(item.href)} className={clsx('absolute right-2 rounded-md p-1 text-slate-400 opacity-0 transition hover:text-amber-300 group-hover:opacity-100', collapsed && 'hidden')} aria-label={`${favorite ? 'Remove' : 'Add'} ${item.label} favorite`}><Star className={clsx('h-3.5 w-3.5', favorite && 'fill-amber-300 text-amber-300 opacity-100')} /></button> : null}
  </div>;
}
