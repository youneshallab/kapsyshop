'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { playCashRegisterSound, unlockOrderSound } from '@/lib/sound';
import { cn, formatPrice } from '@/lib/utils';
import KapsyLogo from '@/components/KapsyLogo';
import ThemeToggle from '@/components/ThemeToggle';

interface AdminShellProps {
  adminEmail: string;
  children: React.ReactNode;
}

interface RealtimeOrderAlert {
  order_number: string;
  full_name: string;
  city: string;
  total: number;
}

const SIDEBAR_ITEMS = [
  { href: '/admin', label: 'Dashboard', shortLabel: 'Accueil', icon: LayoutDashboard, exact: true },
  { href: '/admin/orders', label: 'Commandes', shortLabel: 'Commandes', icon: ShoppingBag },
  { href: '/admin/products', label: 'Produits', shortLabel: 'Produits', icon: Package },
  { href: '/admin/filters', label: 'Filtres', shortLabel: 'Filtres', icon: SlidersHorizontal },
  { href: '/admin/newsletter', label: 'Newsletter', shortLabel: 'Inscrits', icon: Mail },
  { href: '/admin/settings', label: 'Notifications', shortLabel: 'Réglages', icon: Settings },
] as const;

const MOBILE_TABS = SIDEBAR_ITEMS.filter((item) => item.href !== '/admin/newsletter');

export default function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [liveAlert, setLiveAlert] = useState<RealtimeOrderAlert | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  // Unlock audio on first interaction so order chimes play reliably
  useEffect(() => {
    const handleUnlock = () => unlockOrderSound();
    window.addEventListener('pointerdown', handleUnlock, { once: true, passive: true });
    window.addEventListener('keydown', handleUnlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
    };
  }, []);

  // Register PWA Service Worker for push notifications & installability
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin' }).catch(() => {});

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'PLAY_ORDER_SOUND') {
        void playCashRegisterSound();
      }
    };

    navigator.serviceWorker.addEventListener('message', handleSwMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleSwMessage);
    };
  }, []);

  // Live Supabase Realtime listener for instant new-order alerts while /admin is open
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel('admin-orders-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          const row = payload.new as Partial<RealtimeOrderAlert>;
          if (row.order_number) {
            void playCashRegisterSound();
            setLiveAlert({
              order_number: row.order_number,
              full_name: row.full_name || 'Client',
              city: row.city || '',
              total: Number(row.total) || 0,
            });
            router.refresh();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [router]);

  const handleSignOut = async () => {
    setSigningOut(true);
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:bg-brand-900 lg:text-white dark:lg:border-r dark:lg:border-slate-800 dark:lg:bg-slate-900">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <Link href="/admin" prefetch className="flex items-center gap-2.5">
            <KapsyLogo variant="dark" size="sm" />
          </Link>
          <div className="flex items-center gap-1.5">
            <ThemeToggle variant="sidebar" label="Mode sombre" />
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-200">
              Admin
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Navigation admin">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              'exact' in item && item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all',
                  active
                    ? 'bg-white text-brand-900 shadow-sm dark:bg-brand-600 dark:text-white'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <Link
            href="/fr"
            target="_blank"
            className="mb-3 flex items-center justify-between rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white/90 transition-colors hover:bg-white/15"
          >
            <span>Voir la boutique</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>

          <p className="truncate px-1 text-xs text-white/60" title={adminEmail}>
            {adminEmail}
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-200 transition-colors hover:bg-red-500/20 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top App Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
        <Link href="/admin" prefetch className="flex items-center gap-2">
          <KapsyLogo variant="light" size="sm" className="[&_svg]:h-6" />
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-900 dark:bg-brand-950 dark:text-sky-300">
            Admin
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <ThemeToggle label="Mode sombre" />
          <Link
            href="/admin/newsletter"
            prefetch
            aria-label="Newsletter"
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Mail className="h-4 w-4" />
          </Link>
          <Link
            href="/fr"
            target="_blank"
            aria-label="Voir la boutique"
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Déconnexion"
            className="rounded-full p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 pb-24 lg:pb-10">
        {/* Live New-Order Banner */}
        {liveAlert && (
          <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-950 shadow-sm dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-100">
              <Link
                href="/admin/orders"
                onClick={() => setLiveAlert(null)}
                className="flex min-w-0 flex-1 items-center gap-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <Bell className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold">
                    Nouvelle commande #{liveAlert.order_number} · {formatPrice(liveAlert.total)}
                  </p>
                  <p className="truncate text-xs text-emerald-800 dark:text-emerald-300">
                    {liveAlert.full_name}
                    {liveAlert.city ? ` · ${liveAlert.city}` : ''} — Cliquer pour voir
                  </p>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setLiveAlert(null)}
                aria-label="Fermer l'alerte"
                className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>

      {/* Mobile Native-Style Bottom Tab Bar */}
      <nav
        aria-label="Navigation mobile admin"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {MOBILE_TABS.map((item) => {
            const Icon = item.icon;
            const active =
              'exact' in item && item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold transition-colors',
                    active
                      ? 'text-brand-900 dark:text-sky-400'
                      : 'text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200'
                  )}
                >
                  <Icon className={cn('h-5 w-5', active && 'stroke-[2.5]')} />
                  <span className="truncate">{item.shortLabel}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
