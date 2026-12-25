export interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  ADMIN_PASSWORD: string;
  SESSION_SECRET?: string;
}

export interface WeddingEventItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  venue: string;
  address: string;
  mapsUrl: string;
  dressCode?: string;
}

export type CardStyle = 'editorial' | 'arch' | 'ticket' | 'ribbon-top' | 'frosted' | 'minimal';
export type OrnamentStyle = 'botanical' | 'floral-wreath' | 'art-deco' | 'arabesque' | 'celestial' | 'minimal';
export type AnimationStyle = 'gentle-rise' | 'editorial-scale' | 'curtain-glide' | 'cinematic-fade' | 'none';
export type NameScale = 'compact' | 'classic' | 'grand';
export type EnvelopeStyle =
  | 'floral-liner'
  | 'arched-flap'
  | 'velvet-ribbon'
  | 'gilded-frame'
  | 'pocket-fold'
  | 'botanical-vellum';
export type SealStyle =
  | 'round-wax'
  | 'floral-crest'
  | 'royal-crown'
  | 'heart-wax'
  | 'gold-octagon'
  | 'ribbon-bow';
export type CalendarStyle =
  | 'monthly-heart'
  | 'monthly-ring'
  | 'editorial-split'
  | 'flip-card'
  | 'arch-plaque'
  | 'ribbon-banner';
export type PhotoStyle = 'arch' | 'oval' | 'polaroid' | 'circle' | 'scalloped' | 'museum-mounts';
export type PhotoSize = 'small' | 'medium' | 'large';
export type PhotoPosition = 'top' | 'center' | 'bottom';
export type PhotoFilter = 'none' | 'warm' | 'bw' | 'vintage' | 'soft';

export interface WeddingConfig {
  intro: string;
  invite: string;
  message: string;
  schedule: string;
  closing: string;
  rsvpName: string;
  rsvpPhone: string;
  rsvpBy: string;
  enableRsvpForm: boolean;
  enableWishes: boolean;
  bgImage: string;
  photo: string;
  music: string;
  overlay: number;
  bgColor: string;
  surfaceColor: string;
  envelopeColor: string;
  ink: string;
  accent: string;
  nameFont: string;
  bodyFont: string;
  nameScale: NameScale;
  cardStyle: CardStyle;
  ornamentStyle: OrnamentStyle;
  animationStyle: AnimationStyle;
  envelopeStyle: EnvelopeStyle;
  sealStyle: SealStyle;
  calendarStyle: CalendarStyle;
  photoStyle: PhotoStyle;
  photoSize: PhotoSize;
  photoPosition: PhotoPosition;
  photoZoom: number;
  photoFilter: PhotoFilter;
  photoCaption: string;
  photoOnCover: boolean;
  particles: boolean;
  rtl: boolean;
  musicOn: boolean;
  events: WeddingEventItem[];
  // Editable UI labels
  lOpen: string;
  lDear: string;
  lSaveTheDate: string;
  lConfirmBtn: string;
  lCount: string;
  lDone: string;
  lEvents: string;
  lCal: string;
  lMap: string;
  lProg: string;
  lRsvp: string;
  lWa: string;
  lWishes: string;
  lWishesSub: string;
}

export interface WeddingRow {
  id: string;
  slug: string;
  couple_token: string;
  groom: string;
  bride: string;
  event_date: string;
  event_time: string;
  config_json: string;
  created_at: string;
  updated_at: string;
}

export interface Wedding {
  id: string;
  slug: string;
  coupleToken: string;
  groom: string;
  bride: string;
  date: string;
  time: string;
  config: WeddingConfig;
  createdAt: string;
  updatedAt: string;
}

export interface Guest {
  id: string;
  weddingId: string;
  token: string;
  name: string;
  maxSeats: number | null;
  note: string;
  createdAt: string;
  rsvp?: Rsvp | null;
}

export interface Rsvp {
  id: string;
  weddingId: string;
  guestId: string | null;
  guestName: string;
  attending: boolean;
  guestCount: number;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface Wish {
  id: string;
  weddingId: string;
  authorName: string;
  message: string;
  createdAt: string;
}

export function defaultWeddingConfig(groom = 'Omar', bride = 'Laila', date = '2027-03-12'): WeddingConfig {
  return {
    intro: 'Together with their families',
    invite: 'joyfully invite you to celebrate their wedding',
    message: 'Your presence is the greatest gift as we begin our life together.\nWe would love to share this special day with you.',
    schedule: '6:30 PM | Guests arrive\n7:30 PM | Ceremony & Katb el-Ketab\n8:30 PM | Grand Entrance & First Dance\n9:15 PM | Dinner\n11:30 PM | Last Dance',
    closing: `With love, ${groom} & ${bride}`,
    rsvpName: `Questions? Contact ${groom}`,
    rsvpPhone: '+20 10 0000 0000',
    rsvpBy: 'Kindly reply by February 20, 2027',
    enableRsvpForm: true,
    enableWishes: true,
    bgImage: '',
    photo: '',
    music: '',
    overlay: 0.22,
    bgColor: '#f7f3eb',
    surfaceColor: '#fffdf9',
    envelopeColor: '#a8844c',
    ink: '#2b241d',
    accent: '#a8844c',
    nameFont: 'Alex Brush',
    bodyFont: 'Montserrat',
    nameScale: 'classic',
    cardStyle: 'editorial',
    ornamentStyle: 'botanical',
    animationStyle: 'gentle-rise',
    envelopeStyle: 'floral-liner',
    sealStyle: 'round-wax',
    calendarStyle: 'monthly-heart',
    photoStyle: 'arch',
    photoSize: 'medium',
    photoPosition: 'center',
    photoZoom: 1,
    photoFilter: 'none',
    photoCaption: '',
    photoOnCover: false,
    particles: true,
    rtl: false,
    musicOn: true,
    events: [
      {
        id: 'evt-1',
        title: 'Wedding Ceremony',
        date,
        time: '18:30',
        venue: 'Cairo Marriott Hotel',
        address: 'Zamalek, Cairo',
        mapsUrl: '',
        dressCode: 'Formal / Black Tie Optional',
      },
      {
        id: 'evt-2',
        title: 'Dinner & Reception',
        date,
        time: '20:30',
        venue: 'Four Seasons Hotel Cairo at Nile Plaza',
        address: 'Garden City, Cairo',
        mapsUrl: '',
        dressCode: '',
      },
    ],
    lOpen: 'Tap the seal to open',
    lDear: 'Dear',
    lSaveTheDate: 'Save the Date',
    lConfirmBtn: 'Confirm Your Attendance',
    lCount: 'Counting Down',
    lDone: 'The celebration has begun!',
    lEvents: 'Venue & Location',
    lCal: 'Add to Calendar',
    lMap: 'Open in Google Maps',
    lProg: 'The Evening',
    lRsvp: 'Attendance',
    lWa: 'Message on WhatsApp',
    lWishes: 'Wishes & Blessings',
    lWishesSub: 'Leave a note for the happy couple',
  };
}

const CARD_STYLES: CardStyle[] = ['editorial', 'arch', 'ticket', 'ribbon-top', 'frosted', 'minimal'];
const ORNAMENT_STYLES: OrnamentStyle[] = ['botanical', 'floral-wreath', 'art-deco', 'arabesque', 'celestial', 'minimal'];
const ANIM_STYLES: AnimationStyle[] = ['gentle-rise', 'editorial-scale', 'curtain-glide', 'cinematic-fade', 'none'];
const NAME_SCALES: NameScale[] = ['compact', 'classic', 'grand'];
const ENVELOPE_STYLES: EnvelopeStyle[] = [
  'floral-liner',
  'arched-flap',
  'velvet-ribbon',
  'gilded-frame',
  'pocket-fold',
  'botanical-vellum',
];
const SEAL_STYLES: SealStyle[] = [
  'round-wax',
  'floral-crest',
  'royal-crown',
  'heart-wax',
  'gold-octagon',
  'ribbon-bow',
];
const CALENDAR_STYLES: CalendarStyle[] = [
  'monthly-heart',
  'monthly-ring',
  'editorial-split',
  'flip-card',
  'arch-plaque',
  'ribbon-banner',
];
const PHOTO_STYLES: PhotoStyle[] = ['arch', 'oval', 'polaroid', 'circle', 'scalloped', 'museum-mounts'];
const PHOTO_SIZES: PhotoSize[] = ['small', 'medium', 'large'];
const PHOTO_POSITIONS: PhotoPosition[] = ['top', 'center', 'bottom'];
const PHOTO_FILTERS: PhotoFilter[] = ['none', 'warm', 'bw', 'vintage', 'soft'];

// Map legacy v2/v3 style names smoothly to their upgraded equivalents
const LEGACY_ENVELOPE: Record<string, EnvelopeStyle> = {
  'classic-paper': 'arched-flap',
  'velvet-luxe': 'velvet-ribbon',
  'minimal-modern': 'pocket-fold',
};
const LEGACY_SEAL: Record<string, SealStyle> = {
  'gold-monogram': 'gold-octagon',
};
const LEGACY_CAL: Record<string, CalendarStyle> = {
  heart: 'monthly-heart',
  ring: 'monthly-ring',
  'wax-dot': 'flip-card',
};

export function mergeConfig(
  raw: Partial<WeddingConfig> | null | undefined,
  groom: string,
  bride: string,
  date: string
): WeddingConfig {
  const base = defaultWeddingConfig(groom, bride, date);
  if (!raw || typeof raw !== 'object') return base;
  const rawEnv = String(raw.envelopeStyle || '');
  const rawSeal = String(raw.sealStyle || '');
  const rawCal = String(raw.calendarStyle || '');
  return {
    ...base,
    ...raw,
    surfaceColor: typeof raw.surfaceColor === 'string' && raw.surfaceColor ? raw.surfaceColor : base.surfaceColor,
    envelopeColor:
      typeof raw.envelopeColor === 'string' && raw.envelopeColor
        ? raw.envelopeColor
        : typeof raw.accent === 'string' && raw.accent
          ? raw.accent
          : base.envelopeColor,
    cardStyle: CARD_STYLES.includes(raw.cardStyle as CardStyle) ? (raw.cardStyle as CardStyle) : base.cardStyle,
    ornamentStyle: ORNAMENT_STYLES.includes(raw.ornamentStyle as OrnamentStyle)
      ? (raw.ornamentStyle as OrnamentStyle)
      : base.ornamentStyle,
    animationStyle: ANIM_STYLES.includes(raw.animationStyle as AnimationStyle)
      ? (raw.animationStyle as AnimationStyle)
      : base.animationStyle,
    nameScale: NAME_SCALES.includes(raw.nameScale as NameScale) ? (raw.nameScale as NameScale) : base.nameScale,
    envelopeStyle: ENVELOPE_STYLES.includes(rawEnv as EnvelopeStyle)
      ? (rawEnv as EnvelopeStyle)
      : LEGACY_ENVELOPE[rawEnv] || base.envelopeStyle,
    sealStyle: SEAL_STYLES.includes(rawSeal as SealStyle)
      ? (rawSeal as SealStyle)
      : LEGACY_SEAL[rawSeal] || base.sealStyle,
    calendarStyle: CALENDAR_STYLES.includes(rawCal as CalendarStyle)
      ? (rawCal as CalendarStyle)
      : LEGACY_CAL[rawCal] || base.calendarStyle,
    photoStyle: PHOTO_STYLES.includes(raw.photoStyle as PhotoStyle) ? (raw.photoStyle as PhotoStyle) : base.photoStyle,
    photoSize: PHOTO_SIZES.includes(raw.photoSize as PhotoSize) ? (raw.photoSize as PhotoSize) : base.photoSize,
    photoPosition: PHOTO_POSITIONS.includes(raw.photoPosition as PhotoPosition)
      ? (raw.photoPosition as PhotoPosition)
      : base.photoPosition,
    photoZoom:
      typeof raw.photoZoom === 'number' && Number.isFinite(raw.photoZoom)
        ? Math.max(1, Math.min(1.6, raw.photoZoom))
        : base.photoZoom,
    photoFilter: PHOTO_FILTERS.includes(raw.photoFilter as PhotoFilter)
      ? (raw.photoFilter as PhotoFilter)
      : base.photoFilter,
    photoCaption: typeof raw.photoCaption === 'string' ? raw.photoCaption : base.photoCaption,
    photoOnCover: Boolean(raw.photoOnCover),
    lSaveTheDate: typeof raw.lSaveTheDate === 'string' && raw.lSaveTheDate ? raw.lSaveTheDate : base.lSaveTheDate,
    lConfirmBtn: typeof raw.lConfirmBtn === 'string' && raw.lConfirmBtn ? raw.lConfirmBtn : base.lConfirmBtn,
    lRsvp: typeof raw.lRsvp === 'string' && raw.lRsvp && raw.lRsvp !== 'RSVP' ? raw.lRsvp : base.lRsvp,
    particles: raw.particles !== undefined ? Boolean(raw.particles) : base.particles,
    events: Array.isArray(raw.events) ? raw.events : base.events,
    overlay: typeof raw.overlay === 'number' && Number.isFinite(raw.overlay) ? raw.overlay : base.overlay,
    rtl: Boolean(raw.rtl),
    musicOn: raw.musicOn !== undefined ? Boolean(raw.musicOn) : base.musicOn,
    enableRsvpForm: raw.enableRsvpForm !== undefined ? Boolean(raw.enableRsvpForm) : base.enableRsvpForm,
    enableWishes: raw.enableWishes !== undefined ? Boolean(raw.enableWishes) : base.enableWishes,
  };
}
