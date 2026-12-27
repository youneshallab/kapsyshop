'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import type { Product } from '@/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import { formatPrice, translateCategory } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  locale: Locale;
  dict: Pick<Dictionary['products'], 'addToCart' | 'addedToCart' | 'viewProduct'>;
}

export default function ProductCard({ product, locale, dict }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const [justAdded, setJustAdded] = useState(false);

  const coverImage = product.images[0];
  const colorLabel = [product.primaryColor.name, product.secondaryColor.name]
    .filter(Boolean)
    .join(' / ');

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: coverImage?.url ?? '',
    });
    setJustAdded(true);
    openCart();
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Image */}
      <Link
        href={`/${locale}/products/${product.id}`}
        aria-label={`${dict.viewProduct}: ${product.name}`}
        className="relative aspect-square w-full overflow-hidden bg-slate-100"
      >
        {coverImage ? (
          <Image
            src={coverImage.url}
            alt={coverImage.alt || product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-display text-3xl text-slate-300">
            KAPSY
          </div>
        )}

        <span className="absolute start-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-brand-900 shadow-sm backdrop-blur-sm sm:start-3 sm:top-3 sm:px-3 sm:py-1 sm:text-xs">
          {translateCategory(product.category, locale)}
        </span>
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
          <Link
            href={`/${locale}/products/${product.id}`}
            className="line-clamp-2 text-base font-semibold leading-snug text-brand-900 transition-colors hover:text-sky-600 sm:text-lg"
          >
            {product.name}
          </Link>
          <span className="w-fit shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-sm font-bold text-brand-900 sm:py-1">
            {formatPrice(product.price, locale)}
          </span>
        </div>

        {/* Color Swatches */}
        <div className="mt-2.5 flex items-center gap-1.5 sm:mt-3 sm:gap-2">
          <div className="flex shrink-0 items-center">
            <span
              className="z-10 h-4 w-4 rounded-full border-2 border-white shadow-sm sm:h-5 sm:w-5"
              style={{ backgroundColor: product.primaryColor.hex }}
              title={product.primaryColor.name}
            />
            <span
              className="-ms-1.5 h-4 w-4 rounded-full border-2 border-white shadow-sm sm:-ms-2 sm:h-5 sm:w-5"
              style={{ backgroundColor: product.secondaryColor.hex }}
              title={product.secondaryColor.name}
            />
          </div>
          {colorLabel && (
            <span className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">
              {colorLabel}
            </span>
          )}
        </div>

        {/* Action Button */}
        <div className="mt-auto pt-3 sm:pt-4">
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-brand-900 px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-brand-800 active:scale-[0.99] sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm focus-ring"
          >
            {justAdded ? (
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
