'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

const THEME_KEY = 'kapsy-theme';

interface ThemeToggleProps {
  variant?: 'light' | 'dark' | 'sidebar';
  className?: string;
  label?: string;
}

export default function ThemeToggle({
  variant = 'light',
  className,
  label = 'Toggle dark mode',
}: ThemeToggleProps) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggle = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
    try {
      window.localStorage.setItem(THEME_KEY, nextDark ? 'dark' : 'light');
    } catch {
      // ignore storage restrictions
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex items-center justify-center rounded-full p-2 transition-colors focus-ring',
        variant === 'sidebar'
          ? 'text-white/80 hover:bg-white/10 hover:text-white'
          : variant === 'dark'
            ? 'text-white/90 hover:bg-white/15'
            : 'text-brand-900 hover:bg-brand-50 dark:text-sky-300 dark:hover:bg-slate-800',
        className
      )}
    >
      {mounted ? (
        isDark ? (
          <Sun className="h-5 w-5" />
        ) : (
          <Moon className="h-5 w-5" />
        )
      ) : (
        <Moon className="h-5 w-5 opacity-70" />
      )}
    </button>
  );
}
