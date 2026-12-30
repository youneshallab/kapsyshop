'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, ShoppingBag, Truck, X } from 'lucide-react';
import { selectCartCount, selectCartTotal, useCartStore } from '@/store/cartStore';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import { calculateOrderTotal, cn, formatPrice } from '@/lib/utils';
import CartItemRow from './CartItemRow';

interface CartDrawerProps {
  locale: Locale;
  dict: Dictionary['cart'];
}

export default function CartDrawer({ locale, dict }: CartDrawerProps) {
  const {
    items,
    isOpen,
    hasHydrated,
    closeCart,
    incrementQuantity,
    decrementQuantity,
    removeItem,
  } = useCartStore();

  const rawSubtotal = selectCartTotal(items);
  const {
    subtotal,
    shipping,
    total,
    isFreeShipping,
    remainingForFreeShipping,
    progressPercent,
  } = calculateOrderTotal(rawSubtotal);
  const count = selectCartCount(items);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeCart]);

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 transition-visibility duration-300',
        isOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible'
      )}
      role="dialog"
      aria-modal="true"
      aria-label={dict.drawerTitle}
    >
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'opacity-0'
        )}
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        className={cn(
          'fixed inset-y-0 end-0 flex h-[100dvh] w-full max-w-md flex-col bg-slate-50 shadow-2xl transition-transform duration-300 ease-out dark:bg-slate-950',
          isOpen ? 'translate-x-0' : 'ltr:translate-x-full rtl:-translate-x-full'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900 sm:px-6">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-brand-900 dark:text-sky-300" />
            <h2 className="text-xl font-bold text-brand-900 dark:text-white">{dict.drawerTitle}</h2>
            {hasHydrated && count > 0 && (
              <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-900 dark:bg-brand-900/60 dark:text-sky-200">
                {count}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label={dict.closeDrawer}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white focus-ring"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {!hasHydrated ? (
            <div className="space-y-3">
              <div className="h-28 animate-pulse rounded-xl bg-slate-200" />
              <div className="h-28 animate-pulse rounded-xl bg-slate-200" />
            </div>
          ) : items.length > 0 ? (
            <div className="flex flex-col gap-3">
              {items.map((item) => (
                <CartItemRow
                  key={item.id}
                  item={item}
                  locale={locale}
                  removeLabel={dict.remove}
                  onIncrement={incrementQuantity}
                  onDecrement={decrementQuantity}
                  onRemove={removeItem}
                  onNavigate={closeCart}
                />
              ))}
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-900 dark:bg-slate-900 dark:text-sky-300">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 text-lg font-semibold text-brand-900 dark:text-white">
                {dict.emptyTitle}
              </p>
              <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
                {dict.emptyDesc}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 dark:border-slate-800 dark:bg-slate-900 sm:px-6 sm:py-5">
          {items.length > 0 ? (
            <>
              {/* Free shipping progress banner */}
              <div
                className={cn(
                  'mb-4 rounded-xl p-3 text-xs',
                  isFreeShipping
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'border border-brand-100 bg-brand-50/70 text-brand-900 dark:border-brand-900/60 dark:bg-brand-950/40 dark:text-sky-200'
                )}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <Truck className="h-4 w-4 shrink-0" />
                  <span>
                    {isFreeShipping
                      ? dict.freeShippingUnlocked
                      : `${dict.freeShippingRemainingPrefix} ${formatPrice(remainingForFreeShipping, locale)} ${dict.freeShippingRemainingSuffix}`}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/80 dark:bg-slate-800">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-300',
                      isFreeShipping ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-brand-900 dark:bg-sky-400'
                    )}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="mb-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>{dict.subtotal}</span>
                  <span>{formatPrice(subtotal, locale)}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>{dict.shipping}</span>
                  {isFreeShipping ? (
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {dict.shippingFree}
                    </span>
                  ) : (
                    <span className="font-semibold text-brand-900 dark:text-slate-100">
                      {formatPrice(shipping, locale)}
                    </span>
                  )}
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-1.5 text-lg font-bold text-brand-900 dark:border-slate-800 dark:text-white">
                  <span>{dict.total}</span>
                  <span>{formatPrice(total, locale)}</span>
                </div>
              </div>
              <Link
                href={`/${locale}/cart`}
                onClick={closeCart}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-900 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:bg-brand-800 hover:shadow-md dark:bg-brand-600 dark:hover:bg-brand-500 focus-ring"
              >
                <span>{dict.goToCheckout}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </>
          ) : (
            <Link
              href={`/${locale}/products`}
              onClick={closeCart}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-900 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:bg-brand-800 focus-ring"
            >
              <span>{dict.browseProducts}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          )}
        </div>
      </aside>
    </div>
  );
}
