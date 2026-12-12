'use client';

import Image from 'next/image';
import {ArrowLeft, ArrowRight, CalendarDays, ChevronLeft, ChevronRight, MapPin, Play} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {cn} from '@/lib/cn';
import {homeHeroSlides, getEvent, getVenue} from '@/data/catalog';
import {formatMonthDay, formatTime, pick} from '@/lib/format';
import type {AppLocale} from '@/i18n/routing';
import type {EventItem, LocalizedText} from '@/lib/types';

interface Slide {
  eventSlug: string;
  image: string;
  eyebrow: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  cta: LocalizedText;
  secondary: LocalizedText;
  event?: EventItem;
  venueName?: LocalizedText;
}

function localSlides(): Slide[] {
  return homeHeroSlides.map((slide) => {
    const event = getEvent(slide.eventSlug);
    const venue = event ? getVenue(event.venueSlug) : undefined;
    return {...slide, event, venueName: venue?.name};
  });
}

function apiSlides(events: EventItem[]): Slide[] {
  return events.slice(0, 3).map((event) => ({
    eventSlug: event.slug,
    image: event.banner || event.image,
    eyebrow: event.organizer,
    title: event.title,
    description:
      event.subtitle.fa || event.subtitle.en ? event.subtitle : event.genre,
    cta: {fa: 'خرید بلیت', en: 'Book tickets'},
    secondary: {fa: 'جزئیات اجرا', en: 'Event details'},
    event,
    venueName: event.venueName,
  }));
}

export function HeroCarousel({events}: {events?: EventItem[]}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('Home');
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = useMemo(
    () => (events && events.length ? apiSlides(events) : localSlides()),
    [events],
  );

  useEffect(() => {
    if (paused || slides.length === 0) return;
    const timer = window.setInterval(
      () => setActive((current) => (current + 1) % slides.length),
      7000,
    );
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const slide = slides[active % Math.max(slides.length, 1)];
  const event = slide.event;
  const venueName = slide.venueName;

  function next() {
    setActive((current) => (current + 1) % slides.length);
  }

  function prev() {
    setActive((current) => (current - 1 + slides.length) % slides.length);
  }

  return (
    <section
      className="mk-media relative min-h-[660px] overflow-hidden bg-[#09090b] sm:min-h-[700px] lg:min-h-[760px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label={locale === 'fa' ? 'رویدادهای ویژه' : 'Featured events'}
    >
      {slides.map((item, index) => (
        <div
          key={item.eventSlug}
          className={cn(
            'absolute inset-0 transition-opacity duration-[1200ms] ease-out',
            active === index ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
          aria-hidden={active !== index}
        >
          <Image
            src={item.image}
            alt={pick(item.title, locale).replace('\n', ' ')}
            fill
            priority={index === 0}
            className={cn(
              'object-cover object-center transition duration-[7000ms] ease-out',
              active === index ? 'scale-105' : 'scale-100',
            )}
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,9,11,.94)_0%,rgba(9,9,11,.72)_38%,rgba(9,9,11,.18)_72%,rgba(9,9,11,.42)_100%)] rtl:bg-[linear-gradient(-90deg,rgba(9,9,11,.94)_0%,rgba(9,9,11,.72)_38%,rgba(9,9,11,.18)_72%,rgba(9,9,11,.42)_100%)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-black/20" />
        </div>
      ))}
      <div className="absolute inset-0 grain" />

      <div className="container-page relative flex min-h-[660px] flex-col justify-center pb-32 pt-14 sm:min-h-[700px] lg:min-h-[760px] lg:pb-40">
        <div className="max-w-[620px]">
          <div key={`${active}-eyebrow`} className="animate-fade-up">
            <p className="eyebrow mb-5">{pick(slide.eyebrow, locale)}</p>
            <h1 className="font-display text-[2.7rem] font-black leading-[1.05] tracking-[-0.045em] text-white text-shadow-hero sm:text-6xl lg:text-[4.4rem]">
              {pick(slide.title, locale).split('\n').map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </h1>
            <p className="mt-5 max-w-md text-[14px] leading-7 text-white/65 sm:text-[15px]">
              {pick(slide.description, locale)}
            </p>
          </div>

          {event && (
            <div
              key={`${active}-meta`}
              className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-white/60 animate-fade-up"
              style={{animationDelay: '100ms'}}
            >
              <span className="flex items-center gap-1.5">
                <CalendarDays className="size-3.5 text-rose-300/80" />
                {formatMonthDay(event.date, locale)}
              </span>
              {event.showtimes[0] && (
                <span className="flex items-center gap-1.5">
                  <span className="size-1 rounded-full bg-rose-400" />
                  {locale === 'fa' ? 'سانس' : 'Show'} {formatTime(event.showtimes[0].time, locale)}
                </span>
              )}
              {venueName && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-rose-300/80" />
                  {pick(venueName, locale)}
                </span>
              )}
            </div>
          )}

          <div
            key={`${active}-actions`}
            className="mt-8 flex flex-wrap items-center gap-3 animate-fade-up"
            style={{animationDelay: '180ms'}}
          >
            <Link
              href={`/events/${slide.eventSlug}`}
              className="btn-base btn-primary group h-12 !rounded-full !px-6 text-[13px] shadow-glow"
            >
              {pick(slide.cta, locale)}
              {locale === 'fa' ? (
                <ArrowLeft className="size-4 transition group-hover:-translate-x-1" />
              ) : (
                <ArrowRight className="size-4 transition group-hover:translate-x-1" />
              )}
            </Link>
            <Link
              href={`/events/${slide.eventSlug}`}
              className="btn-base h-12 !rounded-full border border-white/15 bg-white/[.06] !px-6 text-[13px] text-white backdrop-blur-md transition hover:bg-white/[.12]"
            >
              <Play className="size-3.5 fill-current" />
              {pick(slide.secondary, locale)}
            </Link>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-[5.8rem] hidden items-center justify-between lg:flex">
          <div className="flex items-center gap-3">
            <span className="font-display text-[11px] font-semibold text-white/40">
              0{active + 1}
            </span>
            <div className="flex items-center gap-1.5">
              {slides.map((item, index) => (
                <button
                  key={item.eventSlug}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={
                    locale === 'fa' ? `اسلاید ${index + 1}` : `Slide ${index + 1}`
                  }
                  className={cn(
                    'relative h-[3px] overflow-hidden rounded-full bg-white/20 transition-all',
                    active === index ? 'w-12 bg-white/30' : 'w-5 hover:bg-white/40',
                  )}
                >
                  {active === index && (
                    <span
                      className={cn(
                        'absolute inset-y-0 start-0 bg-rose-400',
                        paused ? 'w-full' : 'animate-[slide-progress_7s_linear_forwards]',
                      )}
                    />
                  )}
                </button>
              ))}
            </div>
            <span className="font-display text-[11px] font-semibold text-white/30">
              0{slides.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label={locale === 'fa' ? 'اسلاید قبلی' : 'Previous slide'}
              className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-black/20 text-white/70 backdrop-blur transition hover:border-white/35 hover:text-white"
            >
              <ChevronLeft className="size-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={locale === 'fa' ? 'اسلاید بعدی' : 'Next slide'}
              className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-black/20 text-white/70 backdrop-blur transition hover:border-white/35 hover:text-white"
            >
              <ChevronRight className="size-4 rtl:rotate-180" />
            </button>
          </div>
        </div>

        <div className="absolute end-5 top-1/2 hidden -translate-y-1/2 xl:flex">
          <div className="flex flex-col items-center gap-3">
            <span className="writing-vertical text-[9px] uppercase tracking-[0.3em] text-white/25">
              Aryotik · Live culture
            </span>
            <span className="h-14 w-px bg-gradient-to-b from-white/30 to-transparent" />
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#09090b] to-transparent" />
      <style>{`@keyframes slide-progress {from {width:0} to {width:100%}}`}</style>
      <span className="sr-only">{t('scrollHint')}</span>
    </section>
  );
}
