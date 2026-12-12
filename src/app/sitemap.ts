import type {MetadataRoute} from 'next';
import {loadArtists, loadCategories, loadEvents, loadVenues} from '@/lib/api-server';

const BASE = 'https://aryotik.com';
const LOCALES = ['fa', 'en'] as const;
const DEFAULT_LOCALE = 'fa';

type ChangeFrequency = MetadataRoute.Sitemap[number]['changeFrequency'];

function localized(
  path: string,
  options: {
    lastModified?: Date;
    changeFrequency?: ChangeFrequency;
    priority?: number;
  } = {},
): MetadataRoute.Sitemap {
  const {lastModified, changeFrequency = 'weekly', priority = 0.7} = options;
  const languages = Object.fromEntries(
    LOCALES.map((locale) => [locale, `${BASE}/${locale}${path}`]),
  );
  languages['x-default'] = `${BASE}/${DEFAULT_LOCALE}${path}`;

  return LOCALES.map((locale) => ({
    url: `${BASE}/${locale}${path}`,
    lastModified,
    changeFrequency,
    priority,
    alternates: {languages},
  }));
}

function safeDate(value: string): Date {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, events, venues, artists] = await Promise.all([
    loadCategories(),
    loadEvents({limit: 100}),
    loadVenues(),
    loadArtists(),
  ]);
  const today = new Date();

  const staticPaths: Array<{
    path: string;
    priority: number;
    changeFrequency?: ChangeFrequency;
  }> = [
    {path: '', priority: 1, changeFrequency: 'daily'},
    {path: '/events', priority: 0.95, changeFrequency: 'daily'},
    {path: '/venues', priority: 0.8},
    {path: '/artists', priority: 0.8},
    {path: '/partner', priority: 0.7},
    {path: '/about', priority: 0.6, changeFrequency: 'monthly'},
    {path: '/faq', priority: 0.6, changeFrequency: 'monthly'},
    {path: '/guide', priority: 0.6, changeFrequency: 'monthly'},
    {path: '/contact', priority: 0.5, changeFrequency: 'monthly'},
    {path: '/support', priority: 0.5, changeFrequency: 'monthly'},
    {path: '/terms', priority: 0.4, changeFrequency: 'yearly'},
    {path: '/privacy', priority: 0.4, changeFrequency: 'yearly'},
    {path: '/refunds', priority: 0.4, changeFrequency: 'yearly'},
  ];

  return [
    ...staticPaths.flatMap((entry) =>
      localized(entry.path, {
        lastModified: today,
        changeFrequency: entry.changeFrequency,
        priority: entry.priority,
      }),
    ),
    ...categories.flatMap((category) =>
      localized(`/categories/${category.slug}`, {
        lastModified: today,
        changeFrequency: 'daily',
        priority: 0.85,
      }),
    ),
    ...events.flatMap((event) =>
      localized(`/events/${event.slug}`, {
        lastModified: safeDate(event.date),
        priority: 0.9,
      }),
    ),
    ...venues.flatMap((venue) =>
      localized(`/venues/${venue.slug}`, {lastModified: today, priority: 0.7}),
    ),
    ...artists.flatMap((artist) =>
      localized(`/artists/${artist.slug}`, {lastModified: today, priority: 0.7}),
    ),
  ];
}
