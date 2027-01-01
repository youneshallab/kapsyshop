import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Category, Product, ProductColor, ProductColorVariant } from '@/types';
import type { Locale } from '@/lib/i18n/config';
import { SITE_CONFIG } from '@/lib/constants';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function pickLocalized(
  fr: string | null | undefined,
  en: string | null | undefined,
  ar: string | null | undefined,
  locale: Locale
): string {
  const cleanFr = (fr ?? '').trim();
  const cleanEn = (en ?? '').trim();
  const cleanAr = (ar ?? '').trim();
  if (locale === 'ar') return cleanAr || cleanFr || cleanEn;
  if (locale === 'en') return cleanEn || cleanFr || cleanAr;
  return cleanFr || cleanEn || cleanAr;
}

export function getProductName(product: Product, locale: Locale): string {
  return pickLocalized(product.name, product.nameEn, product.nameAr, locale);
}

export function getProductDescription(product: Product, locale: Locale): string {
  return pickLocalized(product.description, product.descriptionEn, product.descriptionAr, locale);
}

export function getProductMaterials(product: Product, locale: Locale): string {
  return pickLocalized(product.materials, product.materialsEn, product.materialsAr, locale);
}

export function getProductSize(product: Product, locale: Locale): string {
  return pickLocalized(product.size, product.sizeEn, product.sizeAr, locale);
}

export function getProductColorLabel(product: Product, locale: Locale): string {
  const primary = pickLocalized(
    product.primaryColor.name,
    product.primaryColor.nameEn,
    product.primaryColor.nameAr,
    locale
  );
  const secondary = pickLocalized(
    product.secondaryColor.name,
    product.secondaryColor.nameEn,
    product.secondaryColor.nameAr,
    locale
  );
  return [primary, secondary].filter(Boolean).join(' / ');
}

export function getVariantName(variant: ProductColorVariant, locale: Locale): string {
  return pickLocalized(variant.nameFr, variant.nameEn, variant.nameAr, locale);
}

export function getCategoryName(category: Category, locale: Locale): string {
  return pickLocalized(category.nameFr, category.nameEn, category.nameAr, locale);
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

export function translateCategory(
  category: string,
  locale: Locale,
  categories?: Category[],
  categoryId?: string | null
): string {
  if (categories && categories.length > 0) {
    const byId = categoryId ? categories.find((c) => c.id === categoryId) : undefined;
    if (byId) return getCategoryName(byId, locale);

    const normalized = category.trim().toLowerCase();
    const byName = categories.find(
      (c) =>
        c.nameFr.toLowerCase() === normalized ||
        c.nameEn.toLowerCase() === normalized ||
        c.slug.toLowerCase() === normalized
    );
    if (byName) return getCategoryName(byName, locale);
  }

  const normalized = category.trim().toLowerCase();
  if (normalized === 'bracelet' || normalized === 'bracelets') {
    if (locale === 'ar') return 'أساور';
    return 'Bracelet';
  }
  if (normalized === 'wallet' || normalized === 'portefeuille' || normalized === 'portefeuilles') {
    if (locale === 'ar') return 'محفظة';
    if (locale === 'fr') return 'Portefeuille';
    return 'Wallet';
  }
  return category;
}
