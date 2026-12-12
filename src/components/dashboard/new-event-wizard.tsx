'use client';

import {useMemo, useState} from 'react';
import Image from 'next/image';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Armchair,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock3,
  FileCheck2,
  Film,
  ImageUp,
  Info,
  LayoutTemplate,
  MapPin,
  Music2,
  PartyPopper,
  Plus,
  Save,
  Sparkles,
  Theater,
  Ticket,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {Link} from '@/i18n/navigation';
import {cities, categories, venues} from '@/data/catalog';
import {organizerEvents} from '@/data/dashboard';
import {formatDate, formatNumber, formatToman, pick, toEnglishDigits} from '@/lib/format';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

const steps = [
  {key: 'stepBasics', icon: Sparkles},
  {key: 'stepSchedule', icon: CalendarDays},
  {key: 'stepTickets', icon: Ticket},
  {key: 'stepSeating', icon: Armchair},
  {key: 'stepReview', icon: BadgeCheck},
] as const;

const coverOptions = [
  '/images/hero-concert.jpg',
  '/images/poster-naser.jpg',
  '/images/hero-theater.jpg',
  '/images/hero-cinema.jpg',
  '/images/poster-festival.jpg',
  '/images/hero-vip.jpg',
];

const templateOptions = [
  {key: 'templateCinema', icon: Film, arrangement: 'cinema', seats: 8, rows: 7, color: 'sky'},
  {key: 'templateConcert', icon: Music2, arrangement: 'concert', seats: 12, rows: 6, color: 'rose'},
  {key: 'templateTheater', icon: Theater, arrangement: 'theater', seats: 10, rows: 8, color: 'violet'},
  {key: 'templateGeneral', icon: PartyPopper, arrangement: 'general', seats: 0, rows: 0, color: 'amber'},
] as const;

type TemplateKey = (typeof templateOptions)[number]['key'];

interface BasicsState {
  titleFa: string;
  titleEn: string;
  category: string;
  descriptionFa: string;
  descriptionEn: string;
  image: string;
  age: string;
  duration: string;
  tags: string;
}

interface ShowtimeRow {
  id: number;
  date: string;
  time: string;
}

interface ScheduleState {
  venueSlug: string;
  city: string;
  showtimes: ShowtimeRow[];
  seatingMode: 'seated' | 'general' | 'hybrid';
}

interface TierRow {
  id: number;
  name: string;
  price: string;
  capacity: string;
  perks: string;
}

let rowSequence = 100;
function nextRowId() {
  rowSequence += 1;
  return rowSequence;
}

export function NewEventWizard({editSlug}: {editSlug?: string}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Organizer');
  const isFa = locale === 'fa';
  const editing = useMemo(
    () => (editSlug ? organizerEvents.find((event) => event.slug === editSlug) : undefined),
    [editSlug],
  );

  const initialVenue = useMemo(() => {
    if (!editing) return venues[0].slug;
    return venues.find((venue) => venue.name.en === editing.venue.en)?.slug ?? venues[0].slug;
  }, [editing]);

  const [step, setStep] = useState(0);
  const [result, setResult] = useState<'submitted' | 'draft' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [agreed, setAgreed] = useState(false);
  const [template, setTemplate] = useState<TemplateKey>('templateConcert');

  const [basics, setBasics] = useState<BasicsState>({
    titleFa: editing?.title.fa ?? '',
    titleEn: editing?.title.en ?? '',
    category: 'concert',
    descriptionFa: '',
    descriptionEn: '',
    image: editing?.image ?? coverOptions[0],
    age: '12',
    duration: '120',
    tags: '',
  });

  const [schedule, setSchedule] = useState<ScheduleState>({
    venueSlug: initialVenue,
    city: editing?.city ?? 'tehran',
    showtimes: [{id: 1, date: editing?.date ?? '2027-01-15', time: '21:00'}],
    seatingMode: 'seated',
  });

  const [tiers, setTiers] = useState<TierRow[]>([
    {id: 1, name: isFa ? 'رده عادی' : 'Regular', price: '850000', capacity: '400', perks: isFa ? 'ورود اصلی' : 'Main entrance'},
    {id: 2, name: isFa ? 'بلیت ویژه' : 'VIP', price: '1450000', capacity: '120', perks: isFa ? 'ورودی اختصاصی' : 'Dedicated entrance'},
  ]);

  const selectedVenue = venues.find((venue) => venue.slug === schedule.venueSlug) ?? venues[0];
  const selectedCategory = categories.find((category) => category.category === basics.category) ?? categories[1];
  const totalCapacity = tiers.reduce((sum, tier) => sum + (Number(toEnglishDigits(tier.capacity)) || 0), 0);
  const potentialRevenue = tiers.reduce(
    (sum, tier) => sum + (Number(toEnglishDigits(tier.price)) || 0) * (Number(toEnglishDigits(tier.capacity)) || 0),
    0,
  );

  function validateStep(current: number): string[] {
    const issues: string[] = [];
    if (current === 0) {
      if (!basics.titleFa.trim()) issues.push(isFa ? 'عنوان فارسی رویداد را وارد کنید.' : 'Enter the Persian event title.');
      if (!basics.titleEn.trim()) issues.push(isFa ? 'عنوان انگلیسی رویداد را وارد کنید.' : 'Enter the English event title.');
      if (!basics.descriptionFa.trim()) issues.push(isFa ? 'توضیحات فارسی را بنویسید.' : 'Write the Persian description.');
      if (!basics.descriptionEn.trim()) issues.push(isFa ? 'توضیحات انگلیسی را بنویسید.' : 'Write the English description.');
    }
    if (current === 1) {
      if (!schedule.venueSlug) issues.push(isFa ? 'سالن را انتخاب کنید.' : 'Select a venue.');
      if (schedule.showtimes.length === 0) issues.push(isFa ? 'حداقل یک سانس اضافه کنید.' : 'Add at least one showtime.');
      schedule.showtimes.forEach((showtime, index) => {
        if (!showtime.date || !showtime.time) {
          issues.push(
            isFa
              ? `تاریخ و ساعت سانس ${index + 1} را کامل کنید.`
              : `Complete the date and time for showtime ${index + 1}.`,
          );
        }
      });
    }
    if (current === 2) {
      if (tiers.length === 0) issues.push(isFa ? 'حداقل یک رده بلیت بسازید.' : 'Create at least one ticket tier.');
      tiers.forEach((tier, index) => {
        if (!tier.name.trim()) {
          issues.push(isFa ? `نام رده ${index + 1} را وارد کنید.` : `Name ticket tier ${index + 1}.`);
        }
        if (!Number(toEnglishDigits(tier.price))) {
          issues.push(isFa ? `قیمت رده ${index + 1} را وارد کنید.` : `Enter a price for tier ${index + 1}.`);
        }
        if (!Number(toEnglishDigits(tier.capacity))) {
          issues.push(isFa ? `ظرفیت رده ${index + 1} را وارد کنید.` : `Enter capacity for tier ${index + 1}.`);
        }
      });
    }
    if (current === 4 && !agreed) {
      issues.push(isFa ? 'پذیرش قوانین بلیت‌فروشی الزامی است.' : 'You must accept the ticketing terms.');
    }
    return issues;
  }

  function goNext() {
    const issues = validateStep(step);
    if (issues.length > 0) {
      setErrors(issues);
      return;
    }
    setErrors([]);
    setStep((current) => Math.min(steps.length - 1, current + 1));
  }

  function goBack() {
    setErrors([]);
    setStep((current) => Math.max(0, current - 1));
  }

  function submit(kind: 'submitted' | 'draft') {
    const issues = kind === 'submitted' ? validateStep(4) : validateStep(0);
    if (kind === 'submitted' && !agreed && !issues.includes(isFa ? 'پذیرش قوانین بلیت‌فروشی الزامی است.' : 'You must accept the ticketing terms.')) {
      issues.push(isFa ? 'پذیرش قوانین بلیت‌فروشی الزامی است.' : 'You must accept the ticketing terms.');
    }
    if (issues.length > 0) {
      setErrors(issues);
      toast.error(issues[0]);
      return;
    }
    setErrors([]);
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setResult(kind);
      if (kind === 'submitted') {
        toast.success(t('eventCreated'));
      } else {
        toast.success(t('successDraft'));
      }
    }, 900);
  }

  if (result) {
    return (
      <div className="mx-auto max-w-xl">
        <section className="overflow-hidden rounded-2xl border border-line bg-surface text-center shadow-[0_1px_2px_rgba(15,23,42,.03)]">
          <div className="border-b border-line bg-gradient-to-b from-emerald-500/[.09] to-transparent px-6 pb-7 pt-9">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="size-7" />
            </span>
            <h1 className="mt-4 font-display text-xl font-bold text-ink">
              {result === 'submitted' ? t('successTitle') : t('successDraft')}
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-[10px] leading-5 text-muted">
              {result === 'submitted' ? t('successText') : t('successDraftText')}
            </p>
          </div>
          <div className="px-6 py-5">
            <div className="rounded-xl border border-line bg-surface-2/50 p-3.5 text-start">
              <p className="truncate text-[11px] font-semibold text-ink">
                {pick({fa: basics.titleFa || 'بدون عنوان', en: basics.titleEn || 'Untitled'}, locale)}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[9px] text-muted">
                <MapPin className="size-3" />
                {pick(selectedVenue.name, locale)}
                <span className="text-muted-2">·</span>
                {schedule.showtimes[0]?.date ? formatDate(schedule.showtimes[0].date, locale, 'medium') : '—'}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-surface px-2 py-0.5 text-[8px] text-muted">
                  {tiers.length} {isFa ? 'رده بلیت' : 'tiers'}
                </span>
                <span className="rounded-full bg-surface px-2 py-0.5 text-[8px] text-muted">
                  {formatNumber(totalCapacity, locale)} {isFa ? 'ظرفیت' : 'seats'}
                </span>
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[8px] font-semibold',
                    result === 'submitted' ? 'bg-amber-500/10 text-amber-600' : 'bg-slate-500/10 text-slate-600',
                  )}
                >
                  {result === 'submitted' ? t('awaitingApproval') : t('tabDraft')}
                </span>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <Link href="/organizer/events" className="btn-base btn-primary !h-9 !px-4 !text-[10px]">
                {t('backToEvents')}
              </Link>
              <Link href="/organizer" className="btn-base btn-outline !h-9 !px-4 !text-[10px]">
                {t('review')}
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-4">
        <section className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="scrollbar-none flex overflow-x-auto border-b border-line">
            {steps.map((item, index) => {
              const Icon = item.icon;
              const active = index === step;
              const complete = index < step;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    if (index < step) setStep(index);
                  }}
                  className={cn(
                    'relative flex min-w-[120px] flex-1 items-center gap-2 px-3 py-3 text-start transition',
                    index <= step ? 'cursor-pointer' : 'cursor-default',
                    active ? 'bg-rose-500/[.05]' : 'hover:bg-surface-2/60',
                  )}
                  aria-current={active ? 'step' : undefined}
                >
                  <span
                    className={cn(
                      'flex size-6 shrink-0 items-center justify-center rounded-full border text-[9px] font-bold',
                      active
                        ? 'border-rose-500 bg-rose-500 text-white'
                        : complete
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600'
                          : 'border-line bg-surface-2 text-muted-2',
                    )}
                  >
                    {complete ? <Check className="size-3" /> : <Icon className="size-3" />}
                  </span>
                  <span className="min-w-0">
                    <span className={cn('block truncate text-[9px] font-semibold', active ? 'text-rose-600' : 'text-muted')}>
                      {t(item.key)}
                    </span>
                    <span className="mt-0.5 block font-mono text-[7px] text-muted-2">
                      {formatNumber(index + 1, locale)} / {formatNumber(steps.length, locale)}
                    </span>
                  </span>
                  {active && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-rose-500" />}
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-5">
            <div className="mb-4">
              <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-rose-500">
                {t('stepOf', {
                  current: formatNumber(step + 1, locale),
                  total: formatNumber(steps.length, locale),
                })}
              </p>
              <h2 className="mt-1 font-display text-base font-bold text-ink">
                {step === 0 && t('basicsTitle')}
                {step === 1 && t('scheduleTitle')}
                {step === 2 && t('ticketsTitle')}
                {step === 3 && t('seatingTitle')}
                {step === 4 && t('reviewTitle')}
              </h2>
              <p className="mt-1 text-[9px] leading-5 text-muted">
                {step === 0 && t('basicsSubtitle')}
                {step === 1 && t('scheduleSubtitle')}
                {step === 2 && t('ticketsSubtitle')}
                {step === 3 && t('seatingSubtitle')}
                {step === 4 && t('reviewSubtitle')}
              </p>
            </div>

            {errors.length > 0 && (
              <div role="alert" className="mb-4 rounded-lg border border-rose-500/20 bg-rose-500/[.06] p-3">
                <p className="flex items-center gap-1.5 text-[9px] font-semibold text-rose-600">
                  <AlertCircle className="size-3.5" />
                  {t('validationError')}
                </p>
                <ul className="mt-1.5 list-inside list-disc space-y-0.5 text-[8px] leading-4 text-rose-600/90">
                  {errors.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              </div>
            )}

            {step === 0 && (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label>
                    <span className="admin-label">{t('eventTitleFa')}</span>
                    <input
                      value={basics.titleFa}
                      onChange={(event) => setBasics({...basics, titleFa: event.target.value})}
                      className="admin-input w-full"
                      dir="rtl"
                      placeholder="کنسرت شب‌های تهران"
                    />
                  </label>
                  <label>
                    <span className="admin-label">{t('eventTitleEn')}</span>
                    <input
                      value={basics.titleEn}
                      onChange={(event) => setBasics({...basics, titleEn: event.target.value})}
                      className="admin-input w-full"
                      dir="ltr"
                      placeholder="Tehran Nights Live"
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <label>
                    <span className="admin-label">{t('eventCategory')}</span>
                    <select
                      value={basics.category}
                      onChange={(event) => setBasics({...basics, category: event.target.value})}
                      className="admin-input w-full"
                    >
                      {categories.map((category) => (
                        <option key={category.slug} value={category.category}>
                          {pick(category.name, locale)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="admin-label">{t('ageRating')}</span>
                    <select
                      value={basics.age}
                      onChange={(event) => setBasics({...basics, age: event.target.value})}
                      className="admin-input w-full"
                    >
                      {['0', '7', '12', '15', '18'].map((age) => (
                        <option key={age} value={age}>
                          {isFa ? `+${age}` : `${age}+`}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="admin-label">{t('duration')}</span>
                    <input
                      value={basics.duration}
                      onChange={(event) => setBasics({...basics, duration: event.target.value})}
                      className="admin-input w-full"
                      dir="ltr"
                      inputMode="numeric"
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label>
                    <span className="admin-label">{t('eventDescriptionFa')}</span>
                    <textarea
                      value={basics.descriptionFa}
                      onChange={(event) => setBasics({...basics, descriptionFa: event.target.value})}
                      className="admin-input min-h-24 w-full resize-y"
                      dir="rtl"
                      placeholder="یک شب به‌یادماندنی با اجرای زنده…"
                    />
                  </label>
                  <label>
                    <span className="admin-label">{t('eventDescriptionEn')}</span>
                    <textarea
                      value={basics.descriptionEn}
                      onChange={(event) => setBasics({...basics, descriptionEn: event.target.value})}
                      className="admin-input min-h-24 w-full resize-y"
                      dir="ltr"
                      placeholder="An unforgettable night of live music…"
                    />
                  </label>
                </div>

                <div>
                  <span className="admin-label">{t('eventImage')}</span>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {coverOptions.map((image) => (
                      <button
                        key={image}
                        type="button"
                        onClick={() => setBasics({...basics, image})}
                        className={cn(
                          'relative aspect-[16/10] overflow-hidden rounded-lg border-2 transition',
                          basics.image === image ? 'border-rose-500 ring-2 ring-rose-500/20' : 'border-transparent hover:border-line',
                        )}
                        aria-label={image}
                        aria-pressed={basics.image === image}
                      >
                        <Image src={image} alt="" fill className="object-cover" sizes="120px" />
                        {basics.image === image && (
                          <span className="absolute end-1 top-1 flex size-4 items-center justify-center rounded-full bg-rose-500 text-white">
                            <Check className="size-2.5" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => toast.info(isFa ? 'بارگذاری تصویر در نسخه نهایی فعال می‌شود.' : 'Image upload arrives with the production build.')}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-line bg-surface-2/40 px-3 py-3 text-[9px] text-muted transition hover:border-rose-500/40 hover:text-ink"
                  >
                    <ImageUp className="size-4" />
                    {t('uploadImage')}
                  </button>
                  <p className="mt-1.5 text-[8px] text-muted-2">{t('uploadHint')}</p>
                </div>

                <label>
                  <span className="admin-label">{t('tags')}</span>
                  <input
                    value={basics.tags}
                    onChange={(event) => setBasics({...basics, tags: event.target.value})}
                    className="admin-input w-full"
                    placeholder={t('tagsPlaceholder')}
                  />
                </label>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label>
                    <span className="admin-label">{t('selectVenue')}</span>
                    <select
                      value={schedule.venueSlug}
                      onChange={(event) => {
                        const venue = venues.find((item) => item.slug === event.target.value);
                        setSchedule({
                          ...schedule,
                          venueSlug: event.target.value,
                          city: venue?.city ?? schedule.city,
                        });
                      }}
                      className="admin-input w-full"
                    >
                      {venues.map((venue) => (
                        <option key={venue.slug} value={venue.slug}>
                          {pick(venue.name, locale)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="admin-label">{t('selectCity')}</span>
                    <select
                      value={schedule.city}
                      onChange={(event) => setSchedule({...schedule, city: event.target.value})}
                      className="admin-input w-full"
                    >
                      {cities.map((city) => (
                        <option key={city.key} value={city.key}>
                          {pick(city.name, locale)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="rounded-lg border border-line bg-surface-2/40 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-[10px] font-semibold text-ink">{t('showtime')}</p>
                    <button
                      type="button"
                      onClick={() =>
                        setSchedule({
                          ...schedule,
                          showtimes: [
                            ...schedule.showtimes,
                            {id: nextRowId(), date: schedule.showtimes[0]?.date ?? '2027-01-15', time: '21:00'},
                          ],
                        })
                      }
                      className="btn-base btn-outline !h-7 !px-2 !text-[8px]"
                    >
                      <Plus className="size-3" />
                      {t('addShowtime')}
                    </button>
                  </div>
                  <div className="space-y-2">
                    {schedule.showtimes.map((showtime, index) => (
                      <div key={showtime.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                        <label>
                          <span className="mb-1 block text-[8px] text-muted-2">{t('dateField')}</span>
                          <input
                            type="date"
                            value={showtime.date}
                            onChange={(event) =>
                              setSchedule({
                                ...schedule,
                                showtimes: schedule.showtimes.map((item) =>
                                  item.id === showtime.id ? {...item, date: event.target.value} : item,
                                ),
                              })
                            }
                            className="admin-input w-full !py-1.5 !text-[10px]"
                            dir="ltr"
                          />
                        </label>
                        <label>
                          <span className="mb-1 block text-[8px] text-muted-2">{t('timeField')}</span>
                          <input
                            type="time"
                            value={showtime.time}
                            onChange={(event) =>
                              setSchedule({
                                ...schedule,
                                showtimes: schedule.showtimes.map((item) =>
                                  item.id === showtime.id ? {...item, time: event.target.value} : item,
                                ),
                              })
                            }
                            className="admin-input w-full !py-1.5 !text-[10px]"
                            dir="ltr"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setSchedule({
                              ...schedule,
                              showtimes: schedule.showtimes.filter((item) => item.id !== showtime.id),
                            })
                          }
                          disabled={schedule.showtimes.length === 1}
                          className="flex size-8 items-center justify-center rounded-lg border border-line text-muted transition hover:border-rose-500/30 hover:text-rose-500 disabled:opacity-40"
                          aria-label={`${t('removeShowtime')} ${index + 1}`}
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="admin-label">{t('seatingMode')}</span>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {[
                      {mode: 'seated' as const, label: t('seated'), text: t('seatedText'), icon: Armchair},
                      {mode: 'general' as const, label: t('general'), text: t('generalText'), icon: Users},
                      {mode: 'hybrid' as const, label: t('hybrid'), text: t('hybridText'), icon: LayoutTemplate},
                    ].map((option) => {
                      const Icon = option.icon;
                      const active = schedule.seatingMode === option.mode;
                      return (
                        <button
                          key={option.mode}
                          type="button"
                          onClick={() => setSchedule({...schedule, seatingMode: option.mode})}
                          className={cn(
                            'rounded-lg border p-3 text-start transition',
                            active
                              ? 'border-rose-500/40 bg-rose-500/[.06] ring-1 ring-rose-500/20'
                              : 'border-line bg-surface hover:border-line-soft hover:bg-surface-2/50',
                          )}
                        >
                          <span className={cn('flex size-7 items-center justify-center rounded-md', active ? 'bg-rose-500/10 text-rose-500' : 'bg-surface-2 text-muted')}>
                            <Icon className="size-3.5" />
                          </span>
                          <span className="mt-2 block text-[10px] font-semibold text-ink">{option.label}</span>
                          <span className="mt-0.5 block text-[8px] leading-4 text-muted-2">{option.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-sky-500/20 bg-sky-500/[.05] p-3 text-[8px] leading-4 text-muted">
                  <Info className="mt-0.5 size-3.5 shrink-0 text-sky-500" />
                  {isFa
                    ? 'برای رویدادهای چندسانسی، ظرفیت هر سانس جداگانه محاسبه می‌شود. سانس اصلی را می‌توانید بعداً تغییر دهید.'
                    : 'Multi-showtime events track capacity per performance. You can change the primary showtime later.'}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                {tiers.map((tier, index) => (
                  <div key={tier.id} className="rounded-lg border border-line bg-surface-2/30 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="flex items-center gap-1.5 text-[10px] font-semibold text-ink">
                        <span className="flex size-5 items-center justify-center rounded-md bg-rose-500/10 font-mono text-[8px] text-rose-500">
                          {formatNumber(index + 1, locale)}
                        </span>
                        {tier.name || t('tierName')}
                      </p>
                      <button
                        type="button"
                        onClick={() => setTiers(tiers.filter((item) => item.id !== tier.id))}
                        disabled={tiers.length === 1}
                        className="flex size-6 items-center justify-center rounded-md border border-line text-muted-2 transition hover:border-rose-500/30 hover:text-rose-500 disabled:opacity-40"
                        aria-label={isFa ? 'حذف رده' : 'Remove tier'}
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-[1.2fr_1fr_1fr]">
                      <label>
                        <span className="mb-1 block text-[8px] text-muted-2">{t('tierName')}</span>
                        <input
                          value={tier.name}
                          onChange={(event) =>
                            setTiers(tiers.map((item) => (item.id === tier.id ? {...item, name: event.target.value} : item)))
                          }
                          className="admin-input w-full !py-1.5 !text-[10px]"
                        />
                      </label>
                      <label>
                        <span className="mb-1 block text-[8px] text-muted-2">{t('tierPrice')}</span>
                        <input
                          value={tier.price}
                          onChange={(event) =>
                            setTiers(tiers.map((item) => (item.id === tier.id ? {...item, price: event.target.value} : item)))
                          }
                          className="admin-input w-full !py-1.5 !text-[10px]"
                          dir="ltr"
                          inputMode="numeric"
                        />
                      </label>
                      <label>
                        <span className="mb-1 block text-[8px] text-muted-2">{t('tierCapacity')}</span>
                        <input
                          value={tier.capacity}
                          onChange={(event) =>
                            setTiers(tiers.map((item) => (item.id === tier.id ? {...item, capacity: event.target.value} : item)))
                          }
                          className="admin-input w-full !py-1.5 !text-[10px]"
                          dir="ltr"
                          inputMode="numeric"
                        />
                      </label>
                    </div>
                    <label className="mt-2 block">
                      <span className="mb-1 block text-[8px] text-muted-2">{t('tierPerks')}</span>
                      <input
                        value={tier.perks}
                        onChange={(event) =>
                          setTiers(tiers.map((item) => (item.id === tier.id ? {...item, perks: event.target.value} : item)))
                        }
                        className="admin-input w-full !py-1.5 !text-[10px]"
                      />
                    </label>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setTiers([
                      ...tiers,
                      {id: nextRowId(), name: '', price: '', capacity: '', perks: ''},
                    ])
                  }
                  className="btn-base btn-outline w-full !h-8 border-dashed !text-[9px]"
                >
                  <Plus className="size-3.5" />
                  {t('addTier')}
                </button>

                <div className="grid gap-2 rounded-lg border border-line bg-surface-2/40 p-3 sm:grid-cols-3">
                  <div>
                    <p className="text-[8px] text-muted-2">{isFa ? 'ظرفیت کل' : 'Total capacity'}</p>
                    <p className="mt-0.5 text-[12px] font-bold text-ink">{formatNumber(totalCapacity, locale)}</p>
                  </div>
                  <div>
                    <p className="text-[8px] text-muted-2">{isFa ? 'درآمد بالقوه' : 'Potential revenue'}</p>
                    <p className="mt-0.5 text-[12px] font-bold text-ink">{formatToman(potentialRevenue, locale, {compact: true})}</p>
                  </div>
                  <div>
                    <p className="text-[8px] text-muted-2">{t('serviceFee')}</p>
                    <p className="mt-0.5 text-[12px] font-bold text-rose-500">{isFa ? '۳٪' : '3%'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/[.05] p-3 text-[8px] leading-4 text-muted">
                  <Wallet className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
                  <span>
                    {t('pricingNote')}
                    <span className="mt-0.5 block text-muted-2">{t('serviceFeeText')}</span>
                  </span>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="grid gap-2 sm:grid-cols-2">
                  {templateOptions.map((option) => {
                    const Icon = option.icon;
                    const active = template === option.key;
                    return (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() => setTemplate(option.key)}
                        className={cn(
                          'flex items-center gap-2.5 rounded-lg border p-2.5 text-start transition',
                          active
                            ? 'border-rose-500/40 bg-rose-500/[.06] ring-1 ring-rose-500/20'
                            : 'border-line bg-surface hover:border-line-soft hover:bg-surface-2/40',
                        )}
                      >
                        <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-md', active ? 'bg-rose-500/10 text-rose-500' : 'bg-surface-2 text-muted')}>
                          <Icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[10px] font-semibold text-ink">{t(option.key)}</span>
                          <span className="mt-0.5 block text-[8px] text-muted-2">
                            {option.arrangement === 'general'
                              ? isFa ? 'بدون صندلی ثابت' : 'No assigned seats'
                              : isFa
                                ? `${formatNumber(option.rows, locale)} ردیف · ${formatNumber(option.seats, locale)} صندلی در ردیف`
                                : `${option.rows} rows · ${option.seats} seats per row`}
                          </span>
                        </span>
                        {active && <CheckCircle2 className="size-4 shrink-0 text-rose-500" />}
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-line bg-surface-2/50 p-3">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[10px] font-semibold text-ink">{t('seatPreview')}</p>
                    <div className="flex items-center gap-2 text-[7px] text-muted-2">
                      <span className="flex items-center gap-1"><span className="size-1.5 rounded-sm bg-violet-500" />VIP</span>
                      <span className="flex items-center gap-1"><span className="size-1.5 rounded-sm bg-amber-500" />CIP</span>
                      <span className="flex items-center gap-1"><span className="size-1.5 rounded-sm bg-teal-500" />{isFa ? 'عادی' : 'Regular'}</span>
                    </div>
                  </div>
                  <TemplatePreview template={template} />
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[8px] text-muted-2">
                      {isFa ? 'جهت صحنه همیشه در بالای نقشه ثابت است.' : 'Stage direction stays pinned to the top of the map.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => toast.info(isFa ? 'سازنده کامل نقشه صندلی در بخش مدیریت سالن است.' : 'The full seat builder lives in the venue admin.')}
                      className="btn-base btn-outline !h-7 !px-2.5 !text-[8px]"
                    >
                      <LayoutTemplate className="size-3" />
                      {t('editSeatMap')}
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-line p-3">
                  <div className="flex items-start gap-2">
                    <Info className="mt-0.5 size-3.5 shrink-0 text-sky-500" />
                    <div>
                      <p className="text-[9px] font-semibold text-ink">
                        {isFa ? 'قالب انتخابی و قوانین قیمت‌گذاری' : 'Selected template & pricing rules'}
                      </p>
                      <p className="mt-1 text-[8px] leading-4 text-muted">
                        {isFa
                          ? `${t(template)} برای ${formatNumber(selectedVenue.capacity, locale)} صندلی سالن تنظیم می‌شود. امکان ویرایش ردیف‌ها و تعیین رده برای هر صندلی وجود دارد.`
                          : `${t(template)} will be scaled to the venue’s ${selectedVenue.capacity} seats. You can edit rows and assign a tier to every seat.`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-3">
                <div className="overflow-hidden rounded-xl border border-line">
                  <div className="relative h-36">
                    <Image src={basics.image} alt={pick(selectedCategory.name, locale)} fill className="object-cover" sizes="720px" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3">
                      <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[7px] font-semibold text-white">
                        {pick(selectedCategory.name, locale)}
                      </span>
                      <p className="mt-1.5 font-display text-base font-bold text-white">
                        {pick({fa: basics.titleFa || 'بدون عنوان', en: basics.titleEn || 'Untitled'}, locale)}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[8px] text-white/70">
                        <MapPin className="size-2.5" />
                        {pick(selectedVenue.name, locale)}
                      </p>
                    </div>
                  </div>
                  <dl className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
                    {[
                      {label: t('dateField'), value: schedule.showtimes[0] ? formatDate(schedule.showtimes[0].date, locale, 'medium') : '—', icon: CalendarDays},
                      {label: t('timeField'), value: schedule.showtimes[0]?.time ?? '—', icon: Clock3},
                      {label: t('seatingMode'), value: t(schedule.seatingMode === 'seated' ? 'seated' : schedule.seatingMode === 'general' ? 'general' : 'hybrid'), icon: Armchair},
                      {label: t('tiersLabel'), value: `${formatNumber(tiers.length, locale)} ${isFa ? 'رده' : 'tiers'}`, icon: Ticket},
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div key={item.label} className="bg-surface p-2.5">
                          <dt className="flex items-center gap-1 text-[7px] text-muted-2">
                            <Icon className="size-2.5" />
                            {item.label}
                          </dt>
                          <dd className="mt-1 text-[9px] font-semibold text-ink">{item.value}</dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-line bg-surface-2/40 p-3">
                    <p className="text-[8px] text-muted-2">{isFa ? 'سانس‌ها' : 'Showtimes'}</p>
                    <ul className="mt-1.5 space-y-1">
                      {schedule.showtimes.map((showtime, index) => (
                        <li key={showtime.id} className="flex items-center justify-between gap-2 text-[9px]">
                          <span className="flex items-center gap-1 text-muted">
                            <CalendarDays className="size-3 text-muted-2" />
                            {formatDate(showtime.date, locale, 'medium')}
                          </span>
                          <span className="font-mono text-ink">{showtime.time}</span>
                          <span className="font-mono text-[7px] text-muted-2">#{formatNumber(index + 1, locale)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg border border-line bg-surface-2/40 p-3">
                    <p className="text-[8px] text-muted-2">{t('ticketsTitle')}</p>
                    <ul className="mt-1.5 space-y-1">
                      {tiers.map((tier) => (
                        <li key={tier.id} className="flex items-center justify-between gap-2 text-[9px]">
                          <span className="truncate text-muted">{tier.name}</span>
                          <span className="whitespace-nowrap font-mono text-[8px] text-ink">
                            {formatToman(Number(toEnglishDigits(tier.price)) || 0, locale, {compact: true})}
                          </span>
                          <span className="font-mono text-[7px] text-muted-2">×{formatNumber(Number(toEnglishDigits(tier.capacity)) || 0, locale)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-lg border border-line p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[9px] font-semibold text-ink">{isFa ? 'درآمد بالقوه' : 'Potential revenue'}</p>
                    <p className="text-[12px] font-bold text-ink">{formatToman(potentialRevenue, locale)}</p>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-[8px] text-muted-2">
                    <span>{isFa ? 'کمیسیون آریوتیک (۱۵٪)' : 'Aryotik commission (15%)'}</span>
                    <span>{formatToman(Math.round(potentialRevenue * 0.15), locale)}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[8px] font-semibold text-emerald-600">
                    <span>{isFa ? 'درآمد تقریبی شما' : 'Estimated net earnings'}</span>
                    <span>{formatToman(Math.round(potentialRevenue * 0.85), locale)}</span>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 rounded-lg border border-line p-3">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(event) => setAgreed(event.target.checked)}
                    className="mt-0.5 size-3.5 accent-rose-500"
                  />
                  <span className="text-[8px] leading-4 text-muted">
                    {isFa
                      ? 'تأیید می‌کنم اطلاعات رویداد و مجوزهای اجرا صحیح است و با قوانین بلیت‌فروشی آریوتیک موافقم.'
                      : 'I confirm the event details and performance permits are accurate, and I agree to Aryotik’s ticketing terms.'}
                  </span>
                </label>

                {editing && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/[.06] p-3 text-[8px] leading-4 text-amber-700">
                    <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                    {isFa
                      ? 'تغییرات این رویداد در نسخه نمایشی ذخیره نمی‌شوند اما می‌توانید کل جریان بازبینی را ببینید.'
                      : 'Changes to this event are not persisted in the demo, but you can walk the full review flow.'}
                  </div>
                )}
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={goBack}
                disabled={step === 0}
                className="btn-base btn-outline order-2 !h-9 !px-3 !text-[9px] sm:order-1"
              >
                {isFa ? <ArrowRight className="size-3.5" /> : <ArrowLeft className="size-3.5" />}
                {isFa ? 'مرحله قبل' : 'Back'}
              </button>
              <div className="order-1 flex flex-wrap items-center gap-2 sm:order-2">
                <button
                  type="button"
                  onClick={() => submit('draft')}
                  disabled={submitting}
                  className="btn-base btn-ghost !h-9 !px-3 !text-[9px]"
                >
                  <Save className="size-3.5" />
                  {t('saveDraft')}
                </button>
                {step < steps.length - 1 ? (
                  <button type="button" onClick={goNext} className="btn-base btn-primary !h-9 !px-4 !text-[9px]">
                    {isFa ? 'ادامه' : 'Continue'}
                    {isFa ? <ArrowLeft className="size-3.5" /> : <ArrowRight className="size-3.5" />}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => submit('submitted')}
                    disabled={submitting}
                    className="btn-base btn-primary !h-9 !px-4 !text-[9px]"
                  >
                    {submitting ? (
                      <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    ) : (
                      <FileCheck2 className="size-3.5" />
                    )}
                    {submitting ? t('submitting') : t('submitApproval')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      <aside className="space-y-4">
        <section className="rounded-xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold text-ink">{isFa ? 'پیش‌نمایش رویداد' : 'Event preview'}</p>
            <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-[7px] font-semibold text-slate-600">
              {editing ? t('tabPending') : t('tabDraft')}
            </span>
          </div>
          <div className="relative mt-3 aspect-[16/10] overflow-hidden rounded-lg border border-line">
            <Image src={basics.image} alt={basics.titleEn || 'Event cover'} fill className="object-cover" sizes="300px" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-2.5">
              <p className="line-clamp-2 text-[10px] font-bold leading-4 text-white">
                {pick({fa: basics.titleFa || (isFa ? 'عنوان رویداد شما' : 'Your event title'), en: basics.titleEn || 'Your event title'}, locale)}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-[7px] text-white/65">
                <MapPin className="size-2.5" />
                {pick(selectedVenue.name, locale)}
              </p>
            </div>
          </div>

          <dl className="mt-3 space-y-2 text-[8px]">
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1 text-muted-2"><CalendarDays className="size-3" />{t('dateField')}</dt>
              <dd className="font-medium text-ink">
                {schedule.showtimes[0]?.date ? formatDate(schedule.showtimes[0].date, locale, 'medium') : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1 text-muted-2"><Clock3 className="size-3" />{t('timeField')}</dt>
              <dd className="font-mono font-medium text-ink">{schedule.showtimes[0]?.time ?? '—'}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1 text-muted-2"><Ticket className="size-3" />{t('tierCol')}</dt>
              <dd className="font-medium text-ink">{formatNumber(tiers.length, locale)} {isFa ? 'رده' : 'tiers'}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1 text-muted-2"><Users className="size-3" />{t('tierCapacity')}</dt>
              <dd className="font-medium text-ink">{formatNumber(totalCapacity, locale)}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1 text-muted-2"><Wallet className="size-3" />{isFa ? 'درآمد بالقوه' : 'Revenue'}</dt>
              <dd className="font-medium text-ink">{formatToman(potentialRevenue, locale, {compact: true})}</dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-line pt-3">
            <div className="mb-1 flex items-center justify-between text-[8px]">
              <span className="text-muted-2">{isFa ? 'تکمیل مراحل' : 'Steps complete'}</span>
              <span className="font-mono text-ink">{formatNumber(Math.round(((step + 1) / steps.length) * 100), locale)}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
              <div className="h-full rounded-full bg-rose-500 transition-all" style={{width: `${((step + 1) / steps.length) * 100}%`}} />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-line bg-surface p-4">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold text-ink">
            <Sparkles className="size-3.5 text-rose-500" />
            {isFa ? 'نکات انتشار سریع‌تر' : 'Tips for a faster launch'}
          </p>
          <ul className="mt-2.5 space-y-2 text-[8px] leading-4 text-muted">
            {[
              isFa ? 'پوستر با کیفیت بالا و نسبت ۱۶:۹ بارگذاری کنید.' : 'Upload a high-quality 16:9 cover image.',
              isFa ? 'هر دو زبان را کامل کنید تا در جستجو دیده شوید.' : 'Complete both languages to rank in search.',
              isFa ? 'ظرفیت رده‌ها را با نقشه سالن تطبیق دهید.' : 'Match tier capacity to the venue seat map.',
              isFa ? 'قیمت‌ها را شامل مالیات وارد کنید.' : 'Enter prices inclusive of tax.',
            ].map((tip) => (
              <li key={tip} className="flex items-start gap-1.5">
                <Check className="mt-0.5 size-3 shrink-0 text-emerald-500" />
                {tip}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-rose-500/20 bg-gradient-to-br from-rose-500/[.08] to-surface p-4">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold text-ink">
            <Users className="size-3.5 text-rose-500" />
            {isFa ? 'به کمک نیاز دارید؟' : 'Need a hand?'}
          </p>
          <p className="mt-1.5 text-[8px] leading-4 text-muted">
            {isFa
              ? 'تیم موفقیت برگزارکنندگان هر روز ۹ تا ۲۱ همراه شماست.'
              : 'Our organizer success team is available daily, 9am–9pm.'}
          </p>
          <Link href="/support" className="btn-base btn-outline mt-3 w-full !h-8 !text-[8px]">
            {isFa ? 'گفتگو با پشتیبانی' : 'Talk to support'}
            <ChevronLeft className={cn('size-3', !isFa && 'rotate-180')} />
          </Link>
        </section>
      </aside>
    </div>
  );
}

function TemplatePreview({template}: {template: TemplateKey}) {
  const config = templateOptions.find((option) => option.key === template) ?? templateOptions[0];
  if (config.arrangement === 'general') {
    return (
      <div className="rounded-lg border border-line bg-surface p-4">
        <div className="mx-auto mb-4 h-5 w-2/5 rounded-b-[999px] border border-line bg-surface-3 text-center text-[7px] leading-[18px] text-muted-2">
          STAGE
        </div>
        <div className="mx-auto flex max-w-sm flex-wrap justify-center gap-1">
          {Array.from({length: 60}).map((_, index) => (
            <span key={index} className="size-2 rounded-full bg-amber-500/30" />
          ))}
        </div>
        <p className="mt-3 text-center text-[7px] text-muted-2">General admission · no assigned seats</p>
      </div>
    );
  }

  const rows = Array.from({length: config.rows});
  const seats = Array.from({length: config.seats});
  return (
    <div className="rounded-lg border border-line bg-surface p-3">
      <div className="mx-auto mb-4 h-5 w-1/2 rounded-b-[999px] border border-line bg-surface-3 text-center text-[7px] leading-[18px] text-muted-2">
        STAGE
      </div>
      <div className="space-y-1">
        {rows.map((_, rowIndex) => (
          <div key={rowIndex} className="flex items-center justify-center gap-1">
            <span className="me-1 w-3 text-end font-mono text-[6px] text-muted-2">{String.fromCharCode(65 + rowIndex)}</span>
            {seats.map((__, seatIndex) => {
              const isVip = rowIndex < Math.max(1, Math.floor(config.rows * 0.25));
              const isCip = !isVip && rowIndex < Math.max(2, Math.floor(config.rows * 0.4));
              return (
                <span
                  key={seatIndex}
                  className={cn(
                    'h-2 w-2 rounded-[2px]',
                    template === 'templateCinema'
                      ? seatIndex === Math.floor(config.seats / 2) ? 'bg-transparent' : 'bg-sky-500/50'
                      : isVip
                        ? 'bg-violet-500/60'
                        : isCip
                          ? 'bg-amber-500/60'
                          : 'bg-teal-500/50',
                  )}
                />
              );
            })}
            <span className="ms-1 w-3 font-mono text-[6px] text-muted-2">{String.fromCharCode(65 + rowIndex)}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-[7px] text-muted-2">
        {config.rows} rows · {config.seats} seats per row
      </p>
    </div>
  );
}
