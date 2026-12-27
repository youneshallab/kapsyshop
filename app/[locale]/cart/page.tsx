import type { Metadata } from 'next';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import CartCheckoutClient from '@/components/CartCheckoutClient';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: Locale = isValidLocale(locale) ? locale : 'fr';
  const dict = getDictionary(resolvedLocale);

  return {
    title: dict.meta.cartTitle,
    description: dict.meta.cartDescription,
  };
}

export default async function CartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: Locale = isValidLocale(locale) ? locale : 'fr';
  const dict = getDictionary(resolvedLocale);

  return <CartCheckoutClient locale={resolvedLocale} dict={dict.cart} />;
}
