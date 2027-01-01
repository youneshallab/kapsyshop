import type { Metadata } from 'next';
import Image from 'next/image';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getCategories, getFilterGroups, getProducts } from '@/lib/supabase';
import ProductCatalog from '@/components/ProductCatalog';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale: Locale = isValidLocale(locale) ? locale : 'fr';
  const dict = getDictionary(resolvedLocale);

  return {
    title: dict.meta.productsTitle,
    description: dict.meta.productsDescription,
  };
}

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: Locale = isValidLocale(locale) ? locale : 'fr';
  const dict = getDictionary(resolvedLocale);
  const [products, categories, filterGroups] = await Promise.all([
    getProducts(),
    getCategories(),
    getFilterGroups(),
  ]);

  return (
    <div>
      {/* Aligned Panoramic Collection Hero Banner */}
      <div className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6 sm:pt-7 lg:px-10">
        <section className="relative flex min-h-[260px] items-center overflow-hidden rounded-2xl bg-brand-950 shadow-lg sm:min-h-[320px] sm:rounded-3xl lg:min-h-[380px]">
          <Image
            src="/portrait.jpg"
            alt={dict.products.heroTitle}
            fill
            priority
            sizes="(max-width: 1440px) 100vw, 1440px"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-brand-950/90 via-brand-950/65 to-brand-950/25" />

          <div className="relative z-10 w-full px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-sky-300 sm:text-sm">
                {dict.products.heroEyebrow}
              </p>
              <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {dict.products.heroTitle}
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-200 sm:text-base lg:text-lg">
                {dict.products.heroDesc}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Interactive Filterable & Sortable Catalog */}
      <ProductCatalog
        products={products}
        categories={categories}
        filterGroups={filterGroups}
        locale={resolvedLocale}
        dict={dict.products}
      />
    </div>
  );
}
