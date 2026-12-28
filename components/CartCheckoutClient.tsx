'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  Landmark,
  Loader2,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { selectCartTotal, useCartStore } from '@/store/cartStore';
import { submitOrder } from '@/lib/supabase';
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
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationOpen, setConfirmationOpen] = useState(false);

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

  const handleCloseConfirmation = () => {
    setConfirmationOpen(false);
    router.push(`/${locale}/products`);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-12 lg:px-10 lg:py-14">
      <header className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-brand-900 sm:text-4xl">
          {dict.pageTitle}
        </h1>
        <p className="mt-1.5 text-base text-slate-600">{dict.pageSubtitle}</p>
      </header>

      {!hasHydrated ? (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />
            <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />
            <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
          </div>
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100 lg:col-span-5" />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-900">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-brand-900">{dict.emptyTitle}</h2>
          <p className="mt-2 max-w-md text-base text-slate-500">{dict.emptyDesc}</p>
          <Link
            href={`/${locale}/products`}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-900 px-7 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:bg-brand-800 hover:shadow-md focus-ring"
          >
            <span>{dict.browseProducts}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Payment Method + Procedure & Cart Items */}
          <div className="space-y-8 lg:col-span-7">
            {/* Payment Method & Procedure Section */}
            <section
              aria-labelledby="payment-method-heading"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <h2
                id="payment-method-heading"
                className="text-xl font-bold text-brand-900 sm:text-2xl"
              >
                {dict.payment.sectionTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{dict.payment.sectionSubtitle}</p>

              {/* Radio Cards */}
              <div
                role="radiogroup"
                aria-labelledby="payment-method-heading"
                className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {/* Cash on Delivery Option */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === 'cod'}
                  onClick={() => setPaymentMethod('cod')}
                  className={cn(
                    'flex items-start gap-3.5 rounded-xl border-2 p-4 text-start transition-all focus-ring',
                    paymentMethod === 'cod'
                      ? 'border-brand-900 bg-brand-50/50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                      paymentMethod === 'cod' ? 'border-brand-900' : 'border-slate-300'
                    )}
                  >
                    {paymentMethod === 'cod' && (
                      <span className="h-2.5 w-2.5 rounded-full bg-brand-900" />
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <Banknote className="h-4 w-4 text-emerald-600" />
                      <span className="text-sm font-bold text-brand-900 sm:text-base">
                        {dict.payment.cod.title}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {dict.payment.cod.badge}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-xs leading-relaxed text-slate-600">
                      {dict.payment.cod.description}
                    </span>
                  </span>
                </button>

                {/* Bank Transfer (Virement) Option */}
                <button
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === 'bank_transfer'}
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={cn(
                    'flex items-start gap-3.5 rounded-xl border-2 p-4 text-start transition-all focus-ring',
                    paymentMethod === 'bank_transfer'
                      ? 'border-brand-900 bg-brand-50/50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                      paymentMethod === 'bank_transfer' ? 'border-brand-900' : 'border-slate-300'
                    )}
                  >
                    {paymentMethod === 'bank_transfer' && (
                      <span className="h-2.5 w-2.5 rounded-full bg-brand-900" />
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <Landmark className="h-4 w-4 text-brand-700" />
                      <span className="text-sm font-bold text-brand-900 sm:text-base">
                        {dict.payment.bankTransfer.title}
                      </span>
                      <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-900">
                        {dict.payment.bankTransfer.badge}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-xs leading-relaxed text-slate-600">
                      {dict.payment.bankTransfer.description}
                    </span>
                  </span>
                </button>
              </div>

              {/* Procedure Steps for Active Payment Method */}
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
                <p className="text-sm font-bold text-brand-900">{dict.payment.procedureHeading}</p>
                <ol className="mt-3 space-y-2.5">
                  {activePayment.steps.map((step, index) => (
                    <li key={index} className="flex items-start gap-3 text-sm text-slate-700">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-900 text-xs font-bold text-white">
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
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900 hover:underline"
                >
                  <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                  <span>{dict.continueShopping}</span>
                </Link>
                <button
                  type="button"
                  onClick={clearCart}
                  className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-slate-500 transition-colors hover:text-red-600 focus-ring"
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
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-brand-900">{dict.formTitle}</h2>
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold',
                    paymentMethod === 'cod'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-brand-50 text-brand-900'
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

              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-fullname"
                      className="block text-sm font-semibold text-brand-900"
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
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-900/15"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-sm font-semibold text-brand-900"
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
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 rtl:text-right focus:border-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-900/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-sm font-semibold text-brand-900"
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
                      'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-900/15',
                      city ? 'text-slate-900' : 'text-slate-400'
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
                    className="block text-sm font-semibold text-brand-900"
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
                    className="mt-1.5 w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-900/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-comment"
                    className="block text-sm font-semibold text-brand-900"
                  >
                    {dict.comment}
                  </label>
                  <textarea
                    id="checkout-comment"
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={dict.commentPlaceholder}
                    className="mt-1.5 w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-900/15"
                  />
                </div>
              </div>

              {/* Free Shipping Progress */}
              <div
                className={cn(
                  'mt-5 rounded-xl p-3.5 text-xs',
                  isFreeShipping
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border border-brand-100 bg-brand-50/70 text-brand-900'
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
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/80">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-300',
                      isFreeShipping ? 'bg-emerald-600' : 'bg-brand-900'
                    )}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Totals */}
              <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>{dict.payment.selectedLabel}</span>
                  <span className="font-semibold text-brand-900">{activePayment.title}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{dict.subtotal}</span>
                  <span>{formatPrice(subtotal, locale)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{dict.shipping}</span>
                  {isFreeShipping ? (
                    <span className="font-semibold text-emerald-600">{dict.shippingFree}</span>
                  ) : (
                    <span className="font-semibold text-brand-900">
                      {formatPrice(shipping, locale)}
                    </span>
                  )}
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 text-lg font-bold text-brand-900">
                  <span>{dict.total}</span>
                  <span>{formatPrice(total, locale)}</span>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-900 px-6 py-3.5 text-base font-bold text-white shadow-md transition-all hover:bg-brand-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 focus-ring"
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
          <button
            type="button"
            onClick={handleCloseConfirmation}
            className="rounded-full bg-brand-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800 focus-ring"
          >
            {dict.modalClose}
          </button>
        }
      >
        {orderNumber && (
          <p className="mb-3 inline-flex items-center rounded-full bg-brand-50 px-3.5 py-1 font-mono text-sm font-bold text-brand-900">
            #{orderNumber}
          </p>
        )}
        <p>{dict.modalMessage}</p>
        {submittedMethod === 'bank_transfer' && (
          <div className="mt-4 space-y-3">
            <p className="text-sm font-medium text-brand-900">{dict.modalBankTransferNote}</p>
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
