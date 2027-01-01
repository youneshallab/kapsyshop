'use client';

import { useMemo, useState } from 'react';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import type { Category, FilterGroup, FilterOption, Product } from '@/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import { cn, getCategoryName, getProductName } from '@/lib/utils';
import ProductCard from './ProductCard';

interface ProductCatalogProps {
  products: Product[];
  categories: Category[];
  filterGroups: FilterGroup[];
  locale: Locale;
  dict: Dictionary['products'];
}

type SortOption = 'price-asc' | 'price-desc' | 'name';
type PriceRange = 'all' | 'under-200' | '200-400' | 'over-400';

function getGroupLabel(group: FilterGroup, locale: Locale): string {
  if (locale === 'en') return group.nameEn || group.nameFr;
  if (locale === 'ar') return group.nameAr || group.nameFr;
  return group.nameFr;
}

function getOptionLabel(option: FilterOption, locale: Locale): string {
  if (locale === 'en') return option.labelEn || option.labelFr;
  if (locale === 'ar') return option.labelAr || option.labelFr;
  return option.labelFr;
}

export default function ProductCatalog({
  products,
  categories,
  filterGroups,
  locale,
  dict,
}: ProductCatalogProps) {
  const [selectedUniverseId, setSelectedUniverseId] = useState<string>('all');
  const [selectedSubCatId, setSelectedSubCatId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [sort, setSort] = useState<SortOption>('price-asc');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [selectedByGroup, setSelectedByGroup] = useState<Record<string, string[]>>({});

  // Hierarchical universes (parentId === null) and their child sub-categories
  const universes = useMemo(
    () => categories.filter((c) => c.parentId === null && c.isActive),
    [categories]
  );

  const categoryParentMap = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const c of categories) {
      map.set(c.id, c.parentId);
    }
    return map;
  }, [categories]);

  const productMatchesUniverse = (p: Product, universeId: string): boolean => {
    if (universeId === 'all') return true;
    if (!p.categoryId) return false;
    if (p.categoryId === universeId) return true;
    return categoryParentMap.get(p.categoryId) === universeId;
  };

  const visibleSubCategories = useMemo(() => {
    const subs =
      selectedUniverseId === 'all'
        ? categories.filter((c) => c.parentId !== null && c.isActive)
        : categories.filter((c) => c.parentId === selectedUniverseId && c.isActive);

    return subs.map((sub) => ({
      cat: sub,
      count: products.filter((p) => p.categoryId === sub.id).length,
    }));
  }, [categories, products, selectedUniverseId]);

  const activeFilterGroups = useMemo(
    () => filterGroups.filter((g) => g.isActive && g.options.length > 0),
    [filterGroups]
  );

  const toggleOption = (groupId: string, optionId: string) => {
    setSelectedByGroup((prev) => {
      const current = prev[groupId] ?? [];
      const exists = current.includes(optionId);
      const next = exists ? current.filter((id) => id !== optionId) : [...current, optionId];
      if (next.length === 0) {
        const copy = { ...prev };
        delete copy[groupId];
        return copy;
      }
      return { ...prev, [groupId]: next };
    });
  };

  const activeFilterCount = useMemo(() => {
    let count = Object.values(selectedByGroup).reduce((sum, arr) => sum + arr.length, 0);
    if (priceRange !== 'all') count += 1;
    if (selectedUniverseId !== 'all') count += 1;
    if (selectedSubCatId !== 'all') count += 1;
    if (searchQuery.trim()) count += 1;
    return count;
  }, [selectedByGroup, priceRange, selectedUniverseId, selectedSubCatId, searchQuery]);

  const clearAllFilters = () => {
    setSelectedUniverseId('all');
    setSelectedSubCatId('all');
    setSearchQuery('');
    setPriceRange('all');
    setSelectedByGroup({});
  };

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const activeGroupEntries = Object.entries(selectedByGroup).filter(
      ([, optIds]) => optIds.length > 0
    );

    const filtered = products.filter((p) => {
      if (selectedUniverseId !== 'all' && !productMatchesUniverse(p, selectedUniverseId)) {
        return false;
      }
      if (selectedSubCatId !== 'all' && p.categoryId !== selectedSubCatId) {
        return false;
      }

      if (priceRange === 'under-200' && p.price >= 200) return false;
      if (priceRange === '200-400' && (p.price < 200 || p.price > 400)) return false;
      if (priceRange === 'over-400' && p.price <= 400) return false;

      if (q) {
        const haystack = [
          p.name,
          p.nameEn ?? '',
          p.nameAr ?? '',
          p.category,
          p.description,
          p.descriptionEn ?? '',
          p.descriptionAr ?? '',
          p.materials ?? '',
          p.materialsEn ?? '',
          p.materialsAr ?? '',
          p.primaryColor.name,
          p.primaryColor.nameEn ?? '',
          p.primaryColor.nameAr ?? '',
          ...p.colorVariants.flatMap((v) => [v.nameFr, v.nameEn, v.nameAr]),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      for (const [, optIds] of activeGroupEntries) {
        const hasMatch = optIds.some((optId) => p.filterOptionIds.includes(optId));
        if (!hasMatch) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      return getProductName(a, locale).localeCompare(getProductName(b, locale));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    products,
    selectedUniverseId,
    selectedSubCatId,
    priceRange,
    searchQuery,
    selectedByGroup,
    sort,
    locale,
    categoryParentMap,
  ]);

  const selectedChips = useMemo(() => {
    const chips: Array<{ groupId: string; optionId: string; label: string; colorHex?: string | null }> = [];
    for (const g of activeFilterGroups) {
      const ids = selectedByGroup[g.id] ?? [];
      for (const id of ids) {
        const opt = g.options.find((o) => o.id === id);
        if (opt) {
          chips.push({
            groupId: g.id,
            optionId: id,
            label: `${getGroupLabel(g, locale)}: ${getOptionLabel(opt, locale)}`,
            colorHex: opt.colorHex,
          });
        }
      }
    }
    return chips;
  }, [activeFilterGroups, selectedByGroup, locale]);

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-brand-900 dark:text-white sm:text-4xl">
              {dict.collectionTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {visibleProducts.length} {dict.itemsCount}
            </p>
          </div>

          {/* Search + Filters Toggle + Sort */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:w-64 lg:w-72">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={dict.searchPlaceholder}
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pe-4 ps-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-900 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-sky-400"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen((prev) => !prev)}
                aria-expanded={filtersOpen}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all focus-ring',
                  filtersOpen || activeFilterCount > 0
                    ? 'border-brand-900 bg-brand-900 text-white dark:border-sky-500 dark:bg-brand-600'
                    : 'border-slate-200 bg-white text-brand-900 hover:border-brand-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-400'
                )}
              >
                <Filter className="h-4 w-4" />
                <span>{dict.filtersButton}</span>
                {activeFilterCount > 0 && (
                  <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-white/25 px-1 text-xs font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <div className="flex flex-1 items-center gap-1.5 sm:flex-initial">
                <SlidersHorizontal
                  className="hidden h-4 w-4 shrink-0 text-slate-400 sm:block"
                  aria-hidden="true"
                />
                <label htmlFor="product-sort" className="sr-only">
                  {dict.sortLabel}
                </label>
                <select
                  id="product-sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-brand-900 transition-colors hover:border-brand-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-sky-400 sm:w-auto focus-ring"
                >
                  <option value="price-asc">{dict.sortPriceAsc}</option>
                  <option value="price-desc">{dict.sortPriceDesc}</option>
                  <option value="name">{dict.sortName}</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Level 1: Top-level Universes (All / Leather Accessories / Leather Clothes) */}
        {universes.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Universes">
            <button
              type="button"
              onClick={() => {
                setSelectedUniverseId('all');
                setSelectedSubCatId('all');
              }}
              aria-pressed={selectedUniverseId === 'all'}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition-all focus-ring',
                selectedUniverseId === 'all'
                  ? 'border-brand-900 bg-brand-900 text-white shadow-sm dark:border-sky-500 dark:bg-brand-600'
                  : 'border-slate-200 bg-white text-brand-900 hover:border-brand-900 hover:bg-brand-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-400'
              )}
            >
              <span>{dict.filterAll}</span>
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-xs',
                  selectedUniverseId === 'all'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                )}
              >
                {products.length}
              </span>
            </button>

            {universes.map((u) => {
              const active = selectedUniverseId === u.id;
              const uCount = products.filter((p) => productMatchesUniverse(p, u.id)).length;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setSelectedUniverseId(u.id);
                    setSelectedSubCatId('all');
                  }}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition-all focus-ring',
                    active
                      ? 'border-brand-900 bg-brand-900 text-white shadow-sm dark:border-sky-500 dark:bg-brand-600'
                      : 'border-slate-200 bg-white text-brand-900 hover:border-brand-900 hover:bg-brand-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-400'
                  )}
                >
                  <span>{getCategoryName(u, locale)}</span>
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-xs',
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    )}
                  >
                    {uCount}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Level 2: Sub-categories under selected Universe (Bracelets, Wallets, Jackets, Belts...) */}
        {visibleSubCategories.length > 0 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Subcategories">
            {selectedUniverseId !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedSubCatId('all')}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-semibold transition-all',
                  selectedSubCatId === 'all'
                    ? 'bg-brand-100 text-brand-900 dark:bg-sky-500/20 dark:text-sky-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800'
                )}
              >
                {dict.allCategories}
              </button>
            )}
            {visibleSubCategories
              .filter(({ count }) => count > 0 || selectedUniverseId !== 'all')
              .map(({ cat, count }) => {
                const active = selectedSubCatId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedSubCatId(active ? 'all' : cat.id)}
                    aria-pressed={active}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-all',
                      active
                        ? 'bg-brand-900 text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-brand-900 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    )}
                  >
                    <span>{getCategoryName(cat, locale)}</span>
                    <span className="opacity-70">({count})</span>
                  </button>
                );
              })}
          </div>
        )}

        {/* Collapsible Admin-Customizable Filters Panel (Gender, Colors, Sizes, Materials, Style, Price) */}
        {filtersOpen && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 animate-fade-in dark:border-slate-800 dark:bg-slate-900/90">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <p className="text-sm font-bold text-brand-900 dark:text-white">
                {dict.filtersTitle}
              </p>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
                >
                  {dict.clearFilters}
                </button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {activeFilterGroups.map((group) => {
                const selectedIds = selectedByGroup[group.id] ?? [];
                return (
                  <div key={group.id}>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {getGroupLabel(group, locale)}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {group.options.map((opt) => {
                        const isSelected = selectedIds.includes(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => toggleOption(group.id, opt.id)}
                            aria-pressed={isSelected}
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all focus-ring',
                              isSelected
                                ? 'border-brand-900 bg-brand-900 text-white shadow-sm dark:border-sky-400 dark:bg-brand-600'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-brand-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-sky-400'
                            )}
                          >
                            {group.displayType === 'color' && opt.colorHex && (
                              <span
                                className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                                style={{ backgroundColor: opt.colorHex }}
                              />
                            )}
                            <span>{getOptionLabel(opt, locale)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {dict.priceRange}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'all', label: dict.allPrices },
                      { id: 'under-200', label: dict.under200 },
                      { id: '200-400', label: dict.between200And400 },
                      { id: 'over-400', label: dict.over400 },
                    ] as const
                  ).map((range) => {
                    const active = priceRange === range.id;
                    return (
                      <button
                        key={range.id}
                        type="button"
                        onClick={() => setPriceRange(range.id)}
                        aria-pressed={active}
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-xs font-semibold transition-all focus-ring',
                          active
                            ? 'border-brand-900 bg-brand-900 text-white shadow-sm dark:border-sky-400 dark:bg-brand-600'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-brand-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-sky-400'
                        )}
                      >
                        {range.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Filter Chips */}
        {(selectedChips.length > 0 || priceRange !== 'all') && (
          <div className="flex flex-wrap items-center gap-2">
            {selectedChips.map((chip) => (
              <button
                key={chip.optionId}
                type="button"
                onClick={() => toggleOption(chip.groupId, chip.optionId)}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-900 hover:bg-brand-100 dark:bg-brand-950 dark:text-sky-200 dark:hover:bg-brand-900"
              >
                {chip.colorHex && (
                  <span
                    className="h-3 w-3 rounded-full border border-black/15"
                    style={{ backgroundColor: chip.colorHex }}
                  />
                )}
                <span>{chip.label}</span>
                <X className="h-3.5 w-3.5" />
              </button>
            ))}

            {priceRange !== 'all' && (
              <button
                type="button"
                onClick={() => setPriceRange('all')}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-900 hover:bg-brand-100 dark:bg-brand-950 dark:text-sky-200"
              >
                <span>
                  {priceRange === 'under-200'
                    ? dict.under200
                    : priceRange === '200-400'
                      ? dict.between200And400
                      : dict.over400}
                </span>
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-slate-500 underline underline-offset-4 hover:text-brand-900 dark:text-slate-400 dark:hover:text-white"
            >
              {dict.clearFilters}
            </button>
          </div>
        )}
      </div>

      {/* Product Grid or Empty State */}
      {visibleProducts.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 lg:grid-cols-3 lg:gap-7 xl:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categories={categories}
              locale={locale}
              dict={dict}
            />
          ))}
        </div>
      ) : (
        <div className="mt-16 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xl font-bold text-brand-900 dark:text-white">{dict.emptyTitle}</p>
          <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
            {dict.emptyDesc}
          </p>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-6 rounded-full bg-brand-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-500 focus-ring"
            >
              {dict.resetFilter}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
