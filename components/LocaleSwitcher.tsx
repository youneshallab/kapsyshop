'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  LOCALE_COOKIE,
  localeNames,
  locales,
  type Locale,
} from '@/lib/i18n/config';
import { cn } from '@/lib/utils';

interface LocaleSwitcherProps {
  currentLocale: Locale;
  ariaLabel: string;
  variant?: 'light' | 'dark';
}

function FlagIcon({ locale }: { locale: Locale }) {
  if (locale === 'fr') {
    return (
      <svg
        viewBox="0 0 30 20"
        className="h-4 w-6 rounded-[3px] ring-1 ring-black/10"
        aria-hidden="true"
      >
        <rect width="10" height="20" fill="#0055A4" />
        <rect x="10" width="10" height="20" fill="#FFFFFF" />
        <rect x="20" width="10" height="20" fill="#EF4135" />
      </svg>
    );
  }

  if (locale === 'en') {
    return (
      <svg
        viewBox="0 0 60 40"
        className="h-4 w-6 rounded-[3px] ring-1 ring-black/10"
        aria-hidden="true"
      >
        <clipPath id="uk-clip">
          <rect width="60" height="40" />
        </clipPath>
        <g clipPath="url(#uk-clip)">
          <rect width="60" height="40" fill="#012169" />
          <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="8" />
          <path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="4" />
          <path d="M30,0 V40 M0,20 H60" stroke="#FFFFFF" strokeWidth="12" />
          <path d="M30,0 V40 M0,20 H60" stroke="#C8102E" strokeWidth="7" />
        </g>
      </svg>
    );
  }

  // Moroccan flag for Arabic
  return (
    <svg
      viewBox="0 0 30 20"
      className="h-4 w-6 rounded-[3px] ring-1 ring-black/10"
      aria-hidden="true"
    >
      <rect width="30" height="20" fill="#C1272D" />
      <path
        d="M15 4.8 L18.29 14.92 L9.68 8.67 L20.32 8.67 L11.71 14.92 Z"
        fill="none"
        stroke="#006233"
        strokeWidth="1.2"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export default function LocaleSwitcher({
  currentLocale,
  ariaLabel,
  variant = 'light',
}: LocaleSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSwitch = (nextLocale: Locale) => {
    if (nextLocale === currentLocale) return;

    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;

    const segments = pathname.split('/');
    if (locales.includes(segments[1] as Locale)) {
      segments[1] = nextLocale;
    } else {
      segments.splice(1, 0, nextLocale);
    }

    router.push(segments.join('/') || `/${nextLocale}`);
  };

  return (
    <div
      dir="ltr"
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full p-1',
        variant === 'dark'
          ? 'bg-white/15 ring-1 ring-white/25'
          : 'bg-slate-100 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'
      )}
    >
      {locales.map((loc) => {
        const active = loc === currentLocale;
        return (
          <button
            key={loc}
            type="button"
            onClick={() => handleSwitch(loc)}
            aria-pressed={active}
            aria-label={localeNames[loc]}
            title={localeNames[loc]}
            className={cn(
              'inline-flex items-center justify-center rounded-full p-1.5 transition-all focus-ring',
              active
                ? variant === 'dark'
                  ? 'bg-white shadow-sm'
                  : 'bg-white shadow-sm ring-1 ring-brand-900/25 dark:bg-slate-700 dark:ring-sky-400/40'
                : 'opacity-65 hover:opacity-100'
            )}
          >
            <FlagIcon locale={loc} />
          </button>
        );
      })}
    </div>
  );
}
