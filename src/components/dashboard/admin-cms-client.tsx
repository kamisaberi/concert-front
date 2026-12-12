'use client';

import {useMemo, useState} from 'react';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import {
  ArrowUpRight,
  Check,
  Eye,
  GripVertical,
  ImageIcon,
  Megaphone,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {Link} from '@/i18n/navigation';
import {artists} from '@/data/catalog';
import {cmsSlides as seedSlides, platformAnnouncement} from '@/data/dashboard';
import {formatNumber, pick} from '@/lib/format';
import {cn} from '@/lib/cn';
import type {AppLocale} from '@/i18n/routing';

interface Slide {
  id: string;
  order: number;
  image: string;
  title: {fa: string; en: string};
  subtitle: {fa: string; en: string};
  cta: {fa: string; en: string};
  link: string;
  active: boolean;
}

const coverOptions = [
  '/images/hero-concert.jpg',
  '/images/poster-naser.jpg',
  '/images/hero-theater.jpg',
  '/images/hero-cinema.jpg',
  '/images/poster-festival.jpg',
  '/images/hero-vip.jpg',
];

const emptySlide: Omit<Slide, 'id'> = {
  order: 4,
  image: coverOptions[0],
  title: {fa: '', en: ''},
  subtitle: {fa: '', en: ''},
  cta: {fa: 'خرید بلیت', en: 'Book tickets'},
  link: '/events',
  active: true,
};

export function AdminCmsClient() {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Admin');
  const isFa = locale === 'fa';

  const [slides, setSlides] = useState<Slide[]>(seedSlides);
  const [featured, setFeatured] = useState<string[]>(artists.slice(0, 6).map((artist) => artist.slug));
  const [announcement, setAnnouncement] = useState({
    active: platformAnnouncement.active,
    textFa: platformAnnouncement.text.fa,
    textEn: platformAnnouncement.text.en,
    link: platformAnnouncement.link,
  });
  const [editor, setEditor] = useState<{mode: 'new' | 'edit'; slide: Slide} | null>(null);
  const [slidesSaved, setSlidesSaved] = useState(false);

  const sorted = useMemo(() => [...slides].sort((a, b) => a.order - b.order), [slides]);
  const liveSlides = sorted.filter((slide) => slide.active);

  function openNew() {
    setEditor({
      mode: 'new',
      slide: {...emptySlide, id: `slide-${Date.now()}`, order: slides.length + 1},
    });
  }

  function openEdit(slide: Slide) {
    setEditor({mode: 'edit', slide: {...slide}});
  }

  function saveSlide() {
    if (!editor) return;
    if (!editor.slide.title.fa.trim() || !editor.slide.title.en.trim()) {
      toast.error(isFa ? 'عنوان هر دو زبان را وارد کنید.' : 'Enter titles in both languages.');
      return;
    }
    setSlides((current) => {
      if (editor.mode === 'new') return [...current, editor.slide];
      return current.map((slide) => (slide.id === editor.slide.id ? editor.slide : slide));
    });
    setEditor(null);
    toast.success(isFa ? 'اسلاید به‌روزرسانی شد.' : 'Slide updated.');
  }

  function toggleActive(id: string) {
    setSlides((current) => current.map((slide) => (slide.id === id ? {...slide, active: !slide.active} : slide)));
  }

  function saveAll() {
    setSlidesSaved(true);
    toast.success(t('cmsSaved'));
    window.setTimeout(() => setSlidesSaved(false), 2200);
  }

  return (
    <div className="space-y-4">
      {announcement.active && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-500/20 bg-rose-500/[.06] px-3 py-2 text-[9px] text-rose-700">
          <Megaphone className="size-3.5 shrink-0" />
          <p className="min-w-0 flex-1 truncate">{isFa ? announcement.textFa : announcement.textEn}</p>
          <span className="rounded-full bg-rose-500/10 px-1.5 py-0.5 text-[7px] font-semibold">{isFa ? 'پیش‌نمایش زنده' : 'Live preview'}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[9px] text-muted">
          <Eye className="size-3.5 text-muted-2" />
          {isFa ? 'تغییرات فقط پس از ذخیره در فروشگاه دیده می‌شوند.' : 'Changes appear on the storefront only after saving.'}
        </div>
        <button type="button" onClick={saveAll} className={cn('btn-base !h-8 !px-3 !text-[9px]', slidesSaved ? 'bg-emerald-600 text-white' : 'btn-primary')}>
          {slidesSaved ? <Check className="size-3.5" /> : <Save className="size-3.5" />}
          {slidesSaved ? (isFa ? 'ذخیره شد' : 'Saved') : t('saveSettings')}
        </button>
      </div>

      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between gap-2 border-b border-line p-3.5">
          <div>
            <h2 className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
              <ImageIcon className="size-3.5 text-rose-500" />
              {t('heroSlides')}
            </h2>
            <p className="mt-0.5 text-[8px] text-muted-2">
              {isFa ? `${formatNumber(liveSlides.length, locale)} اسلاید فعال از ${formatNumber(sorted.length, locale)}` : `${liveSlides.length} active of ${sorted.length} slides`}
            </p>
          </div>
          <button type="button" onClick={openNew} className="btn-base btn-outline !h-8 !px-3 !text-[9px]">
            <Plus className="size-3.5" />
            {t('addSlide')}
          </button>
        </div>

        <div className="divide-y divide-line">
          {sorted.map((slide, index) => (
            <div key={slide.id} className="flex items-center gap-3 p-3">
              <span className="hidden cursor-grab text-muted-2 sm:block" aria-hidden>
                <GripVertical className="size-4" />
              </span>
              <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-line">
                <Image src={slide.image} alt={pick(slide.title, locale)} fill className="object-cover" sizes="96px" />
                <span className="absolute start-1 top-1 flex size-4 items-center justify-center rounded bg-black/60 font-mono text-[7px] font-bold text-white">
                  {formatNumber(slide.order, locale)}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[10px] font-semibold text-ink">{pick(slide.title, locale).replace('\n', ' — ')}</p>
                <p className="mt-0.5 truncate text-[8px] text-muted-2">{pick(slide.subtitle, locale)}</p>
                <p className="mt-1 truncate font-mono text-[7px] text-muted-2" dir="ltr">{slide.link}</p>
              </div>
              <span className={cn(
                'hidden shrink-0 rounded-full px-2 py-0.5 text-[7px] font-semibold sm:block',
                slide.active ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-500/10 text-slate-500',
              )}>
                {slide.active ? t('activeLabel') : t('inactiveLabel')}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={slide.active}
                onClick={() => toggleActive(slide.id)}
                className={cn('relative h-5 w-9 shrink-0 rounded-full transition', slide.active ? 'bg-emerald-500' : 'bg-surface-3')}
                aria-label={t('activeLabel')}
              >
                <span className={cn('absolute top-0.5 size-4 rounded-full bg-white shadow transition-all', slide.active ? 'start-[18px]' : 'start-0.5')} />
              </button>
              <div className="flex shrink-0 items-center gap-1">
                <button type="button" onClick={() => openEdit(slide)} className="flex size-7 items-center justify-center rounded-md border border-line text-muted transition hover:text-ink" aria-label={t('editSlide')}>
                  <Pencil className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSlides((current) => current.filter((item) => item.id !== slide.id));
                    toast.success(isFa ? 'اسلاید حذف شد.' : 'Slide removed.');
                  }}
                  className="flex size-7 items-center justify-center rounded-md border border-line text-muted-2 transition hover:border-rose-500/30 hover:text-rose-500"
                  aria-label={isFa ? 'حذف اسلاید' : 'Delete slide'}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
              {index === 0 && <span className="sr-only">{t('slideOrder')}</span>}
            </div>
          ))}
          {sorted.length === 0 && (
            <div className="px-4 py-10 text-center text-[10px] text-muted">
              {isFa ? 'هنوز اسلایدی نیست. اولین اسلاید را بسازید.' : 'No slides yet. Create your first hero slide.'}
            </div>
          )}
        </div>

        <div className="border-t border-line bg-surface-2/40 px-3.5 py-2.5 text-[8px] text-muted-2">
          {isFa
            ? 'ترتیب نمایش از بالا به پایین است. اسلایدهای پنهان در چرخه هیرو نمایش داده نمی‌شوند.'
            : 'Display order runs top to bottom. Hidden slides are removed from the hero carousel.'}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="border-b border-line p-3.5">
            <h2 className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
              <Star className="size-3.5 text-amber-500" />
              {t('featuredArtists')}
            </h2>
            <p className="mt-0.5 text-[8px] text-muted-2">{t('featuredNote')}</p>
          </div>
          <div className="grid grid-cols-2 gap-2 p-3.5 sm:grid-cols-3">
            {artists.slice(0, 9).map((artist) => {
              const active = featured.includes(artist.slug);
              return (
                <button
                  key={artist.slug}
                  type="button"
                  onClick={() =>
                    setFeatured((current) =>
                      current.includes(artist.slug)
                        ? current.filter((slug) => slug !== artist.slug)
                        : [...current, artist.slug],
                    )
                  }
                  className={cn(
                    'relative flex items-center gap-2 rounded-lg border p-2 text-start transition',
                    active ? 'border-amber-500/40 bg-amber-500/[.06] ring-1 ring-amber-500/20' : 'border-line hover:bg-surface-2/50',
                  )}
                  aria-pressed={active}
                >
                  <span className="relative size-8 shrink-0 overflow-hidden rounded-full border border-line">
                    <Image src={artist.image} alt={pick(artist.name, locale)} fill className="object-cover" sizes="32px" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[9px] font-medium text-ink">{pick(artist.name, locale)}</span>
                    <span className="mt-0.5 block truncate text-[7px] text-muted-2">{pick(artist.role, locale)}</span>
                  </span>
                  {active && (
                    <span className="absolute end-1 top-1 flex size-4 items-center justify-center rounded-full bg-amber-500 text-white">
                      <Check className="size-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between border-t border-line bg-surface-2/40 px-3.5 py-2.5 text-[8px] text-muted-2">
            <span>{isFa ? `${formatNumber(featured.length, locale)} هنرمند ویژه انتخاب شده` : `${featured.length} artists featured`}</span>
            <button type="button" onClick={() => setFeatured([])} className="text-rose-500 hover:text-rose-600">
              {isFa ? 'پاک کردن' : 'Clear all'}
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-1.5 text-[12px] font-semibold text-ink">
              <Megaphone className="size-3.5 text-rose-500" />
              {t('announcements')}
            </h2>
            <button
              type="button"
              role="switch"
              aria-checked={announcement.active}
              onClick={() => setAnnouncement({...announcement, active: !announcement.active})}
              className={cn('relative h-5 w-9 rounded-full transition', announcement.active ? 'bg-rose-500' : 'bg-surface-3')}
              aria-label={t('announcementActive')}
            >
              <span className={cn('absolute top-0.5 size-4 rounded-full bg-white shadow transition-all', announcement.active ? 'start-[18px]' : 'start-0.5')} />
            </button>
          </div>

          <div className="mt-3 space-y-2.5">
            <label className="block">
              <span className="admin-label">{isFa ? 'متن فارسی' : 'Persian copy'}</span>
              <textarea
                value={announcement.textFa}
                onChange={(event) => setAnnouncement({...announcement, textFa: event.target.value})}
                dir="rtl"
                className="admin-input min-h-16 w-full resize-y !text-[10px]"
              />
            </label>
            <label className="block">
              <span className="admin-label">{isFa ? 'متن انگلیسی' : 'English copy'}</span>
              <textarea
                value={announcement.textEn}
                onChange={(event) => setAnnouncement({...announcement, textEn: event.target.value})}
                dir="ltr"
                className="admin-input min-h-16 w-full resize-y !text-[10px]"
              />
            </label>
            <label className="block">
              <span className="admin-label">{t('announcementLink')}</span>
              <input
                value={announcement.link}
                onChange={(event) => setAnnouncement({...announcement, link: event.target.value})}
                dir="ltr"
                className="admin-input w-full !py-1.5 font-mono !text-[9px]"
              />
            </label>
          </div>

          <div className="mt-3 rounded-lg border border-line bg-surface-2/50 p-2.5">
            <p className="text-[7px] font-semibold uppercase tracking-wide text-muted-2">{t('preview')}</p>
            <div className="mt-1.5 rounded-md bg-ink px-2.5 py-1.5 text-[8px] text-canvas">
              {isFa ? announcement.textFa || t('announcementTitle') : announcement.textEn || t('announcementTitle')}
            </div>
          </div>

          <button type="button" onClick={saveAll} className="btn-base btn-primary mt-3 w-full !h-8 !text-[9px]">
            <Save className="size-3.5" />
            {isFa ? 'ذخیره اعلان' : 'Save announcement'}
          </button>
        </section>
      </div>

      <Dialog.Root open={editor !== null} onOpenChange={(open) => { if (!open) setEditor(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm data-[state=open]:animate-fade-in" />
          <Dialog.Content className="fixed inset-x-3 top-1/2 z-[90] mx-auto max-h-[90vh] w-full max-w-lg -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl outline-none data-[state=open]:animate-scale-in sm:inset-x-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-[13px] font-bold">{editor?.mode === 'new' ? t('addSlide') : t('editSlide')}</Dialog.Title>
                <Dialog.Description className="mt-0.5 text-[9px] text-slate-500">
                  {isFa ? 'هر دو زبان را کامل کنید تا هیرو در هر دو نسخه درست دیده شود.' : 'Complete both languages so the hero reads correctly in each locale.'}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button type="button" className="flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:text-slate-700" aria-label={isFa ? 'بستن' : 'Close'}>
                  <X className="size-3.5" />
                </button>
              </Dialog.Close>
            </div>

            {editor && (
              <div className="mt-4 space-y-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('slideTitle')} (FA)</span>
                    <input
                      value={editor.slide.title.fa}
                      onChange={(event) => setEditor({...editor, slide: {...editor.slide, title: {...editor.slide.title, fa: event.target.value}}})}
                      dir="rtl"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('slideTitle')} (EN)</span>
                    <input
                      value={editor.slide.title.en}
                      onChange={(event) => setEditor({...editor, slide: {...editor.slide, title: {...editor.slide.title, en: event.target.value}}})}
                      dir="ltr"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                    />
                  </label>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('slideSubtitle')} (FA)</span>
                    <input
                      value={editor.slide.subtitle.fa}
                      onChange={(event) => setEditor({...editor, slide: {...editor.slide, subtitle: {...editor.slide.subtitle, fa: event.target.value}}})}
                      dir="rtl"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('slideSubtitle')} (EN)</span>
                    <input
                      value={editor.slide.subtitle.en}
                      onChange={(event) => setEditor({...editor, slide: {...editor.slide, subtitle: {...editor.slide.subtitle, en: event.target.value}}})}
                      dir="ltr"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('slideCta')} (FA)</span>
                    <input
                      value={editor.slide.cta.fa}
                      onChange={(event) => setEditor({...editor, slide: {...editor.slide, cta: {...editor.slide.cta, fa: event.target.value}}})}
                      dir="rtl"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('slideCta')} (EN)</span>
                    <input
                      value={editor.slide.cta.en}
                      onChange={(event) => setEditor({...editor, slide: {...editor.slide, cta: {...editor.slide.cta, en: event.target.value}}})}
                      dir="ltr"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-900 outline-none focus:border-rose-400"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-[1fr_80px] gap-2">
                  <label className="block">
                    <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('slideLink')}</span>
                    <input
                      value={editor.slide.link}
                      onChange={(event) => setEditor({...editor, slide: {...editor.slide, link: event.target.value}})}
                      dir="ltr"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[9px] text-slate-900 outline-none focus:border-rose-400"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('slideOrder')}</span>
                    <input
                      value={editor.slide.order}
                      onChange={(event) => setEditor({...editor, slide: {...editor.slide, order: Number(event.target.value) || 1}})}
                      dir="ltr"
                      inputMode="numeric"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-900 outline-none focus:border-rose-400"
                    />
                  </label>
                </div>

                <div>
                  <span className="mb-1 block text-[10px] font-semibold text-slate-700">{t('slideImage')}</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {coverOptions.map((image) => (
                      <button
                        key={image}
                        type="button"
                        onClick={() => setEditor({...editor, slide: {...editor.slide, image}})}
                        className={cn(
                          'relative aspect-[16/9] overflow-hidden rounded-md border-2 transition',
                          editor.slide.image === image ? 'border-rose-500' : 'border-transparent hover:border-slate-300',
                        )}
                        aria-pressed={editor.slide.image === image}
                      >
                        <Image src={image} alt="" fill className="object-cover" sizes="120px" />
                        {editor.slide.image === image && (
                          <span className="absolute end-1 top-1 flex size-4 items-center justify-center rounded-full bg-rose-500 text-white">
                            <Check className="size-2.5" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-2">
                  <input
                    type="checkbox"
                    checked={editor.slide.active}
                    onChange={(event) => setEditor({...editor, slide: {...editor.slide, active: event.target.checked}})}
                    className="size-3.5 accent-rose-500"
                  />
                  <span className="text-[9px] font-medium text-slate-600">{t('activeLabel')}</span>
                </label>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <Link href={editor?.slide.link ?? '/events'} className="flex items-center gap-1 text-[8px] text-slate-500 hover:text-rose-600">
                <ArrowUpRight className="size-3" />
                {isFa ? 'باز کردن لینک' : 'Open link'}
              </Link>
              <div className="flex items-center gap-2">
                <Dialog.Close asChild>
                  <button type="button" className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-medium text-slate-600 hover:bg-slate-50">
                    {isFa ? 'انصراف' : 'Cancel'}
                  </button>
                </Dialog.Close>
                <button type="button" onClick={saveSlide} className="btn-base btn-primary !h-8 !px-3 !text-[9px]">
                  <Sparkles className="size-3.5" />
                  {isFa ? 'ذخیره اسلاید' : 'Save slide'}
                </button>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
