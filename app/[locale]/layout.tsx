import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Cinzel, El_Messiri, Sora } from 'next/font/google';
import '@/app/globals.css';
import {
  getLocaleDir,
  isRtlLocale,
  isValidLocale,
  locales,
  type Locale,
} from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';

const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sora',
  display: 'swap',
});

const elMessiri = El_Messiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-el-messiri',
  display: 'swap',
});

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-cinzel',
  display: 'swap',
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: Locale = isValidLocale(locale) ? locale : 'fr';
  const dict = getDictionary(resolvedLocale);

  return {
    title: dict.meta.siteTitle,
    description: dict.meta.siteDescription,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const dir = getLocaleDir(locale);
  const isRtl = isRtlLocale(locale);

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${sora.variable} ${elMessiri.variable} ${cinzel.variable}`}
    >
      <body className={`flex min-h-screen flex-col ${isRtl ? elMessiri.className : sora.className}`}>
        <Header locale={locale} dict={dict.nav} />
        <main className="flex-1">{children}</main>
        <Footer
          locale={locale}
          dict={dict.footer}
          infoNav={dict.infoNav}
          shopLabel={dict.nav.shop}
        />
        <CartDrawer locale={locale} dict={dict.cart} />
      </body>
    </html>
  );
}
