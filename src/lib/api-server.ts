/**
 * Server-side data loaders. Each loader talks to the FastAPI backend and falls
 * back to the bundled local catalog when the API is unreachable, so the store
 * still renders during offline builds.
 */
import 'server-only';

import {apiFetch} from '@/lib/api';
import {mapArtist, mapCategory, mapCity, mapEvent, mapVenue} from '@/lib/api-adapters';
import * as local from '@/data/catalog';
import type {Artist, CategoryDefinition, City, EventItem, Venue} from '@/lib/types';

const LIST_REVALIDATE = 30;
const DETAIL_REVALIDATE = 15;

export interface HomeContent {
  banners: any[];
  categories: CategoryDefinition[];
  cities: City[];
  featured: EventItem[];
  trending: EventItem[];
  vip: EventItem[];
  cinema: EventItem[];
  concerts: EventItem[];
  venues: Venue[];
  artists: Artist[];
}

export interface EventQuery {
  category?: string;
  city?: string;
  search?: string;
  artist_id?: number | string;
  date_from?: string;
  date_to?: string;
  min_price?: number;
  max_price?: number;
  status?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

function toQuery(params: EventQuery): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export async function loadEvents(query: EventQuery = {}): Promise<EventItem[]> {
  try {
    const data = await apiFetch<{items: any[]}>(
      `/public/events${toQuery(query)}`,
      {revalidate: LIST_REVALIDATE},
    );
    return (data.items ?? []).map(mapEvent);
  } catch {
    return local.events;
  }
}

export async function loadEvent(slug: string): Promise<EventItem | undefined> {
  try {
    const data = await apiFetch<any>(`/public/events/${slug}`, {
      revalidate: DETAIL_REVALIDATE,
    });
    return mapEvent(data);
  } catch {
    return local.getEvent(slug);
  }
}

export async function loadAvailability(
  showtimeId: string,
): Promise<import('@/lib/booking-api').ApiAvailability | null> {
  try {
    return await apiFetch(`/booking/showtimes/${showtimeId}/availability`, {
      cache: 'no-store',
    });
  } catch {
    return null;
  }
}

export async function loadVenues(): Promise<Venue[]> {
  try {
    const data = await apiFetch<{items: any[]}>(`/public/venues?limit=60`, {
      revalidate: LIST_REVALIDATE,
    });
    return (data.items ?? []).map(mapVenue);
  } catch {
    return local.venues;
  }
}

export async function loadVenue(slug: string): Promise<Venue | undefined> {
  try {
    const data = await apiFetch<any>(`/public/venues/${slug}`, {
      revalidate: DETAIL_REVALIDATE,
    });
    return mapVenue(data);
  } catch {
    return local.getVenue(slug);
  }
}

export async function loadVenueDetail(
  slug: string,
): Promise<{venue: Venue; events: EventItem[]} | undefined> {
  try {
    const data = await apiFetch<any>(`/public/venues/${slug}`, {
      revalidate: DETAIL_REVALIDATE,
    });
    return {
      venue: mapVenue(data),
      events: (data.upcoming_events ?? []).map(mapEvent),
    };
  } catch {
    const venue = local.getVenue(slug);
    if (!venue) return undefined;
    return {venue, events: local.getEventsByVenue(slug)};
  }
}

export async function loadArtists(): Promise<Artist[]> {
  try {
    const data = await apiFetch<{items: any[]}>(`/public/artists?limit=60`, {
      revalidate: LIST_REVALIDATE,
    });
    return (data.items ?? []).map(mapArtist);
  } catch {
    return local.artists;
  }
}

export async function loadArtist(slug: string): Promise<Artist | undefined> {
  try {
    const data = await apiFetch<any>(`/public/artists/${slug}`, {
      revalidate: DETAIL_REVALIDATE,
    });
    return mapArtist(data);
  } catch {
    return local.getArtist(slug);
  }
}

export async function loadArtistDetail(
  slug: string,
): Promise<{artist: Artist; events: EventItem[]} | undefined> {
  try {
    const data = await apiFetch<any>(`/public/artists/${slug}`, {
      revalidate: DETAIL_REVALIDATE,
    });
    return {
      artist: mapArtist(data),
      events: (data.upcoming_events ?? []).map(mapEvent),
    };
  } catch {
    const artist = local.getArtist(slug);
    if (!artist) return undefined;
    return {artist, events: local.getEventsByArtist(slug)};
  }
}

export async function loadCategories(): Promise<CategoryDefinition[]> {
  try {
    const data = await apiFetch<{items: any[]}>('/public/categories', {
      revalidate: 300,
    });
    return (data.items ?? []).map(mapCategory);
  } catch {
    return local.categories;
  }
}

export async function loadHome(): Promise<HomeContent> {
  try {
    const [home, artists] = await Promise.all([
      apiFetch<any>('/public/home', {revalidate: LIST_REVALIDATE}),
      apiFetch<{items: any[]}>('/public/artists?limit=6', {
        revalidate: LIST_REVALIDATE,
      }),
    ]);
    return {
      banners: home.hero_banners ?? [],
      categories: (home.categories ?? []).map(mapCategory),
      cities: (home.cities ?? []).map(mapCity),
      featured: (home.featured_events ?? []).map(mapEvent),
      trending: (home.trending_events ?? []).map(mapEvent),
      vip: (home.vip_celebrity_events ?? []).map(mapEvent),
      cinema: (home.cinema_now_showing ?? []).map(mapEvent),
      concerts: (home.concert_events ?? []).map(mapEvent),
      venues: (home.popular_venues ?? []).map(mapVenue),
      artists: (artists.items ?? []).map(mapArtist),
    };
  } catch {
    return {
      banners: [],
      categories: local.categories,
      cities: local.cities,
      featured: local.getPremiumEvents(),
      trending: local.getTrendingEvents(5),
      vip: local.getPremiumEvents(),
      cinema: local.getNowShowing(),
      concerts: local.events.filter((event) => event.category === 'concert'),
      venues: local.venues.slice(0, 4),
      artists: local.artists.slice(0, 6),
    };
  }
}