import type { Metadata } from 'next';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import AccountClient from '@/components/AccountClient';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: Locale = isValidLocale(locale) ? locale : 'fr';
  const dict = getDictionary(resolvedLocale);

  return {
    title: `${dict.account.title} | Kapsy Shop`,
    description: dict.account.subtitle,
  };
}

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: Locale = isValidLocale(locale) ? locale : 'fr';
  const dict = getDictionary(resolvedLocale);

  return (
    <AccountClient
      locale={resolvedLocale}
      accountDict={dict.account}
      trackDict={dict.track}
      cartDict={dict.cart}
    />
  );
}
