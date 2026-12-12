'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {Check, ChevronDown, MapPin} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useLocale} from 'next-intl';
import {useRouter} from 'next/navigation';
import {toast} from 'sonner';
import {cities} from '@/data/catalog';
import {pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {CityKey} from '@/lib/types';

export function CityMenu({className}: {className?: string}) {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const [city, setCity] = useState<CityKey>('tehran');

  useEffect(() => {
    const saved = window.localStorage.getItem('melotik-city') as CityKey | null;
    if (saved && cities.some((item) => item.key === saved)) setCity(saved);
  }, []);

  function choose(next: CityKey) {
    setCity(next);
    window.localStorage.setItem('melotik-city', next);
    const item = cities.find((candidate) => candidate.key === next);
    toast.success(
      locale === 'fa'
        ? `شهر شما به ${item?.name[locale]} تغییر کرد`
        : `Your city is set to ${item?.name[locale]}`,
    );
    router.push(`/${locale}/events?city=${next}`);
  }

  const active = cities.find((item) => item.key === city) ?? cities[0];

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className={`flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-[11px] font-medium text-muted transition hover:border-white/20 hover:text-ink ${className ?? ''}`}
        >
          <MapPin className="size-3.5 text-rose-300" />
          <span>{pick(active.name, locale)}</span>
          <ChevronDown className="size-3 opacity-60" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="mk-portal z-[70] w-48 rounded-xl border border-white/10 bg-[#151519] p-1.5 shadow-float data-[state=open]:animate-slide-down"
        >
          <DropdownMenu.Label className="px-2.5 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
            {locale === 'fa' ? 'انتخاب شهر' : 'Choose city'}
          </DropdownMenu.Label>
          {cities.map((item) => (
            <DropdownMenu.Item
              key={item.key}
              onSelect={() => choose(item.key)}
              className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs text-zinc-300 outline-none transition data-[highlighted]:bg-white/[.07] data-[highlighted]:text-white"
            >
              {pick(item.name, locale)}
              {item.key === city && <Check className="size-3.5 text-rose-400" />}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
