'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  Landmark,
  Loader2,
  PackageSearch,
  ShoppingBag,
  Trash2,
  Truck,
  UserCheck,
} from 'lucide-react';
import { selectCartTotal, useCartStore } from '@/store/cartStore';
import { submitOrder } from '@/lib/supabase';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { MOROCCAN_CITIES } from '@/lib/constants';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import type { PaymentMethod } from '@/types';
import { calculateOrderTotal, cn, formatPrice } from '@/lib/utils';
import CartItemRow from './CartItemRow';
import BankRibBox from './BankRibBox';
import Dialog from './Dialog';

interface CartCheckoutClientProps {
  locale: Locale;
  dict: Dictionary['cart'];
}

export default function CartCheckoutClient({ locale, dict }: CartCheckoutClientProps) {
  const router = useRouter();
  const {
    items,
    hasHydrated,
    incrementQuantity,
    decrementQuantity,
    removeItem,
    clearCart,
  } = useCartStore();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [submittedMethod, setSubmittedMethod] = useState<PaymentMethod>('cod');
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);
  const [copiedTracking, setCopiedTracking] = useState(false);
  const [prefilledFromAccount, setPrefilledFromAccount] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationOpen, setConfirmationOpen] = useState(false);

  // Auto-prefill delivery details if the customer is signed in
  useEffect(() => {
    try {
      const supabase = createSupabaseBrowserClient();
      supabase.auth
        .getUser()
        .then(async ({ data }) => {
          if (!data.user) return;
          const { data: prof } = await supabase
            .from('customer_profiles')
            .select('full_name, phone, city, address')
            .eq('user_id', data.user.id)
            .maybeSingle();

          if (prof) {
            if (prof.full_name) setFullName((v) => v || prof.full_name);
            if (prof.phone) setPhone((v) => v || prof.phone);
            if (prof.city) setCity((v) => v || prof.city);
            if (prof.address) setAddress((v) => v || prof.address);
            if (prof.full_name || prof.phone || prof.address) {
              setPrefilledFromAccount(true);
            }
          }
        })
        .catch(() => {});
    } catch {
      // ignore if env missing
    }
  }, []);

  const rawSubtotal = selectCartTotal(items);
  const {
    subtotal,
    shipping,
    total,
    isFreeShipping,
    remainingForFreeShipping,
    progressPercent,
  } = calculateOrderTotal(rawSubtotal);
  const activePayment = paymentMethod === 'cod' ? dict.payment.cod : dict.payment.bankTransfer;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (items.length === 0) return;

    const cleanedPhone = phone.replace(/[\s\-().]/g, '');
    if (!/^\+?\d{8,15}$/.test(cleanedPhone)) {
      setError(dict.errorInvalidPhone);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const placed = await submitOrder({
        fullName,
        phone,
        city,
        address,
        comment,
        items,
        subtotal,
        shipping,
        total,
        paymentMethod,
        status: 'new',
      });

      setOrderNumber(placed.orderNumber);
      setTrackingCode(placed.trackingCode);
      setSubmittedMethod(paymentMethod);
      clearCart();
      setFullName('');
      setPhone('');
      setCity('');
      setAddress('');
      setComment('');
      setConfirmationOpen(true);
    } catch (err) {
      console.error('[cart] Failed to submit order:', err);
      setError(dict.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyTracking = async () => {
    if (!trackingCode) return;
    try {
      await navigator.clipboard.writeText(trackingCode);
      setCopiedTracking(true);
      setTimeout(() => setCopiedTracking(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleCloseConfirmation = () => {
    setConfirmationOpen(false);
    router.push(`/${locale}/products`);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-12 lg:px-10 lg:py-14">
      <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <h1 className="text-3xl font-bold tracking-tight text-brand-900 dark:text-white sm:text-4xl">
          {dict.pageTitle}
        </h1>
        <p className="mt-1.5 text-base text-slate-600 dark:text-slate-400">{dict.pageSubtitle}</p>
      </header>

      {!hasHydrated ? (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
            <div className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
            <div className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
          </div>
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900 lg:col-span-5" />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-20 text-center dark:border-slate-700 dark:bg-slate-900">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-900 dark:bg-slate-800 dark:text-sky-300">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-brand-900 dark:text-white">
            {dict.emptyTitle}
          </h2>
          <p className="mt-2 max-w-md text-base text-slate-500 dark:text-slate-400">
            {dict.emptyDesc}
          </p>
          <Link
            href={`/${locale}/products`}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-900 px-7 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:bg-brand-800 hover:shadow-md dark:bg-brand-600 dark:hover:bg-brand-500 focus-ring"
          >
            <span>{dict.browseProducts}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Payment Method + Procedure & Cart Items */}
          <div className="space-y-8 lg:col-span-7">
            <section
              aria-labelledby="payment-method-heading"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
            >
              <h2
                id="payment-method-heading"
                className="text-xl font-bold text-brand-900 dark:text-white sm:text-2xl"
              >
                {dict.payment.sectionTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {dict.payment.sectionSubtitle}
              </p>

              <div
                role="radiogroup"
                aria-labelledby="payment-method-heading"
                className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {/* Cash on Delivery */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === 'cod'}
                  onClick={() => setPaymentMethod('cod')}
                  className={cn(
                    'flex items-start gap-3.5 rounded-xl border-2 p-4 text-start transition-all focus-ring',
                    paymentMethod === 'cod'
                      ? 'border-brand-900 bg-brand-50/50 shadow-sm dark:border-sky-400 dark:bg-brand-950/40'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-700'
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                      paymentMethod === 'cod'
                        ? 'border-brand-900 dark:border-sky-400'
                        : 'border-slate-300 dark:border-slate-600'
                    )}
                  >
                    {paymentMethod === 'cod' && (
                      <span className="h-2.5 w-2.5 rounded-full bg-brand-900 dark:bg-sky-400" />
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <Banknote className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-sm font-bold text-brand-900 dark:text-white sm:text-base">
                        {dict.payment.cod.title}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        {dict.payment.cod.badge}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {dict.payment.cod.description}
                    </span>
                  </span>
                </button>

                {/* Bank Transfer */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === 'bank_transfer'}
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={cn(
                    'flex items-start gap-3.5 rounded-xl border-2 p-4 text-start transition-all focus-ring',
                    paymentMethod === 'bank_transfer'
                      ? 'border-brand-900 bg-brand-50/50 shadow-sm dark:border-sky-400 dark:bg-brand-950/40'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-700'
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                      paymentMethod === 'bank_transfer'
                        ? 'border-brand-900 dark:border-sky-400'
                        : 'border-slate-300 dark:border-slate-600'
                    )}
                  >
                    {paymentMethod === 'bank_transfer' && (
                      <span className="h-2.5 w-2.5 rounded-full bg-brand-900 dark:bg-sky-400" />
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <Landmark className="h-4 w-4 text-brand-700 dark:text-sky-400" />
                      <span className="text-sm font-bold text-brand-900 dark:text-white sm:text-base">
                        {dict.payment.bankTransfer.title}
                      </span>
                      <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-900 dark:bg-brand-900/60 dark:text-sky-200">
                        {dict.payment.bankTransfer.badge}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {dict.payment.bankTransfer.description}
                    </span>
                  </span>
                </button>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950 sm:p-5">
                <p className="text-sm font-bold text-brand-900 dark:text-white">
                  {dict.payment.procedureHeading}
                </p>
                <ol className="mt-3 space-y-2.5">
                  {activePayment.steps.map((step, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-900 text-xs font-bold text-white dark:bg-brand-600">
                        {index + 1}
                      </span>
                      <span className="pt-0.5 leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>

                {paymentMethod === 'bank_transfer' && (
                  <BankRibBox
                    className="mt-4"
                    beneficiaryLabel={dict.payment.bankTransfer.beneficiaryLabel}
                    ribLabel={dict.payment.bankTransfer.ribLabel}
                    copyLabel={dict.payment.bankTransfer.copyRib}
                    copiedLabel={dict.payment.bankTransfer.copiedRib}
                    sendReceiptLabel={dict.payment.bankTransfer.sendReceiptWhatsapp}
                    whatsappMessage={`${dict.payment.bankTransfer.whatsappPrefill} (${formatPrice(total, locale)})`}
                  />
                )}
              </div>
            </section>

            {/* Cart Items List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Link
                  href={`/${locale}/products`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900 hover:underline dark:text-sky-400"
                >
                  <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                  <span>{dict.continueShopping}</span>
                </Link>
                <button
                  type="button"
                  onClick={clearCart}
                  className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-slate-500 transition-colors hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 focus-ring"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{dict.clearCart}</span>
                </button>
              </div>

              <div className="space-y-3">
                {items.map((item) => (
                  <CartItemRow
                    key={item.id}
                    item={item}
                    locale={locale}
                    removeLabel={dict.remove}
                    onIncrement={incrementQuantity}
                    onDecrement={decrementQuantity}
                    onRemove={removeItem}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Delivery & Order Form */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-brand-900 dark:text-white">
                  {dict.formTitle}
                </h2>
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold',
                    paymentMethod === 'cod'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-brand-50 text-brand-900 dark:bg-brand-950 dark:text-sky-200'
                  )}
                >
                  {paymentMethod === 'cod' ? (
                    <Banknote className="h-3.5 w-3.5" />
                  ) : (
                    <Landmark className="h-3.5 w-3.5" />
                  )}
                  <span>{activePayment.title}</span>
                </span>
              </div>

              {prefilledFromAccount && (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>{dict.loggedInPrefillBadge}</span>
                </p>
              )}

              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-fullname"
                      className="block text-sm font-semibold text-brand-900 dark:text-slate-200"
                    >
                      {dict.fullName}
                    </label>
                    <input
                      id="checkout-fullname"
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={dict.fullNamePlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-900/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-sm font-semibold text-brand-900 dark:text-slate-200"
                    >
                      {dict.phone}
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      dir="ltr"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={dict.phonePlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 rtl:text-right focus:border-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-900/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-sm font-semibold text-brand-900 dark:text-slate-200"
                  >
                    {dict.city}
                  </label>
                  <select
                    id="checkout-city"
                    required
                    autoComplete="address-level2"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={cn(
                      'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-900/15 dark:border-slate-700 dark:bg-slate-950 dark:focus:border-sky-400',
                      city ? 'text-slate-900 dark:text-white' : 'text-slate-400'
                    )}
                  >
                    <option value="" disabled>
                      {dict.cityPlaceholder}
                    </option>
                    {MOROCCAN_CITIES.map((c) => (
                      <option key={c.value} value={c.value} className="text-slate-900">
                        {locale === 'ar'
                          ? c.ar
                          : c.value === 'Other' && locale === 'en'
                            ? 'Other city'
                            : c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-sm font-semibold text-brand-900 dark:text-slate-200"
                  >
                    {dict.address}
                  </label>
                  <textarea
                    id="checkout-address"
                    required
                    rows={2}
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={dict.addressPlaceholder}
                    className="mt-1.5 w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-900/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-comment"
                    className="block text-sm font-semibold text-brand-900 dark:text-slate-200"
                  >
                    {dict.comment}
                  </label>
                  <textarea
                    id="checkout-comment"
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={dict.commentPlaceholder}
                    className="mt-1.5 w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-900/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400"
                  />
                </div>
              </div>

              {/* Free Shipping Progress */}
              <div
                className={cn(
                  'mt-5 rounded-xl p-3.5 text-xs',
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

              {/* Totals */}
              <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>{dict.payment.selectedLabel}</span>
                  <span className="font-semibold text-brand-900 dark:text-slate-200">
                    {activePayment.title}
                  </span>
                </div>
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
                <div className="flex justify-between border-t border-slate-100 pt-2 text-lg font-bold text-brand-900 dark:border-slate-800 dark:text-white">
                  <span>{dict.total}</span>
                  <span>{formatPrice(total, locale)}</span>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-900 px-6 py-3.5 text-base font-bold text-white shadow-md transition-all hover:bg-brand-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-600 dark:hover:bg-brand-500 focus-ring"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>{dict.submittingOrder}</span>
                  </>
                ) : (
                  <>
                    <span>{dict.submitOrder}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      <Dialog
        isOpen={confirmationOpen}
        onClose={handleCloseConfirmation}
        title={dict.modalTitle}
        titleIcon={<CheckCircle2 className="h-6 w-6 text-emerald-600" />}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            {trackingCode && (
              <Link
                href={`/${locale}/track?code=${encodeURIComponent(trackingCode)}`}
                onClick={() => setConfirmationOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-900 px-5 py-2.5 text-sm font-semibold text-brand-900 transition-colors hover:bg-brand-50 dark:border-sky-400 dark:text-sky-300 dark:hover:bg-slate-800 focus-ring"
              >
                <PackageSearch className="h-4 w-4" />
                <span>{dict.trackOrderCta}</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleCloseConfirmation}
              className="rounded-full bg-brand-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-500 focus-ring"
            >
              {dict.modalClose}
            </button>
          </div>
        }
      >
        {orderNumber && (
          <p className="mb-3 inline-flex items-center rounded-full bg-brand-50 px-3.5 py-1 font-mono text-sm font-bold text-brand-900 dark:bg-brand-950 dark:text-sky-300">
            #{orderNumber}
          </p>
        )}

        <p>{dict.modalMessage}</p>

        {/* Unique Tracking Code Card */}
        {trackingCode && (
          <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50/70 p-3.5 dark:border-brand-800 dark:bg-brand-950/50">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-sky-300">
              {dict.trackingCodeLabel}
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <code
                dir="ltr"
                className="rounded-lg border border-brand-200 bg-white px-3 py-1.5 font-mono text-base font-bold tracking-wider text-brand-950 select-all dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {trackingCode}
              </code>
              <button
                type="button"
                onClick={handleCopyTracking}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors',
                  copiedTracking
                    ? 'bg-emerald-600'
                    : 'bg-brand-900 hover:bg-brand-800 dark:bg-brand-600'
                )}
              >
                {copiedTracking ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>{dict.copiedTrackingCode}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{dict.copyTrackingCode}</span>
                  </>
                )}
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
              {dict.guestTrackingHint}
            </p>
          </div>
        )}

        {submittedMethod === 'bank_transfer' && (
          <div className="mt-4 space-y-3">
            <p className="text-sm font-medium text-brand-900 dark:text-sky-200">
              {dict.modalBankTransferNote}
            </p>
            <BankRibBox
              compact
              beneficiaryLabel={dict.payment.bankTransfer.beneficiaryLabel}
              ribLabel={dict.payment.bankTransfer.ribLabel}
              copyLabel={dict.payment.bankTransfer.copyRib}
              copiedLabel={dict.payment.bankTransfer.copiedRib}
              sendReceiptLabel={dict.payment.bankTransfer.sendReceiptWhatsapp}
              whatsappMessage={
                orderNumber
                  ? `${dict.payment.bankTransfer.whatsappPrefill} (#${orderNumber})`
                  : dict.payment.bankTransfer.whatsappPrefill
              }
            />
          </div>
        )}
      </Dialog>
    </div>
  );
}
