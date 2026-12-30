'use client';

import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuantityStepperProps {
  quantity: number;
  min?: number;
  max?: number;
  onIncrement: () => void;
  onDecrement: () => void;
  size?: 'sm' | 'md';
  className?: string;
}

export default function QuantityStepper({
  quantity,
  min = 0,
  max = 20,
  onIncrement,
  onDecrement,
  size = 'sm',
  className,
}: QuantityStepperProps) {
  const isSm = size === 'sm';

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border border-slate-300 bg-white transition-colors hover:border-brand-900 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-sky-400',
        isSm ? 'h-8 px-1.5' : 'h-11 px-2',
        className
      )}
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={quantity <= min}
        aria-label="Decrease quantity"
        className={cn(
          'flex items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-brand-900 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white focus-ring',
          isSm ? 'h-6 w-6' : 'h-8 w-8'
        )}
      >
        <Minus className={isSm ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </button>

      <span
        className={cn(
          'min-w-[2rem] text-center font-semibold text-brand-900 tabular-nums dark:text-slate-100',
          isSm ? 'text-sm' : 'text-base'
        )}
      >
        {quantity}
      </span>

      <button
        type="button"
        onClick={onIncrement}
        disabled={quantity >= max}
        aria-label="Increase quantity"
        className={cn(
          'flex items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-brand-900 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white focus-ring',
          isSm ? 'h-6 w-6' : 'h-8 w-8'
        )}
      >
        <Plus className={isSm ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </button>
    </div>
  );
}
