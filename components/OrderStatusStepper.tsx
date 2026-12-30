'use client';

import { Check, CheckCircle2, Clock, PackageCheck, Truck, XCircle } from 'lucide-react';
import type { OrderStatus } from '@/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import { cn } from '@/lib/utils';

interface OrderStatusStepperProps {
  status: OrderStatus;
  labels: Dictionary['track']['statuses'];
}

const STEPS: Array<{ key: Exclude<OrderStatus, 'cancelled'>; icon: typeof Clock }> = [
  { key: 'new', icon: Clock },
  { key: 'confirmed', icon: CheckCircle2 },
  { key: 'shipped', icon: Truck },
  { key: 'delivered', icon: PackageCheck },
];

export default function OrderStatusStepper({ status, labels }: OrderStatusStepperProps) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
        <XCircle className="h-5 w-5 shrink-0" />
        <span>{labels.cancelled}</span>
      </div>
    );
  }

  const activeIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <ol className="grid grid-cols-4 gap-2 sm:gap-3">
      {STEPS.map((step, idx) => {
        const Icon = step.icon;
        const done = idx < activeIdx;
        const current = idx === activeIdx;

        return (
          <li key={step.key} className="relative flex flex-col items-center text-center">
            {idx < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute start-1/2 top-4 h-0.5 w-full',
                  done
                    ? 'bg-emerald-500'
                    : 'bg-slate-200 dark:bg-slate-800'
                )}
              />
            )}

            <span
              className={cn(
                'relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all sm:h-9 sm:w-9',
                done
                  ? 'border-emerald-500 bg-emerald-500 text-white'
                  : current
                    ? 'border-brand-900 bg-brand-900 text-white shadow-sm ring-4 ring-brand-900/15 dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950 dark:ring-sky-400/20'
                    : 'border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500'
              )}
            >
              {done ? <Check className="h-4 w-4 stroke-[3]" /> : <Icon className="h-4 w-4" />}
            </span>

            <span
              className={cn(
                'mt-2 text-[11px] font-semibold leading-tight sm:text-xs',
                done || current
                  ? 'text-brand-900 dark:text-white'
                  : 'text-slate-400 dark:text-slate-500'
              )}
            >
              {labels[step.key]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
