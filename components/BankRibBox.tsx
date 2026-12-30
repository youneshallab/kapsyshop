'use client';

import { useState } from 'react';
import { Check, Copy, Landmark, MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface BankRibBoxProps {
  beneficiaryLabel: string;
  ribLabel: string;
  copyLabel: string;
  copiedLabel: string;
  sendReceiptLabel?: string;
  whatsappMessage?: string;
  compact?: boolean;
  className?: string;
}

export default function BankRibBox({
  beneficiaryLabel,
  ribLabel,
  copyLabel,
  copiedLabel,
  sendReceiptLabel,
  whatsappMessage,
  compact = false,
  className,
}: BankRibBoxProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.bankRib);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = SITE_CONFIG.bankRib;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const whatsappHref = whatsappMessage
    ? `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`
    : `https://wa.me/${SITE_CONFIG.whatsappNumber}`;

  return (
    <div
      className={cn(
        'rounded-xl border border-brand-200 bg-brand-50/70 dark:border-brand-800/70 dark:bg-brand-950/50',
        compact ? 'p-3.5' : 'p-4 sm:p-5',
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5 font-semibold text-brand-900 dark:text-sky-200">
          <Landmark className="h-4 w-4 text-brand-700 dark:text-sky-400" />
          <span>
            {beneficiaryLabel}: {SITE_CONFIG.bankBeneficiary}
          </span>
        </span>
        <span className="font-semibold uppercase tracking-wider text-brand-700 dark:text-sky-300">
          {ribLabel}
        </span>
      </div>

      <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <code
          dir="ltr"
          className="block break-all rounded-lg border border-brand-200/80 bg-white px-3 py-2 font-mono text-sm font-bold tracking-wider text-brand-950 select-all dark:border-slate-700 dark:bg-slate-900 dark:text-sky-100 sm:text-base"
        >
          {SITE_CONFIG.bankRib}
        </code>

        <button
          type="button"
          onClick={handleCopy}
          className={cn(
            'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all focus-ring',
            copied
              ? 'bg-emerald-600 text-white'
              : 'bg-brand-900 text-white hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-500'
          )}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>{copiedLabel}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>{copyLabel}</span>
            </>
          )}
        </button>
      </div>

      {sendReceiptLabel && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 transition-colors hover:text-emerald-800 hover:underline dark:text-emerald-400 dark:hover:text-emerald-300"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span>{sendReceiptLabel}</span>
        </a>
      )}
    </div>
  );
}
