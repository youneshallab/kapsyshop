'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle2, Instagram, Loader2 } from 'lucide-react';
import { subscribeToNewsletter } from '@/lib/supabase';
import { SITE_CONFIG } from '@/lib/constants';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import { cn } from '@/lib/utils';
import Dialog from './Dialog';
import KapsyLogo from './KapsyLogo';

interface FooterProps {
  locale: Locale;
  dict: Dictionary['footer'];
  infoNav: Dictionary['infoNav'];
  shopLabel: string;
  trackLabel: string;
  accountLabel: string;
}

const INSTAGRAM_PREVIEWS = ['/is1.jpg', '/is2.jpg', '/is3.jpg'];

export default function Footer({
  locale,
  dict,
  infoNav,
  shopLabel,
  trackLabel,
  accountLabel,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % INSTAGRAM_PREVIEWS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSubmitting(true);
    setError(null);
    try {
      await subscribeToNewsletter(email);
      setEmail('');
      setModalOpen(true);
    } catch (err) {
      console.error('[footer] Newsletter subscription failed:', err);
      setError(dict.newsletterError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="mt-16 w-full bg-white dark:bg-slate-950">
      {/* Decorative Wave Transition */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="block h-12 w-full translate-y-px sm:h-20 lg:h-24"
        aria-hidden="true"
      >
        <path
          className="fill-[#1E3A8A] dark:fill-slate-900"
          d="M0,96L80,106.7C160,117,320,139,480,128C640,117,800,75,960,69.3C1120,64,1280,96,1360,112L1440,128L1440,160L0,160Z"
        />
      </svg>

      <div className="bg-brand-900 text-white dark:bg-slate-900">
        <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-10 sm:px-6 lg:px-10 lg:pt-14">
          {/* Top Grid */}
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            {/* Brand & Instagram Card */}
            <div className="md:col-span-5 lg:col-span-5">
              <Link
                href={`/${locale}`}
                aria-label={SITE_CONFIG.brandName}
                className="inline-block rounded-lg focus-ring"
              >
                <KapsyLogo variant="dark" size="md" />
              </Link>

              <a
                href={SITE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-5 flex w-full items-center gap-4 rounded-2xl bg-white p-3 text-brand-900 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-sky-50 sm:max-w-xs focus-ring"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                  {INSTAGRAM_PREVIEWS.map((src, idx) => (
                    <Image
                      key={src}
                      src={src}
                      alt={`${SITE_CONFIG.instagramHandle} preview ${idx + 1}`}
                      fill
                      sizes="64px"
                      className={cn(
                        'object-cover transition-opacity duration-700',
                        idx === activeSlide ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Instagram className="h-3.5 w-3.5 text-pink-600" />
                    <span>{dict.followInstagram}</span>
                  </p>
                  <p className="truncate text-lg font-bold text-brand-900 group-hover:text-sky-700">
                    {SITE_CONFIG.instagramHandle}
                  </p>
                </div>
              </a>
            </div>

            {/* Brand & Info Link Columns (2-col on mobile, separate cols on md+) */}
            <div className="grid grid-cols-2 gap-8 md:contents">
              {/* Brand Links */}
              <div className="md:col-span-3 lg:col-span-2">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-sky-300">
                  {dict.brandHeading}
                </h3>
                <ul className="mt-4 space-y-2.5 text-base font-semibold">
                  <li>
                    <Link
                      href={`/${locale}/products`}
                      className="text-white/90 transition-colors hover:text-sky-300"
                    >
                      {shopLabel}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/${locale}/track`}
                      className="text-white/90 transition-colors hover:text-sky-300"
                    >
                      {trackLabel}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/${locale}/account`}
                      className="text-white/90 transition-colors hover:text-sky-300"
                    >
                      {accountLabel}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/${locale}/about`}
                      className="text-white/90 transition-colors hover:text-sky-300"
                    >
                      {infoNav.about}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/${locale}/contactus`}
                      className="text-white/90 transition-colors hover:text-sky-300"
                    >
                      {infoNav.contactus}
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Info / Policy Links */}
              <div className="md:col-span-4 lg:col-span-2">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-sky-300">
                  {dict.infoHeading}
                </h3>
                <ul className="mt-4 space-y-2.5 text-base font-semibold">
                  <li>
                    <Link
                      href={`/${locale}/privacy`}
                      className="text-white/90 transition-colors hover:text-sky-300"
                    >
                      {infoNav.privacy}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/${locale}/terms`}
                      className="text-white/90 transition-colors hover:text-sky-300"
                    >
                      {infoNav.terms}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/${locale}/shipping`}
                      className="text-white/90 transition-colors hover:text-sky-300"
                    >
                      {infoNav.shipping}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/${locale}/payment`}
                      className="text-white/90 transition-colors hover:text-sky-300"
                    >
                      {infoNav.payment}
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Newsletter */}
            <div className="md:col-span-12 lg:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-sky-300">
                {dict.newsletterHeading}
              </h3>
              <form onSubmit={handleSubmit} className="mt-4">
                <div className="flex items-center overflow-hidden rounded-full border border-white/25 bg-white/10 p-1 focus-within:border-sky-300 focus-within:bg-white/15">
                  <label htmlFor="newsletter-email" className="sr-only">
                    {dict.newsletterHeading}
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={dict.newsletterPlaceholder}
                    className="w-full min-w-0 bg-transparent px-3.5 py-2 text-sm text-white placeholder:text-white/60 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-bold text-brand-900 transition-colors hover:bg-sky-100 disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      dict.newsletterSubmit
                    )}
                  </button>
                </div>
                {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  {dict.newsletterHint}
                </p>
              </form>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-slate-300 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {SITE_CONFIG.brandName}. {dict.rights}
            </p>
            <p>
              {dict.madeBy}{' '}
              <a
                href={SITE_CONFIG.authorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white underline underline-offset-4 hover:text-sky-300"
              >
                {SITE_CONFIG.authorName}
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Newsletter Confirmation Dialog */}
      <Dialog
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={dict.newsletterSuccessTitle}
        titleIcon={<CheckCircle2 className="h-6 w-6 text-emerald-600" />}
        footer={
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="rounded-full bg-brand-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800 focus-ring"
          >
            {dict.close}
          </button>
        }
      >
        <p>{dict.newsletterSuccessMessage}</p>
      </Dialog>
    </footer>
  );
}
