'use client';

import {Moon, Sun} from 'lucide-react';
import {useEffect, useState} from 'react';
import {cn} from '@/lib/cn';
import {useThemeStore} from '@/lib/theme-store';

export function ThemeToggle({
  className,
  size = 'default',
}: {
  className?: string;
  size?: 'default' | 'compact';
}) {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isLight = mounted && theme === 'light';
  const label = isLight
    ? 'حالت تیره / Dark mode'
    : 'حالت روشن / Light mode';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn('icon-btn', size === 'default' ? '!size-9' : '!size-8', className)}
    >
      {isLight ? (
        <Moon className="size-[15px]" />
      ) : (
        <Sun className="size-[16px]" />
      )}
    </button>
  );
}
