'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, PackageSearch, ShoppingBag, User, X } from 'lucide-react';
import { selectCartCount, useCartStore } from '@/store/cartStore';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import { SITE_CONFIG } from '@/lib/constants';
import { cn } from '@/lib/utils';
import LocaleSwitcher from './LocaleSwitcher';
import ThemeToggle from './ThemeToggle';
import KapsyLogo from './KapsyLogo';

interface HeaderProps {
  locale: Locale;
  dict: Dictionary['nav'];
}

export default function Header({ locale, dict }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const openCart = useCartStore((state) => state.openCart);
  const cartCount = hasHydrated ? selectCartCount(items) : 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    try {
      const supabase = createSupabaseBrowserClient();
      supabase.auth
        .getSession()
        .then(({ data }) => setIsLoggedIn(Boolean(data.session?.user)))
        .catch(() => {});

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        setIsLoggedIn(Boolean(session?.user));
      });

      return () => subscription.unsubscribe();
    } catch {
      return undefined;
    }
  }, []);

  const navLinks = [
    { href: `/${locale}/products`, label: dict.shop },
    { href: `/${locale}/track`, label: dict.track },
    { href: `/${locale}/about`, label: dict.about },
    { href: `/${locale}/contactus`, label: dict.contact },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur-md transition-shadow duration-200 dark:bg-slate-950/95',
        scrolled || mobileMenuOpen
          ? 'border-slate-200 shadow-sm dark:border-slate-800'
          : 'border-slate-200/70 dark:border-slate-800/70'
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-10">
        {/* Brand Logo */}
        <Link
          href={`/${locale}`}
          aria-label={SITE_CONFIG.brandName}
          className="rounded-lg py-1 focus-ring"
        >
          <KapsyLogo variant="light" size="sm" />
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden items-center md:flex">
          <ul className="flex items-center gap-7 lg:gap-9">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      'relative rounded py-1 text-base font-semibold transition-colors focus-ring',
                      isActive
                        ? 'text-brand-900 dark:text-sky-300'
                        : 'text-slate-600 hover:text-brand-900 dark:text-slate-300 dark:hover:text-white'
                    )}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-brand-900 dark:bg-sky-400" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          <LocaleSwitcher
            currentLocale={locale}
            ariaLabel={dict.switchLanguage}
            variant="light"
          />

          <ThemeToggle label={dict.toggleDarkMode} />

          <Link
            href={`/${locale}/account`}
            aria-label={dict.account}
            title={dict.account}
            className="relative inline-flex items-center justify-center rounded-full p-2 text-brand-900 transition-colors hover:bg-brand-50 dark:text-slate-200 dark:hover:bg-slate-800 focus-ring"
          >
            <User className="h-5 w-5" />
            {isLoggedIn && (
              <span
                className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-950"
                aria-hidden="true"
              />
            )}
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label={dict.cartLabel}
            className="relative inline-flex items-center justify-center rounded-full p-2 text-brand-900 transition-colors hover:bg-brand-50 dark:text-slate-200 dark:hover:bg-slate-800 focus-ring"
          >
            <ShoppingBag className="h-5 w-5 sm:h-6 sm:w-6" />
            {cartCount > 0 && (
              <span className="absolute -end-0.5 -top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white shadow-sm">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? dict.closeMenu : dict.openMenu}
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center rounded-full p-2 text-brand-900 transition-colors hover:bg-brand-50 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden focus-ring"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation + Tap-Outside Backdrop */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 top-16 z-30 bg-slate-950/40 backdrop-blur-sm md:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-40 border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg dark:border-slate-800 dark:bg-slate-950 md:hidden">
            <nav aria-label="Mobile navigation">
              <ul className="flex flex-col gap-1">
                <li>
                  <Link
                    href={`/${locale}`}
                    className={cn(
                      'block rounded-xl px-4 py-3 text-base font-semibold transition-colors',
                      pathname === `/${locale}`
                        ? 'bg-brand-50 text-brand-900 dark:bg-slate-800 dark:text-sky-300'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-brand-900 dark:text-slate-200 dark:hover:bg-slate-900'
                    )}
                  >
                    {dict.home}
                  </Link>
                </li>
                {navLinks.map((link) => {
                  const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={cn(
                          'flex items-center gap-2 rounded-xl px-4 py-3 text-base font-semibold transition-colors',
                          isActive
                            ? 'bg-brand-50 text-brand-900 dark:bg-slate-800 dark:text-sky-300'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-brand-900 dark:text-slate-200 dark:hover:bg-slate-900'
                        )}
                      >
                        {link.href.endsWith('/track') && <PackageSearch className="h-4 w-4" />}
                        <span>{link.label}</span>
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link
                    href={`/${locale}/account`}
                    className={cn(
                      'flex items-center gap-2 rounded-xl px-4 py-3 text-base font-semibold transition-colors',
                      pathname.startsWith(`/${locale}/account`)
                        ? 'bg-brand-50 text-brand-900 dark:bg-slate-800 dark:text-sky-300'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-brand-900 dark:text-slate-200 dark:hover:bg-slate-900'
                    )}
                  >
                    <User className="h-4 w-4" />
                    <span>{dict.account}</span>
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
