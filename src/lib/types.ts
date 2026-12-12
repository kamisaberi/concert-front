import type {AppLocale} from '@/i18n/routing';

export type Locale = AppLocale;

export type LocalizedText = Record<Locale, string>;

export type LocalizedList = Record<Locale, string[]>;

export type EventCategory =
  | 'cinema'
  | 'concert'
  | 'theater'
  | 'celebrity'
  | 'comedy'
  | 'festival';

export type CityKey =
  | 'tehran'
  | 'isfahan'
  | 'kish'
  | 'gorgan'
  | 'tabriz'
  | 'shiraz';

export type SeatingMode = 'seated' | 'general' | 'hybrid';

export interface City {
  key: CityKey;
  name: LocalizedText;
}

export interface TicketTier {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  price: number;
  capacity: number;
  remaining: number;
  perks: LocalizedList;
  color: 'regular' | 'vip' | 'cip';
}

export interface Showtime {
  id: string;
  date: string;
  time: string;
  available: number;
  soldOut?: boolean;
  label?: LocalizedText;
}

export interface ArtistRef {
  slug: string;
  name: LocalizedText;
  role: LocalizedText;
  image: string;
  followers: string;
}

export interface VenueRef {
  slug: string;
  name: LocalizedText;
  city: CityKey;
  address: LocalizedText;
  capacity: number;
  image: string;
}

export interface EventItem {
  slug: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedList;
  category: EventCategory;
  city: CityKey;
  venueSlug: string;
  /** API-provided venue name (lets cards render without a global lookup). */
  venueName?: LocalizedText;
  artistSlugs: string[];
  date: string;
  endDate?: string;
  duration: number;
  ageRating: number;
  language: LocalizedText;
  genre: LocalizedText;
  image: string;
  banner: string;
  rating: number;
  reviewCount: number;
  mode: SeatingMode;
  status: 'on-sale' | 'coming-soon' | 'sold-out' | 'past';
  tiers: TicketTier[];
  showtimes: Showtime[];
  trending?: boolean;
  featured?: boolean;
  premium?: boolean;
  tags: LocalizedList;
  organizer: LocalizedText;
  director?: LocalizedText;
  gallery: string[];
}

export interface Venue extends VenueRef {
  about: LocalizedList;
  amenities: string[];
  gallery: string[];
  mapUrl: string;
  phone: string;
  upcomingEventSlugs: string[];
  upcomingCount?: number;
}

export interface Artist extends ArtistRef {
  bio: LocalizedList;
  city: CityKey;
  upcomingEventSlugs: string[];
  gallery: string[];
  genres: LocalizedList;
  verified: boolean;
  upcomingCount?: number;
}

export interface CategoryDefinition {
  slug: string;
  category: EventCategory;
  name: LocalizedText;
  description: LocalizedText;
  icon: string;
  image: string;
  accent: string;
}

export interface AccountTicket {
  id: string;
  eventSlug: string;
  orderId: string;
  date: string;
  time: string;
  venue: string;
  section: string;
  row: string;
  seat: string;
  tier: LocalizedText;
  status: 'upcoming' | 'past' | 'cancelled';
  qrValue: string;
  gate: string;
}

export interface OrderRecord {
  id: string;
  eventSlug: string;
  date: string;
  amount: number;
  status: 'paid' | 'refunded' | 'pending' | 'failed';
  paymentRef: string;
  method: LocalizedText;
  ticketCount: number;
}

export interface OrganizerEvent {
  id: string;
  slug: string;
  title: LocalizedText;
  image: string;
  date: string;
  venue: LocalizedText;
  city: CityKey;
  status: 'live' | 'draft' | 'pending' | 'ended';
  sold: number;
  capacity: number;
  gross: number;
  tiers: number;
}

export interface AdminOrder {
  id: string;
  apiId?: number;
  customer: LocalizedText;
  mobile: string;
  event: LocalizedText;
  amount: number;
  date: string;
  status: 'paid' | 'refunded' | 'pending' | 'failed';
  paymentRef: string;
  method: LocalizedText;
  seats: LocalizedText;
}
