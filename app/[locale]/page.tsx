import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Banknote, Sparkles, Truck } from 'lucide-react';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getCategories, getProducts } from '@/lib/supabase';
import ProductCard from '@/components/ProductCard';

export const revalidate = 300;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: Locale = isValidLocale(locale) ? locale : 'fr';
  const dict = getDictionary(resolvedLocale);
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const featuredProducts = products.slice(0, 4);

  const features = [
    {
      icon: Sparkles,
      title: dict.home.features.craftTitle,
      desc: dict.home.features.craftDesc,
    },
    {
      icon: Truck,
      title: dict.home.features.deliveryTitle,
      desc: dict.home.features.deliveryDesc,
    },
    {
      icon: Banknote,
      title: dict.home.features.codTitle,
      desc: dict.home.features.codDesc,
    },
  ];

  return (
    <div>
      {/* Hero Section preserving signature Kapsy wave aesthetic */}
      <section className="relative flex min-h-[520px] items-center justify-center overflow-hidden bg-gradient-to-b from-sky-100 via-sky-200 to-sky-100 px-4 py-20 dark:from-slate-900 dark:via-brand-950 dark:to-slate-900 sm:min-h-[600px] sm:px-6 sm:py-28 lg:min-h-[calc(88svh-5rem)] lg:px-10">
        {/* Top Decorative Waves */}
        <svg
          className="pointer-events-none absolute inset-x-0 top-0 h-16 w-full rotate-180 opacity-85 sm:h-24 lg:h-28"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            fill="#38bdf8"
            fillOpacity="0.45"
            d="M0,224L60,202.7C120,181,240,139,360,138.7C480,139,600,181,720,176C840,171,960,117,1080,106.7C1200,96,1320,128,1380,144L1440,160L1440,260L0,260Z"
          />
          <path
            className="fill-white dark:fill-slate-950"
            d="M0,160L60,154.7C120,149,240,139,360,154.7C480,171,600,213,720,224C840,235,960,213,1080,208C1200,203,1320,213,1380,218.7L1440,224L1440,260L0,260Z"
          />
        </svg>

        {/* Hero Copy */}
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-900 shadow-sm backdrop-blur-sm dark:bg-white/10 dark:text-sky-200 sm:text-sm">
            {dict.home.badge}
          </span>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-brand-900 dark:text-white sm:text-6xl lg:text-7xl">
            {dict.home.heroTitle}
          </h1>

          <p className="mt-3 text-xl font-medium tracking-wide text-brand-800 dark:text-sky-300 sm:text-2xl">
            {dict.home.heroSubtitle}
          </p>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-brand-950/80 dark:text-slate-300 sm:text-lg">
            {dict.home.heroDescription}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              href={`/${resolvedLocale}/products`}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-brand-900 px-8 py-4 text-base font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-brand-800 hover:shadow-xl dark:bg-white dark:text-brand-950 dark:hover:bg-sky-100 sm:w-auto focus-ring"
            >
              <span>{dict.home.ctaShop}</span>
              <ArrowRight className="h-5 w-5 rtl:rotate-180" />
            </Link>

            <Link
              href={`/${resolvedLocale}/about`}
              className="inline-flex w-full items-center justify-center rounded-full border border-brand-900/20 bg-white/85 px-7 py-4 text-base font-semibold text-brand-900 backdrop-blur-sm transition-all hover:bg-white dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 sm:w-auto focus-ring"
            >
              {dict.home.ctaStory}
            </Link>
          </div>
        </div>

        {/* Bottom Decorative Waves */}
        <svg
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full translate-y-px sm:h-24 lg:h-28"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            fill="#0ea5e9"
            fillOpacity="0.45"
            d="M0,96L60,117.3C120,139,240,181,360,165.3C480,149,600,75,720,69.3C840,64,960,128,1080,138.7C1200,149,1320,107,1380,85.3L1440,64L1440,240L0,240Z"
          />
          <path
            className="fill-white dark:fill-slate-950"
            d="M0,192L60,197.3C120,203,240,213,360,192C480,171,600,117,720,112C840,107,960,149,1080,165.3C1200,181,1320,171,1380,165.3L1440,160L1440,240L0,240Z"
          />
        </svg>
      </section>

      {/* Value Propositions */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="flex flex-col items-start rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-900 text-white shadow-sm dark:bg-brand-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-xl font-bold text-brand-900 dark:text-white">
                  {feature.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {feature.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Products Preview */}
      {featuredProducts.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-brand-900 dark:text-white sm:text-4xl">
                {dict.home.featuredTitle}
              </h2>
              <p className="mt-1.5 text-base text-slate-600 dark:text-slate-400">
                {dict.home.featuredSubtitle}
              </p>
            </div>
            <Link
              href={`/${resolvedLocale}/products`}
              className="inline-flex items-center gap-2 text-sm font-bold text-brand-900 transition-colors hover:text-sky-600 dark:text-sky-300 dark:hover:text-sky-200"
            >
              <span>{dict.home.viewAll}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                categories={categories}
                locale={resolvedLocale}
                dict={dict.products}
              />
            ))}
          </div>
        </section>
      )}

      {/* Craftsmanship Editorial Banner */}
      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-3xl bg-brand-950 shadow-xl">
          <Image
            src="/portrait.jpg"
            alt={dict.home.bannerTitle}
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover opacity-55"
          />
          <div className="relative z-10 bg-brand-950/75 px-6 py-14 sm:bg-gradient-to-r rtl:sm:bg-gradient-to-l sm:from-brand-950/90 sm:via-brand-950/70 sm:to-brand-950/25 sm:px-12 sm:py-20 lg:px-16 lg:py-24">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-sky-300">
                {dict.home.bannerEyebrow}
              </p>
              <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
                {dict.home.bannerTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
                {dict.home.bannerDesc}
              </p>
              <Link
                href={`/${resolvedLocale}/products`}
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-bold text-brand-900 shadow-md transition-all hover:bg-sky-50 focus-ring"
              >
                <span>{dict.home.bannerCta}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
