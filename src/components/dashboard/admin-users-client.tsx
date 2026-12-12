'use client';

import {useEffect, useMemo, useState} from 'react';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Mail,
  MoreHorizontal,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  UserCog,
  UserPlus,
  UserX,
  Users,
  X,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {StatusPill} from '@/components/dashboard/dashboard-ui';
import {adminUsers as seedUsers} from '@/data/dashboard';
import {formatDate, formatNumber, pick} from '@/lib/format';
import {cn} from '@/lib/cn';
import {accessToken, apiFetchAuthed} from '@/lib/api';
import {splitDateTime} from '@/lib/api-adapters';
import type {AppLocale} from '@/i18n/routing';

type Role = 'customer' | 'organizer' | 'support' | 'admin';
type UserStatus = 'active' | 'invited' | 'suspended';

interface UserRow {
  id: string;
  name: {fa: string; en: string};
  email: string;
  mobile: string;
  role: Role;
  status: UserStatus;
  orders: number;
  joined: string;
  lastActive: string | null;
  avatar: string | null;
}

const roleKey: Record<Role, string> = {
  customer: 'customerRole',
  organizer: 'organizerRole',
  support: 'supportRole',
  admin: 'adminRole',
};

const statusKey: Record<UserStatus, string> = {
  active: 'active',
  invited: 'invited',
  suspended: 'suspended',
};

const roleTone: Record<Role, string> = {
  customer: 'bg-slate-500/10 text-slate-600',
  organizer: 'bg-rose-500/10 text-rose-600',
  support: 'bg-sky-500/10 text-sky-600',
  admin: 'bg-indigo-500/10 text-indigo-600',
};

function mapApiUser(raw: Record<string, any>): UserRow {
  const apiRole = String(raw.role ?? 'customer');
  const role: Role =
    apiRole === 'admin'
      ? 'admin'
      : apiRole === 'organizer'
        ? 'organizer'
        : apiRole === 'gate_staff' || apiRole === 'support'
          ? 'support'
          : 'customer';
  const fullName = String(raw.full_name ?? '').trim();
  const name = fullName || String(raw.email ?? '') || `User ${raw.id}`;
  return {
    id: String(raw.id),
    name: {fa: name, en: name},
    email: String(raw.email ?? '—'),
    mobile: String(raw.phone ?? '—'),
    role,
    status: raw.is_active === false ? 'suspended' : 'active',
    orders: 0,
    joined: raw.created_at ? splitDateTime(raw.created_at).date : '',
    lastActive: null,
    avatar: raw.avatar_url ?? null,
  };
}

async function fetchAdminUsers(): Promise<UserRow[]> {
  const rows: UserRow[] = [];
  let page = 1;
  for (let guard = 0; guard < 20; guard += 1) {
    const data = await apiFetchAuthed<{
      items: Record<string, any>[];
      pagination: {total_pages: number};
    }>(`/admin/users?page=${page}&limit=50`);
    rows.push(...(data.items ?? []).map(mapApiUser));
    if (page >= (data.pagination?.total_pages ?? 1)) break;
    page += 1;
  }
  return rows;
}

export function AdminUsersClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Admin');
  const isFa = locale === 'fa';

  const [users, setUsers] = useState<UserRow[]>(seedUsers as UserRow[]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | Role>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | UserStatus>('all');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invite, setInvite] = useState({name: '', email: '', role: 'organizer' as Role});
  const [inviteError, setInviteError] = useState('');

  useEffect(() => {
    if (!accessToken()) return;
    let cancelled = false;
    void fetchAdminUsers()
      .then((rows) => {
        if (!cancelled) setUsers(rows);
      })
      .catch(() => {
        // Keep the bundled demo rows when the admin API is unavailable.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      if (roleFilter !== 'all' && user.role !== roleFilter) return false;
      if (statusFilter !== 'all' && user.status !== statusFilter) return false;
      if (!query) return true;
      return `${user.name.fa} ${user.name.en} ${user.email} ${user.mobile}`
        .toLowerCase()
        .includes(query);
    });
  }, [users, search, roleFilter, statusFilter]);

  async function updateRole(id: string, role: Role) {
    const previous = users.find((user) => user.id === id);
    setUsers((current) => current.map((user) => (user.id === id ? {...user, role} : user)));
    if (!accessToken()) {
      toast.success(t('roleUpdated'));
      return;
    }
    try {
      await apiFetchAuthed(`/admin/users/${id}/role`, {
        method: 'PATCH',
        body: {role: role === 'support' ? 'gate_staff' : role},
      });
      toast.success(t('roleUpdated'));
    } catch {
      if (previous) {
        setUsers((current) => current.map((user) => (user.id === id ? previous : user)));
      }
      toast.error(isFa ? 'تغییر نقش انجام نشد.' : 'Could not update the role.');
    }
  }

  async function toggleStatus(user: UserRow) {
    const next: UserStatus = user.status === 'suspended' ? 'active' : 'suspended';
    setUsers((current) => current.map((item) => (item.id === user.id ? {...item, status: next} : item)));
    if (!accessToken()) {
      toast.success(
        next === 'suspended'
          ? isFa ? 'حساب کاربر تعلیق شد.' : 'User account suspended.'
          : isFa ? 'حساب کاربر بازگردانی شد.' : 'User account restored.',
      );
      return;
    }
    try {
      await apiFetchAuthed(`/admin/users/${user.id}/role`, {
        method: 'PATCH',
        body: {is_active: next === 'active'},
      });
      toast.success(
        next === 'suspended'
          ? isFa ? 'حساب کاربر تعلیق شد.' : 'User account suspended.'
          : isFa ? 'حساب کاربر بازگردانی شد.' : 'User account restored.',
      );
    } catch {
      setUsers((current) => current.map((item) => (item.id === user.id ? user : item)));
      toast.error(isFa ? 'تغییر وضعیت انجام نشد.' : 'Could not update the account status.');
    }
  }

  function sendInvite() {
    const email = invite.email.trim().toLowerCase();
    if (!invite.name.trim()) {
      setInviteError(isFa ? 'نام کاربر را وارد کنید.' : 'Enter the user’s name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInviteError(isFa ? 'ایمیل معتبر وارد کنید.' : 'Enter a valid email address.');
      return;
    }
    if (users.some((user) => user.email.toLowerCase() === email)) {
      setInviteError(isFa ? 'این ایمیل قبلاً دعوت شده است.' : 'This email has already been invited.');
      return;
    }
    setUsers((current) => [
      {
        id: `usr-${Date.now()}`,
        name: {fa: invite.name, en: invite.name},
        email,
        mobile: '—',
        role: invite.role,
        status: 'invited',
        orders: 0,
        joined: '2026-12-12',
        lastActive: null,
        avatar: null,
      },
      ...current,
    ]);
    setInvite({name: '', email: '', role: 'organizer'});
    setInviteError('');
    setInviteOpen(false);
    toast.success(t('inviteSuccess'), {description: t('inviteSuccessText')});
  }

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {label: t('usersTitle'), value: formatNumber(users.length, locale), icon: Users, tone: 'bg-indigo-500/10 text-indigo-500'},
          {label: t('active'), value: formatNumber(users.filter((user) => user.status === 'active').length, locale), icon: UserCheck, tone: 'bg-emerald-500/10 text-emerald-500'},
          {label: t('organizerRole'), value: formatNumber(users.filter((user) => user.role === 'organizer').length, locale), icon: UserCog, tone: 'bg-rose-500/10 text-rose-500'},
          {label: t('suspended'), value: formatNumber(users.filter((user) => user.status === 'suspended').length, locale), icon: UserX, tone: 'bg-amber-500/10 text-amber-500'},
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5">
              <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', item.tone)}>
                <Icon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[8px] text-muted-2">{item.label}</p>
                <p className="mt-0.5 text-[13px] font-bold text-ink">{item.value}</p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex flex-col gap-2 border-b border-line p-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-0 flex-1 sm:w-60 sm:flex-none">
              <Search className="absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-2" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('searchUsers')}
                className="admin-input w-full !py-1.5 !ps-8 !text-[10px]"
                aria-label={t('searchUsers')}
              />
            </label>
            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value as 'all' | Role)}
              className="admin-input !py-1.5 !text-[9px]"
              aria-label={t('userRole')}
            >
              <option value="all">{isFa ? 'همه نقش‌ها' : 'All roles'}</option>
              {(['customer', 'organizer', 'support', 'admin'] as const).map((role) => (
                <option key={role} value={role}>{t(roleKey[role])}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as 'all' | UserStatus)}
              className="admin-input !py-1.5 !text-[9px]"
              aria-label={t('userStatus')}
            >
              <option value="all">{isFa ? 'همه وضعیت‌ها' : 'All statuses'}</option>
              {(['active', 'invited', 'suspended'] as const).map((status) => (
                <option key={status} value={status}>{t(statusKey[status])}</option>
              ))}
            </select>
          </div>
          <button type="button" onClick={() => { setInviteError(''); setInviteOpen(true); }} className="btn-base btn-primary !h-8 !px-3 !text-[9px]">
            <UserPlus className="size-3.5" />
            {t('inviteUser')}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table min-w-[940px] !text-[10px]">
            <thead>
              <tr>
                <th>{t('customer')}</th>
                <th>{isFa ? 'موبایل' : 'Mobile'}</th>
                <th>{t('userRole')}</th>
                <th>{t('userStatus')}</th>
                <th>{isFa ? 'سفارش‌ها' : 'Orders'}</th>
                <th>{isFa ? 'عضویت' : 'Joined'}</th>
                <th>{t('lastActive')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="relative size-7 shrink-0 overflow-hidden rounded-full border border-line bg-rose-500/10">
                        {user.avatar ? (
                          <Image src={user.avatar} alt={pick(user.name, locale)} fill className="object-cover" sizes="28px" />
                        ) : (
                          <span className="flex size-full items-center justify-center text-[8px] font-bold text-rose-500">
                            {pick(user.name, locale).slice(0, 2)}
                          </span>
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">{pick(user.name, locale)}</p>
                        <p className="truncate text-[8px] text-muted-2" dir="ltr">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="font-mono text-[9px] text-muted" dir="ltr">{user.mobile}</td>
                  <td>
                    <select
                      value={user.role}
                      onChange={(event) => updateRole(user.id, event.target.value as Role)}
                      className={cn(
                        'rounded-full border-0 px-2 py-1 text-[8px] font-semibold outline-none',
                        roleTone[user.role],
                      )}
                      aria-label={t('userRole')}
                    >
                      {(['customer', 'organizer', 'support', 'admin'] as const).map((role) => (
                        <option key={role} value={role}>{t(roleKey[role])}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <StatusPill label={t(statusKey[user.status])} status={user.status} />
                  </td>
                  <td className="text-muted">{user.orders > 0 ? formatNumber(user.orders, locale) : '—'}</td>
                  <td className="whitespace-nowrap text-muted">{formatDate(user.joined, locale, 'medium')}</td>
                  <td className="whitespace-nowrap text-muted">
                    {user.lastActive ? formatDate(user.lastActive, locale, 'medium') : t('never')}
                  </td>
                  <td className="text-end">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => toggleStatus(user)}
                        className={cn(
                          'h-7 rounded-md border px-2 text-[8px] font-medium transition',
                          user.status === 'suspended'
                            ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/15'
                            : 'border-line text-muted hover:border-rose-500/30 hover:text-rose-500',
                        )}
                      >
                        {user.status === 'suspended' ? t('restore') : t('suspend')}
                      </button>
                      <button
                        type="button"
                        onClick={() => toast.info(isFa ? 'جزئیات کامل کاربر در نسخه نهایی فعال می‌شود.' : 'Full user detail arrives in production.')}
                        className="flex size-7 items-center justify-center rounded-md border border-line text-muted-2 transition hover:text-ink"
                        aria-label={isFa ? 'جزئیات' : 'Details'}
                      >
                        <MoreHorizontal className="size-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="px-4 py-12 text-center text-[10px] text-muted">
            {isFa ? 'کاربری با این فیلترها پیدا نشد.' : 'No users match these filters.'}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3.5 py-2.5 text-[8px] text-muted-2">
          <span>{t('usersCount', {count: formatNumber(filtered.length, locale)})}</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="size-3" />
            {isFa ? 'تغییر نقش فوری اعمال می‌شود' : 'Role changes apply immediately'}
          </span>
        </div>
      </section>

      <Dialog.Root open={inviteOpen} onOpenChange={setInviteOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="fixed inset-x-3 top-1/2 z-[90] mx-auto w-full max-w-md -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <UserPlus className="size-4" />
                </span>
                <div>
                  <Dialog.Title className="text-[13px] font-bold">{t('inviteTitle')}</Dialog.Title>
                  <Dialog.Description className="mt-0.5 text-[9px] leading-4 text-slate-500">{t('inviteSubtitle')}</Dialog.Description>
                </div>
              </div>
              <Dialog.Close asChild>
                <button type="button" className="flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:text-slate-700" aria-label={isFa ? 'بستن' : 'Close'}>
                  <X className="size-3.5" />
                </button>
              </Dialog.Close>
            </div>

            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-700">{isFa ? 'نام کامل' : 'Full name'}</span>
                <input
                  value={invite.name}
                  onChange={(event) => { setInvite({...invite, name: event.target.value}); setInviteError(''); }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-700">{isFa ? 'ایمیل' : 'Email'}</span>
                <div className="relative">
                  <Mail className="absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    value={invite.email}
                    onChange={(event) => { setInvite({...invite, email: event.target.value}); setInviteError(''); }}
                    dir="ltr"
                    placeholder="name@example.com"
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pe-3 ps-8 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                  />
                </div>
              </label>
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('userRole')}</span>
                <select
                  value={invite.role}
                  onChange={(event) => setInvite({...invite, role: event.target.value as Role})}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                >
                  {(['customer', 'organizer', 'support', 'admin'] as const).map((role) => (
                    <option key={role} value={role}>{t(roleKey[role])}</option>
                  ))}
                </select>
              </label>
              {inviteError && <p className="rounded-md bg-rose-50 px-2.5 py-1.5 text-[9px] text-rose-600">{inviteError}</p>}
              <div className="flex items-start gap-1.5 rounded-lg bg-slate-50 px-2.5 py-2 text-[8px] leading-4 text-slate-500">
                <Plus className="mt-0.5 size-3.5 shrink-0" />
                {isFa
                  ? 'دعوت‌نامه شامل لینک ورود یک‌بارمصرف است و پس از ۷۲ ساعت منقضی می‌شود.'
                  : 'The invite includes a one-time sign-in link that expires after 72 hours.'}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <Dialog.Close asChild>
                <button type="button" className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-medium text-slate-600 hover:bg-slate-50">
                  {isFa ? 'انصراف' : 'Cancel'}
                </button>
              </Dialog.Close>
              <button type="button" onClick={sendInvite} className="btn-base btn-primary !h-8 !px-3 !text-[9px]">
                <UserPlus className="size-3.5" />
                {t('sendInvite')}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
