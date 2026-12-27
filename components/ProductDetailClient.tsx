'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Banknote, ChevronRight, RotateCcw, ShoppingBag, Truck } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import type { Product } from '@/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import { cn, formatPrice, translateCategory } from '@/lib/utils';
import QuantityStepper from './QuantityStepper';

interface ProductDetailClientProps {
  product: Product;
  locale: Locale;
  dict: Dictionary['productDetail'];
}

export default function ProductDetailClient({
  product,
  locale,
  dict,
}: ProductDetailClientProps) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  const activeImage = product.images[selectedImageIdx] ?? product.images[0];
  const colorLabel = [product.primaryColor.name, product.secondaryColor.name]
    .filter(Boolean)
    .join(' / ');

  const handleAddToCart = () => {
    addItem(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0]?.url ?? '',
      },
      quantity
    );
    openCart();
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-14">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex min-w-0 flex-wrap items-center gap-1.5 text-sm text-slate-500"
      >
        <Link href={`/${locale}`} className="shrink-0 hover:text-brand-900">
          {dict.breadcrumbHome}
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 rtl:rotate-180" />
        <Link href={`/${locale}/products`} className="shrink-0 hover:text-brand-900">
          {dict.breadcrumbShop}
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 rtl:rotate-180" />
        <span className="min-w-0 truncate font-medium text-brand-900">{product.name}</span>
      </nav>

      {/* Main 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-28">
            <div className="relative aspect-square max-h-[68vh] w-full overflow-hidden rounded-2xl bg-slate-100 shadow-sm ring-1 ring-slate-200/70 sm:max-h-none sm:rounded-3xl">
              {activeImage ? (
                <Image
                  src={activeImage.url}
                  alt={activeImage.alt || product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-5xl text-slate-300">
                  KAPSY
                </div>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={img.url}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={cn(
                      'relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all focus-ring',
                      idx === selectedImageIdx
                        ? 'border-brand-900 ring-2 ring-brand-900/20'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    )}
                  >
                    <Image
                      src={img.url}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-brand-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-900">
              {translateCategory(product.category, locale)}
            </span>
            <span className="rounded-full bg-brand-900 px-4 py-1 text-base font-bold text-white">
              {formatPrice(product.price, locale)}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-brand-900 sm:text-4xl">
            {product.name}
          </h1>

          {/* Colors */}
          <div className="mt-6 flex items-center gap-3">
            <span className="text-sm font-semibold text-slate-500">{dict.colors}:</span>
            <div className="flex items-center">
              <span
                className="z-10 h-7 w-7 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: product.primaryColor.hex }}
                title={product.primaryColor.name}
              />
              <span
                className="-ms-2 h-7 w-7 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: product.secondaryColor.hex }}
                title={product.secondaryColor.name}
              />
            </div>
            {colorLabel && <span className="text-sm font-semibold text-brand-900">{colorLabel}</span>}
          </div>

          {/* Optional Specs (Materials & Size) */}
          {(product.materials || product.size) && (
            <dl className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
              {product.materials && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {dict.materials}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-brand-900">{product.materials}</dd>
                </div>
              )}
              {product.size && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {dict.size}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-brand-900">{product.size}</dd>
                </div>
              )}
            </dl>
          )}

          {/* Description */}
          {product.description && (
            <div className="mt-6 whitespace-pre-line text-base leading-relaxed text-slate-700">
              {product.description}
            </div>
          )}

          {/* Quantity + Add to Cart */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center justify-between gap-3 sm:justify-start">
              <span className="text-sm font-semibold text-slate-600">{dict.quantity}</span>
              <QuantityStepper
                quantity={quantity}
                min={1}
                max={10}
                onIncrement={() => setQuantity((q) => Math.min(10, q + 1))}
                onDecrement={() => setQuantity((q) => Math.max(1, q - 1))}
                size="md"
              />
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2.5 rounded-full bg-brand-900 px-8 py-3.5 text-base font-bold text-white shadow-md transition-all hover:bg-brand-800 hover:shadow-lg active:scale-[0.99] focus-ring"
            >
              <ShoppingBag className="h-5 w-5" />
              <span>{dict.addToCart}</span>
            </button>
          </div>

          {/* Trust Guarantees */}
          <ul className="mt-8 space-y-3 border-t border-slate-200 pt-6 text-sm text-slate-600">
            <li className="flex items-center gap-3">
              <Truck className="h-5 w-5 shrink-0 text-brand-700" />
              <span>{dict.trustDelivery}</span>
            </li>
            <li className="flex items-center gap-3">
              <Banknote className="h-5 w-5 shrink-0 text-emerald-600" />
              <span>{dict.trustCod}</span>
            </li>
            <li className="flex items-center gap-3">
              <RotateCcw className="h-5 w-5 shrink-0 text-sky-600" />
              <span>{dict.trustReturns}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
