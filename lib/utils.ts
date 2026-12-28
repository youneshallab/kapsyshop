import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ProductColor } from '@/types';
import type { Locale } from '@/lib/i18n/config';
import { SITE_CONFIG } from '@/lib/constants';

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

export function calculateShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal > SITE_CONFIG.freeShippingThreshold ? 0 : SITE_CONFIG.shippingFee;
}

export function calculateOrderTotal(subtotal: number) {
  const shipping = calculateShipping(subtotal);
  const isFreeShipping = subtotal > SITE_CONFIG.freeShippingThreshold;
  const remainingForFreeShipping = isFreeShipping
    ? 0
    : Math.max(0, SITE_CONFIG.freeShippingThreshold + 1 - subtotal);
  const progressPercent = isFreeShipping
    ? 100
    : Math.min(100, Math.round((subtotal / (SITE_CONFIG.freeShippingThreshold + 1)) * 100));

  return {
    subtotal,
    shipping,
    total: subtotal + shipping,
    isFreeShipping,
    remainingForFreeShipping,
    progressPercent,
  };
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
