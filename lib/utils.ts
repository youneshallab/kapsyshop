import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ProductColor } from '@/types';
import type { Locale } from '@/lib/i18n/config';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseProductColor(raw?: string): ProductColor {
  if (!raw || typeof raw !== 'string') {
    return { name: '', hex: '#1e3a8a' };
  }

  const [rawName, rawHex] = raw.split('#');
  const name = (rawName ?? '').trim();
  const cleanHex = (rawHex ?? '').trim().replace(/^#/, '');
  const isValidHex = /^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(cleanHex);

  return {
    name,
    hex: isValidHex ? `#${cleanHex}` : '#1e3a8a',
  };
}

export function formatPrice(amount: number, locale: Locale = 'fr'): string {
  const intlLocale = locale === 'en' ? 'en-MA' : 'fr-MA';
  const formatted = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 0,
  }).format(amount);
  return locale === 'ar' ? `${formatted} د.م.` : `${formatted} dhs`;
}

export function translateCategory(category: string, locale: Locale): string {
  const normalized = category.trim().toLowerCase();
  if (normalized === 'bracelet') {
    if (locale === 'ar') return 'سوار';
    return 'Bracelet';
  }
  if (normalized === 'wallet') {
    if (locale === 'ar') return 'محفظة';
    if (locale === 'fr') return 'Portefeuille';
    return 'Wallet';
  }
  return category;
}
