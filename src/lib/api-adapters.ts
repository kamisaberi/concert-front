/**
 * Adapters: FastAPI response shapes → the frontend's existing domain types.
 * Keeping the mapping in one place means page/component code can stay close to
 * what it already consumed from `@/data/catalog`.
 */
import type {
  Artist,
  CategoryDefinition,
  City,
  EventItem,
  LocalizedList,
  LocalizedText,
  Showtime,
  TicketTier,
  Venue,
} from '@/lib/types';

type Json = Record<string, any>;

const FALLBACK_IMAGE = '/images/poster-naser.jpg';
const FALLBACK_BANNER = '/images/hero-concert.jpg';

export function text(value: unknown): LocalizedText {
  if (value && typeof value === 'object') {
    const v = value as Json;
    return {fa: String(v.fa ?? ''), en: String(v.en ?? '')};
  }
  return {fa: String(value ?? ''), en: String(value ?? '')};
}

export function listText(value: unknown): LocalizedList {
  if (value && typeof value === 'object') {
    const v = value as Json;
    return {
      fa: Array.isArray(v.fa) ? v.fa.map(String) : [],
      en: Array.isArray(v.en) ? v.en.map(String) : [],
    };
  }
  return {fa: [], en: []};
}

export function splitDateTime(iso?: string | null): {date: string; time: string} {
  if (!iso) return {date: '', time: ''};
  const date = iso.slice(0, 10);
  const time = iso.slice(11, 16);
  return {date, time};
}

const STATUS_MAP: Record<string, EventItem['status']> = {
  on_sale: 'on-sale',
  coming_soon: 'coming-soon',
  sold_out: 'sold-out',
  past: 'past',
};

const MODE_MAP: Record<string, EventItem['mode']> = {
  seated: 'seated',
  non_seated: 'general',
  general: 'general',
  hybrid: 'hybrid',
};

function mapShowtime(showtime: Json): Showtime {
  const {date, time} = splitDateTime(showtime.start_at);
  const available = (showtime.inventory ?? []).reduce(
    (sum: number, item: Json) => sum + Number(item.remaining ?? 0),
    0,
  );
  return {
    id: String(showtime.id),
    date,
    time,
    available,
    soldOut: available <= 0,
    label: text(showtime.label),
  };
}

function mapTier(tier: Json, firstShowtime?: Json): TicketTier {
  const inventory = (firstShowtime?.inventory ?? []).find(
    (item: Json) => item.tier_id === tier.id,
  );
  const remaining =
    inventory?.remaining !== undefined
      ? Number(inventory.remaining)
      : Number(tier.capacity ?? 0);
  return {
    id: String(tier.id),
    name: text(tier.name),
    description: text(tier.description),
    price: Number(tier.price_toman ?? 0),
    capacity: Number(tier.capacity ?? 0),
    remaining,
    perks: listText(tier.perks),
    color: (tier.color ?? 'regular') as TicketTier['color'],
  };
}

export function mapEvent(raw: Json): EventItem {
  const showtimes: Showtime[] = (raw.showtimes ?? []).map(mapShowtime);
  const tiers: TicketTier[] = (raw.tiers ?? []).map((tier: Json) =>
    mapTier(tier, raw.showtimes?.[0]),
  );
  const date = raw.date ? splitDateTime(raw.date).date : showtimes[0]?.date ?? '';
  const endDate = raw.end_date ? splitDateTime(raw.end_date).date : undefined;
  const venue = raw.venue ?? null;
  return {
    slug: String(raw.slug),
    title: text(raw.title),
    subtitle: text(raw.subtitle),
    description: listText(raw.description),
    category: raw.category ?? 'concert',
    city: (raw.city ?? 'tehran') as EventItem['city'],
    venueSlug: venue?.slug ?? '',
    venueName: venue?.name ? text(venue.name) : undefined,
    artistSlugs: (raw.artists ?? []).map((artist: Json) => String(artist.slug)),
    date,
    endDate,
    duration: Number(raw.duration ?? 120),
    ageRating: Number(raw.age_rating ?? 0),
    language: text(raw.language),
    genre: text(raw.genre),
    image: raw.image || FALLBACK_IMAGE,
    banner: raw.banner || raw.image || FALLBACK_BANNER,
    rating: Number(raw.rating ?? 0),
    reviewCount: Number(raw.review_count ?? 0),
    mode: MODE_MAP[raw.mode] ?? 'seated',
    status: STATUS_MAP[raw.status] ?? 'on-sale',
    tiers,
    showtimes,
    trending: Boolean(raw.trending),
    featured: Boolean(raw.featured),
    premium: Boolean(raw.premium),
    tags: listText(raw.tags),
    organizer: text(raw.organizer),
    gallery: raw.gallery ?? [],
  };
}

export function mapVenue(raw: Json): Venue {
  return {
    slug: String(raw.slug),
    name: text(raw.name),
    city: (raw.city ?? 'tehran') as Venue['city'],
    address: text(raw.address),
    capacity: Number(raw.capacity ?? 0),
    image: raw.image || '/images/venue-1.jpg',
    about: listText(raw.about),
    amenities: raw.amenities ?? [],
    gallery: raw.gallery ?? [],
    mapUrl: raw.map_url ?? '',
    phone: raw.phone ?? '',
    upcomingEventSlugs: (raw.upcoming_events ?? []).map((event: Json) => String(event.slug)),
    upcomingCount: Array.isArray(raw.upcoming_events)
      ? raw.upcoming_events.length
      : raw.active_events_count ?? undefined,
  };
}

export function mapArtist(raw: Json): Artist {
  return {
    slug: String(raw.slug),
    name: text(raw.name),
    role: text(raw.role),
    image: raw.image || '/images/artist-1.jpg',
    followers: String(raw.followers ?? '0'),
    city: (raw.city ?? 'tehran') as Artist['city'],
    bio: listText(raw.bio),
    upcomingEventSlugs: (raw.upcoming_events ?? []).map((event: Json) => String(event.slug)),
    gallery: raw.gallery ?? [],
    genres: listText(raw.genres),
    verified: Boolean(raw.verified),
    upcomingCount: Array.isArray(raw.upcoming_events)
      ? raw.upcoming_events.length
      : undefined,
  };
}

export function mapCategory(raw: Json): CategoryDefinition {
  return {
    slug: String(raw.slug),
    category: raw.category,
    name: text(raw.name),
    description: text(raw.description),
    icon: raw.icon ?? 'Sparkles',
    image: raw.image || FALLBACK_IMAGE,
    accent: raw.accent ?? '',
  };
}

export function mapCity(raw: Json): City {
  return {key: raw.key, name: text(raw.name)};
}