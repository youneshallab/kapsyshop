import type { Metadata } from 'next';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import InfoPageLayout from '@/components/InfoPageLayout';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: Locale = isValidLocale(locale) ? locale : 'fr';
  const page = getDictionary(resolvedLocale).infoPages.contactus;
  return { title: `${page.title} | Kapsy Shop`, description: page.description };
}

export default async function ContactUsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: Locale = isValidLocale(locale) ? locale : 'fr';
  return (
    <InfoPageLayout
      locale={resolvedLocale}
      activeSlug="contactus"
      dict={getDictionary(resolvedLocale)}
    />
  );
}
