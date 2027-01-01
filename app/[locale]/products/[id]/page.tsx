import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { isValidLocale, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getCategories, getFilterGroups, getProductById, getProducts } from '@/lib/supabase';
import { getProductDescription, getProductName } from '@/lib/utils';
import ProductDetailClient from '@/components/ProductDetailClient';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const resolvedLocale: Locale = isValidLocale(locale) ? locale : 'fr';
  const dict = getDictionary(resolvedLocale);
  const product = await getProductById(id);

  if (!product) {
    return {
      title: `${dict.productDetail.notFoundTitle} | Kapsy Shop`,
    };
  }

  const title = getProductName(product, resolvedLocale);
  const description =
    getProductDescription(product, resolvedLocale) || dict.meta.productsDescription;

  return {
    title: `${title} | Kapsy Shop`,
    description,
    openGraph: product.images[0]
      ? {
          images: [{ url: product.images[0].url, alt: title }],
        }
      : undefined,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const resolvedLocale: Locale = isValidLocale(locale) ? locale : 'fr';
  const dict = getDictionary(resolvedLocale);
  const [product, allProducts, categories, filterGroups] = await Promise.all([
    getProductById(id),
    getProducts(),
    getCategories(),
    getFilterGroups(),
  ]);

  if (!product) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-brand-900 dark:text-white">
          {dict.productDetail.notFoundTitle}
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          {dict.productDetail.notFoundDesc}
        </p>
        <Link
          href={`/${resolvedLocale}/products`}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800 dark:bg-brand-600 focus-ring"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          <span>{dict.productDetail.backToShop}</span>
        </Link>
      </div>
    );
  }

  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aSame = a.categoryId === product.categoryId || a.category === product.category ? 0 : 1;
      const bSame = b.categoryId === product.categoryId || b.category === product.category ? 0 : 1;
      return aSame - bSame;
    })
    .slice(0, 4);

  return (
    <ProductDetailClient
      product={product}
      categories={categories}
      filterGroups={filterGroups}
      relatedProducts={relatedProducts}
      locale={resolvedLocale}
      dict={dict.productDetail}
      productsDict={dict.products}
    />
  );
}
