import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { El_Messiri, Sora } from 'next/font/google';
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

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('kapsy-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`;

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
      suppressHydrationWarning
      className={`${sora.variable} ${elMessiri.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className={`flex min-h-screen flex-col ${isRtl ? elMessiri.className : sora.className}`}>
        <Header locale={locale} dict={dict.nav} />
        <main className="flex-1">{children}</main>
        <Footer
          locale={locale}
          dict={dict.footer}
          infoNav={dict.infoNav}
          shopLabel={dict.nav.shop}
          trackLabel={dict.nav.track}
          accountLabel={dict.nav.account}
        />
        <CartDrawer locale={locale} dict={dict.cart} />
      </body>
    </html>
  );
}
