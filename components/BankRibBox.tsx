'use client';

import { Landmark, MessageCircle, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface BankTransferWhatsAppBoxProps {
  title: string;
  description: string;
  ctaLabel: string;
  whatsappMessage?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Privacy-safe bank transfer handoff: never displays the Kapsy RIB publicly.
 * Directs the customer to Kapsy WhatsApp where an agent sends the official RIB document.
 */
export default function BankRibBox({
  title,
  description,
  ctaLabel,
  whatsappMessage,
  compact = false,
  className,
}: BankTransferWhatsAppBoxProps) {
  const whatsappHref = whatsappMessage
    ? `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`
    : `https://wa.me/${SITE_CONFIG.whatsappNumber}`;

  return (
    <div
      className={cn(
        'rounded-xl border border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/35',
        compact ? 'p-3.5' : 'p-4 sm:p-5',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <Landmark className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-bold text-emerald-950 dark:text-emerald-200">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{title}</span>
          </p>
          <p className="mt-1 text-xs leading-relaxed text-emerald-900/85 dark:text-emerald-200/80">
            {description}
          </p>
        </div>
      </div>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-emerald-700 focus-ring sm:text-sm"
      >
        <MessageCircle className="h-4 w-4 shrink-0" />
        <span>{ctaLabel}</span>
      </a>
    </div>
  );
}
