'use client';

import {useState} from 'react';
import {Check, Plus} from 'lucide-react';
import {useLocale} from 'next-intl';
import {toast} from 'sonner';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

export function FollowButton({name}: {name: string}) {
  const locale = useLocale() as AppLocale;
  const [following, setFollowing] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        setFollowing((value) => !value);
        toast.success(
          following
            ? locale === 'fa'
              ? `دیگر ${name} را دنبال نمی‌کنید`
              : `Unfollowed ${name}`
            : locale === 'fa'
              ? `اکنون ${name} را دنبال می‌کنید`
              : `Now following ${name}`,
        );
      }}
      className={cn(
        'btn-base !h-10 !text-[11px]',
        following ? 'btn-outline' : 'btn-primary',
      )}
    >
      {following ? <Check className="size-4" /> : <Plus className="size-4" />}
      {following
        ? locale === 'fa'
          ? 'دنبال می‌کنید'
          : 'Following'
        : locale === 'fa'
          ? 'دنبال کردن'
          : 'Follow'}
    </button>
  );
}
