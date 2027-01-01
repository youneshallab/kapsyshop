'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, Images, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import type { Category, Product } from '@/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import {
  cn,
  formatPrice,
  getProductColorLabel,
  getProductName,
  getVariantName,
  translateCategory,
} from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  categories?: Category[];
  locale: Locale;
  dict: Pick<Dictionary['products'], 'addToCart' | 'addedToCart' | 'viewProduct' | 'outOfStock'>;
}

export default function ProductCard({ product, categories, locale, dict }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const [justAdded, setJustAdded] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.colorVariants[0]?.id ?? null
  );

  const displayName = getProductName(product, locale);
  const categoryLabel = translateCategory(
    product.category,
    locale,
    categories,
    product.categoryId
  );

  const activeVariant =
    product.colorVariants.find((v) => v.id === selectedVariantId) ?? null;

  // If a color variant is active and has linked images, prioritize them
  const variantImages = activeVariant
    ? product.images.filter((img) => img.colorVariantId === activeVariant.id)
    : [];
  const coverImage = variantImages[0] ?? product.images[0];
  const hoverImage = variantImages[1] ?? (variantImages.length === 0 ? product.images[1] : undefined);

  const isOutOfStock = product.stock <= 0;
  const colorLabel = activeVariant
    ? getVariantName(activeVariant, locale)
    : getProductColorLabel(product, locale);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const lineId = activeVariant ? `${product.id}::${activeVariant.id}` : product.id;
    addItem({
      id: lineId,
      productId: product.id,
      name: displayName,
      price: product.price,
      image: coverImage?.url ?? '',
      selectedColor: activeVariant ? getVariantName(activeVariant, locale) : undefined,
    });
    setJustAdded(true);
    openCart();
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      {/* Image with smooth 2nd-photo hover preview */}
      <Link
        href={`/${locale}/products/${product.id}`}
        aria-label={`${dict.viewProduct}: ${displayName}`}
        className="relative aspect-square w-full overflow-hidden bg-slate-100 dark:bg-slate-800"
      >
        {coverImage ? (
          <>
            <Image
              src={coverImage.url}
              alt={coverImage.alt || displayName}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className={`object-cover transition-all duration-500 ${
                hoverImage ? 'group-hover:opacity-0' : 'group-hover:scale-105'
              }`}
            />
            {hoverImage && (
              <Image
                src={hoverImage.url}
                alt={hoverImage.alt || displayName}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover opacity-0 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center font-display text-3xl text-slate-300 dark:text-slate-600">
            KAPSY
          </div>
        )}

        <span className="absolute start-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-brand-900 shadow-sm backdrop-blur-sm dark:bg-slate-900/90 dark:text-sky-200 sm:start-3 sm:top-3 sm:px-3 sm:py-1 sm:text-xs">
          {categoryLabel}
        </span>

        {product.images.length > 1 && (
          <span className="absolute bottom-2.5 end-2.5 inline-flex items-center gap-1 rounded-full bg-slate-950/65 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
            <Images className="h-3 w-3" />
            <span>{product.images.length}</span>
          </span>
        )}

        {isOutOfStock && (
          <span className="absolute end-2.5 top-2.5 rounded-full bg-red-600/90 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
            {dict.outOfStock}
          </span>
        )}
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
          <Link
            href={`/${locale}/products/${product.id}`}
            className="line-clamp-2 text-base font-semibold leading-snug text-brand-900 transition-colors hover:text-sky-600 dark:text-white dark:hover:text-sky-400 sm:text-lg"
          >
            {displayName}
          </Link>
          <span className="w-fit shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-sm font-bold text-brand-900 dark:bg-brand-950 dark:text-sky-300 sm:py-1">
            {formatPrice(product.price, locale)}
          </span>
        </div>

        {/* Interactive Color Variant Swatches (swap card photo on click!) */}
        <div className="mt-2.5 flex items-center gap-1.5 sm:mt-3 sm:gap-2">
          {product.colorVariants.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {product.colorVariants.map((variant) => {
                const isSelected = variant.id === activeVariant?.id;
                const vName = getVariantName(variant, locale);
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    title={vName}
                    aria-label={vName}
                    aria-pressed={isSelected}
                    className={cn(
                      'h-5 w-5 rounded-full border-2 transition-transform hover:scale-110 focus-ring',
                      isSelected
                        ? 'border-brand-900 ring-2 ring-brand-900/25 dark:border-sky-400 dark:ring-sky-400/30'
                        : 'border-white shadow-sm dark:border-slate-900'
                    )}
                    style={{ backgroundColor: variant.hex }}
                  />
                );
              })}
              {colorLabel && (
                <span className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
                  {colorLabel}
                </span>
              )}
            </div>
          ) : (
            <>
              <div className="flex shrink-0 items-center">
                <span
                  className="z-10 h-4 w-4 rounded-full border-2 border-white shadow-sm dark:border-slate-900 sm:h-5 sm:w-5"
                  style={{ backgroundColor: product.primaryColor.hex }}
                  title={product.primaryColor.name}
                />
                {product.secondaryColor.name && (
                  <span
                    className="-ms-1.5 h-4 w-4 rounded-full border-2 border-white shadow-sm dark:border-slate-900 sm:-ms-2 sm:h-5 sm:w-5"
                    style={{ backgroundColor: product.secondaryColor.hex }}
                    title={product.secondaryColor.name}
                  />
                )}
              </div>
              {colorLabel && (
                <span className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:text-xs">
                  {colorLabel}
                </span>
              )}
            </>
          )}
        </div>

        {/* Action Button */}
        <div className="mt-auto pt-3 sm:pt-4">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-brand-900 px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-brand-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 dark:bg-brand-600 dark:hover:bg-brand-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm focus-ring"
          >
            {isOutOfStock ? (
              <span className="truncate">{dict.outOfStock}</span>
            ) : justAdded ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span className="truncate">{dict.addedToCart}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span className="truncate">{dict.addToCart}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
