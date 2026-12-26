export interface Env {
  DB: D1Database;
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
  groomFather: string;
  groomMother: string;
  brideFather: string;
  brideMother: string;
  parentsOnCover: boolean;
  brideFirst: boolean;
  autoScroll: boolean;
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
    groomFather: '',
    groomMother: '',
    brideFather: '',
    brideMother: '',
    parentsOnCover: false,
    brideFirst: false,
    autoScroll: true,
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
    lWishesSub: 'Leave a private note for the happy couple',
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

export const GOOGLE_FONT_SPECS: Record<string, string> = {
  'Alex Brush': 'family=Alex+Brush',
  'Pinyon Script': 'family=Pinyon+Script',
  'Great Vibes': 'family=Great+Vibes',
  'Allura': 'family=Allura',
  'Cormorant Garamond': 'family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500',
  'Cinzel': 'family=Cinzel:wght@400;500;600',
  'Playfair Display': 'family=Playfair+Display:ital,wght@0,500;0,600;1,500',
  'Bodoni Moda': 'family=Bodoni+Moda:ital,wght@0,400;0,600;1,400',
  'Italiana': 'family=Italiana',
  'Amiri': 'family=Amiri:ital,wght@0,400;0,700;1,400',
  'Aref Ruqaa': 'family=Aref+Ruqaa:wght@400;700',
  'Reem Kufi': 'family=Reem+Kufi:wght@400;600',
  'Montserrat': 'family=Montserrat:wght@300;400;500;600',
  'Jost': 'family=Jost:wght@300;400;500',
  'Lora': 'family=Lora:ital,wght@0,400;0,500;1,400',
  'EB Garamond': 'family=EB+Garamond:ital,wght@0,400;0,500;1,400',
  'Plus Jakarta Sans': 'family=Plus+Jakarta+Sans:wght@300;400;500;600',
  'Cairo': 'family=Cairo:wght@300;400;600',
  'Tajawal': 'family=Tajawal:wght@300;400;500;700',
};

export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    const [, r, g, b] = trimmed.toLowerCase();
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

export function sanitizeFont(value: unknown, fallback: string): string {
  if (typeof value === 'string' && Object.prototype.hasOwnProperty.call(GOOGLE_FONT_SPECS, value)) {
    return value;
  }
  return fallback;
}

export function sanitizeHttpUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim().slice(0, 1000);
  if (!trimmed) return '';
  if (/[\s"'<>()\\]/.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return trimmed;
  } catch {
    return '';
  }
  return '';
}

export function sanitizeMediaUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim().slice(0, 1000);
  if (!trimmed) return '';
  if (/^\/media\/[a-zA-Z0-9._-]+$/.test(trimmed)) return trimmed;
  return sanitizeHttpUrl(trimmed);
}

function clampStr(value: unknown, fallback: string, maxLen: number): string {
  return typeof value === 'string' ? value.slice(0, maxLen) : fallback;
}

function sanitizeEventItem(raw: unknown, fallbackDate: string, idx: number): WeddingEventItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const e = raw as Partial<WeddingEventItem>;
  const dateStr = typeof e.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.date) ? e.date : fallbackDate;
  const timeStr = typeof e.time === 'string' && /^\d{2}:\d{2}$/.test(e.time) ? e.time : '18:30';
  return {
    id: typeof e.id === 'string' && e.id.trim() ? e.id.trim().slice(0, 64) : `evt-${idx + 1}`,
    title: clampStr(e.title, '', 120),
    date: dateStr,
    time: timeStr,
    venue: clampStr(e.venue, '', 200),
    address: clampStr(e.address, '', 300),
    mapsUrl: sanitizeHttpUrl(e.mapsUrl),
    dressCode: clampStr(e.dressCode, '', 120),
  };
}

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
  const safeEvents = Array.isArray(raw.events)
    ? raw.events
        .slice(0, 20)
        .map((item, idx) => sanitizeEventItem(item, date, idx))
        .filter((item): item is WeddingEventItem => item !== null)
    : base.events;

  return {
    ...base,
    intro: clampStr(raw.intro, base.intro, 200),
    invite: clampStr(raw.invite, base.invite, 200),
    message: clampStr(raw.message, base.message, 2000),
    schedule: clampStr(raw.schedule, base.schedule, 3000),
    closing: clampStr(raw.closing, base.closing, 200),
    rsvpName: clampStr(raw.rsvpName, base.rsvpName, 160),
    rsvpPhone: clampStr(raw.rsvpPhone, base.rsvpPhone, 40),
    rsvpBy: clampStr(raw.rsvpBy, base.rsvpBy, 200),
    bgImage: sanitizeMediaUrl(raw.bgImage),
    photo: sanitizeMediaUrl(raw.photo),
    music: sanitizeMediaUrl(raw.music),
    bgColor: sanitizeHexColor(raw.bgColor, base.bgColor),
    surfaceColor: sanitizeHexColor(raw.surfaceColor, base.surfaceColor),
    envelopeColor: sanitizeHexColor(raw.envelopeColor, sanitizeHexColor(raw.accent, base.envelopeColor)),
    ink: sanitizeHexColor(raw.ink, base.ink),
    accent: sanitizeHexColor(raw.accent, base.accent),
    nameFont: sanitizeFont(raw.nameFont, base.nameFont),
    bodyFont: sanitizeFont(raw.bodyFont, base.bodyFont),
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
    photoCaption: clampStr(raw.photoCaption, base.photoCaption, 200),
    photoOnCover: Boolean(raw.photoOnCover),
    groomFather: clampStr(raw.groomFather, base.groomFather, 120),
    groomMother: clampStr(raw.groomMother, base.groomMother, 120),
    brideFather: clampStr(raw.brideFather, base.brideFather, 120),
    brideMother: clampStr(raw.brideMother, base.brideMother, 120),
    parentsOnCover: Boolean(raw.parentsOnCover),
    brideFirst: Boolean(raw.brideFirst),
    autoScroll: raw.autoScroll !== undefined ? Boolean(raw.autoScroll) : base.autoScroll,
    lOpen: clampStr(raw.lOpen, base.lOpen, 120) || base.lOpen,
    lDear: clampStr(raw.lDear, base.lDear, 60) || base.lDear,
    lSaveTheDate: clampStr(raw.lSaveTheDate, base.lSaveTheDate, 120) || base.lSaveTheDate,
    lConfirmBtn: clampStr(raw.lConfirmBtn, base.lConfirmBtn, 120) || base.lConfirmBtn,
    lCount: clampStr(raw.lCount, base.lCount, 120) || base.lCount,
    lDone: clampStr(raw.lDone, base.lDone, 200) || base.lDone,
    lEvents: clampStr(raw.lEvents, base.lEvents, 120) || base.lEvents,
    lCal: clampStr(raw.lCal, base.lCal, 120) || base.lCal,
    lMap: clampStr(raw.lMap, base.lMap, 120) || base.lMap,
    lProg: clampStr(raw.lProg, base.lProg, 120) || base.lProg,
    lRsvp:
      typeof raw.lRsvp === 'string' && raw.lRsvp && raw.lRsvp !== 'RSVP'
        ? raw.lRsvp.slice(0, 120)
        : base.lRsvp,
    lWa: clampStr(raw.lWa, base.lWa, 120) || base.lWa,
    lWishes: clampStr(raw.lWishes, base.lWishes, 120) || base.lWishes,
    lWishesSub: clampStr(raw.lWishesSub, base.lWishesSub, 200),
    particles: raw.particles !== undefined ? Boolean(raw.particles) : base.particles,
    events: safeEvents,
    overlay:
      typeof raw.overlay === 'number' && Number.isFinite(raw.overlay)
        ? Math.max(0, Math.min(0.85, raw.overlay))
        : base.overlay,
    rtl: Boolean(raw.rtl),
    musicOn: raw.musicOn !== undefined ? Boolean(raw.musicOn) : base.musicOn,
    enableRsvpForm: raw.enableRsvpForm !== undefined ? Boolean(raw.enableRsvpForm) : base.enableRsvpForm,
    enableWishes: raw.enableWishes !== undefined ? Boolean(raw.enableWishes) : base.enableWishes,
  };
}
