'use client';

import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { Product } from '@/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import { cn } from '@/lib/utils';
import ProductCard from './ProductCard';

interface ProductCatalogProps {
  products: Product[];
  locale: Locale;
  dict: Dictionary['products'];
}

type CategoryFilter = 'all' | 'Bracelet' | 'Wallet';
type SortOption = 'price-asc' | 'price-desc' | 'name';

export default function ProductCatalog({ products, locale, dict }: ProductCatalogProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [sort, setSort] = useState<SortOption>('price-asc');

  const counts = useMemo(
    () => ({
      all: products.length,
      Bracelet: products.filter((p) => p.category.toLowerCase() === 'bracelet').length,
      Wallet: products.filter((p) => p.category.toLowerCase() === 'wallet').length,
    }),
    [products]
  );

  const visibleProducts = useMemo(() => {
    const filtered =
      filter === 'all'
        ? products
        : products.filter((p) => p.category.toLowerCase() === filter.toLowerCase());

    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      return a.name.localeCompare(b.name);
    });
  }, [products, filter, sort]);

  const filterButtons: { id: CategoryFilter; label: string; count: number }[] = [
    { id: 'all', label: dict.filterAll, count: counts.all },
    { id: 'Bracelet', label: dict.filterBracelet, count: counts.Bracelet },
    { id: 'Wallet', label: dict.filterWallet, count: counts.Wallet },
  ];

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      {/* Toolbar */}
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-brand-900 sm:text-4xl">
            {dict.collectionTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {visibleProducts.length} {dict.itemsCount}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between lg:justify-end">
          {/* Category Filters */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {filterButtons.map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setFilter(btn.id)}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-all focus-ring',
                    active
                      ? 'border-brand-900 bg-brand-900 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-brand-900 hover:border-brand-900 hover:bg-brand-50'
                  )}
                >
                  <span>{btn.label}</span>
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-xs',
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    )}
                  >
                    {btn.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sort Select */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <label htmlFor="product-sort" className="sr-only">
              {dict.sortLabel}
            </label>
            <select
              id="product-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-brand-900 transition-colors hover:border-brand-900 sm:w-auto focus-ring"
            >
              <option value="price-asc">{dict.sortPriceAsc}</option>
              <option value="price-desc">{dict.sortPriceDesc}</option>
              <option value="name">{dict.sortName}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {visibleProducts.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 lg:grid-cols-3 lg:gap-7 xl:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} dict={dict} />
          ))}
        </div>
      ) : (
        <div className="mt-16 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
          <p className="text-xl font-bold text-brand-900">{dict.emptyTitle}</p>
          <p className="mt-2 max-w-md text-sm text-slate-500">{dict.emptyDesc}</p>
          {filter !== 'all' && (
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-6 rounded-full bg-brand-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800 focus-ring"
            >
              {dict.resetFilter}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
