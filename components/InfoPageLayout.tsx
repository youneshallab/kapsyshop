import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { INFO_NAV_SLUGS, type InfoPageSlug } from '@/lib/constants';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Locale } from '@/lib/i18n/config';
import { cn } from '@/lib/utils';
import ContactLinks from './ContactLinks';
import BankRibBox from './BankRibBox';

interface InfoPageLayoutProps {
  locale: Locale;
  activeSlug: InfoPageSlug;
  dict: Dictionary;
}

export default function InfoPageLayout({ locale, activeSlug, dict }: InfoPageLayoutProps) {
  const page = dict.infoPages[activeSlug];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-12 lg:px-10 lg:py-16">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Mobile Horizontal Tabs + Desktop Sticky Sidebar */}
        <aside className="lg:col-span-4">
          <nav aria-label="Information pages" className="lg:sticky lg:top-28">
            <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0">
              {INFO_NAV_SLUGS.map((slug) => {
                const isActive = slug === activeSlug;
                return (
                  <li key={slug} className="shrink-0">
                    <Link
                      href={`/${locale}/${slug}`}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all lg:rounded-xl lg:px-4 lg:py-3 lg:text-lg',
                        isActive
                          ? 'bg-brand-900 text-white shadow-sm dark:bg-brand-600'
                          : 'bg-slate-100 text-brand-900 hover:bg-brand-50 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 lg:bg-transparent lg:dark:bg-transparent'
                      )}
                    >
                      <ChevronRight
                        className={cn(
                          'hidden h-5 w-5 transition-transform rtl:rotate-180 lg:block',
                          isActive
                            ? 'ltr:translate-x-0.5 rtl:-translate-x-0.5 text-sky-300'
                            : 'text-slate-400'
                        )}
                      />
                      <span>{dict.infoNav[slug]}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Main Content */}
        <article className="lg:col-span-8">
          <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
            <h1 className="text-3xl font-bold tracking-tight text-brand-900 dark:text-white sm:text-4xl">
              {page.title}
            </h1>
          </header>

          <div className="mt-8 space-y-8">
            {page.sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="text-xl font-bold text-brand-900 dark:text-sky-200 sm:text-2xl">
                  {section.heading}
                </h2>

                {section.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-base leading-relaxed text-slate-700 dark:text-slate-300 sm:text-lg"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.bullets && (
                  <ul className="list-disc space-y-1.5 ps-6 text-base text-slate-700 dark:text-slate-300 sm:text-lg">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}

                {section.afterBullets && (
                  <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300 sm:text-lg">
                    {section.afterBullets}
                  </p>
                )}

                {section.showBankRib && (
                  <BankRibBox
                    className="mt-4"
                    beneficiaryLabel={dict.cart.payment.bankTransfer.beneficiaryLabel}
                    ribLabel={dict.cart.payment.bankTransfer.ribLabel}
                    copyLabel={dict.cart.payment.bankTransfer.copyRib}
                    copiedLabel={dict.cart.payment.bankTransfer.copiedRib}
                    sendReceiptLabel={dict.cart.payment.bankTransfer.sendReceiptWhatsapp}
                    whatsappMessage={dict.cart.payment.bankTransfer.whatsappPrefill}
                  />
                )}

                {section.showContactLinks && (
                  <ContactLinks includeSocial={activeSlug === 'contactus'} />
                )}
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
