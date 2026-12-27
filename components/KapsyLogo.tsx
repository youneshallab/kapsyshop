'use client';

import { cn } from '@/lib/utils';

interface KapsyLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  className?: string;
}

const LETTERS = ['K', 'A', 'P', 'S', 'Y'] as const;

export default function KapsyLogo({
  variant = 'light',
  size = 'sm',
  className,
}: KapsyLogoProps) {
  const isDark = variant === 'dark';
  const isMd = size === 'md';

  return (
    <span
      dir="ltr"
      style={{ fontFamily: 'var(--font-cinzel), Georgia, serif' }}
      className={cn(
        'kapsy-wordmark group inline-flex items-baseline overflow-hidden py-1 font-semibold uppercase select-none',
        isMd
          ? 'gap-[0.24em] text-3xl sm:text-4xl'
          : 'gap-[0.22em] text-2xl sm:text-[1.75rem]',
        className
      )}
    >
      {LETTERS.map((letter, idx) => (
        <span
          key={letter}
          style={{ animationDelay: `${idx * 65}ms` }}
          className="kapsy-reveal inline-block"
        >
          <span
            style={{ transitionDelay: `${idx * 45}ms` }}
            className={cn(
              'kapsy-letter inline-block bg-clip-text text-transparent group-hover:-translate-y-[3.5px]',
              isDark ? 'kapsy-letter-dark' : 'kapsy-letter-light'
            )}
          >
            {letter}
          </span>
        </span>
      ))}
    </span>
  );
}
