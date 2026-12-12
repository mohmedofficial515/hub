import type { Locale } from '@lab/i18n';

/**
 * Mock data shaped like the planned API (`GET /flights/drafts`, `POST /flights/drafts/:id/resume`,
 * plan §5–§7). Amounts are SAR strings in the real API; plain numbers here.
 */

export type Step = 'passengers' | 'extras' | 'review' | 'payment';

export interface Bilingual {
  ar: string;
  en: string;
}

export interface SavedBooking {
  id: string;
  airline: Bilingual;
  flight: string;
  from: { code: string; city: Bilingual };
  to: { code: string; city: Bilingual };
  /** Local departure date (ISO day). */
  date: string;
  depTime: string;
  arrTime: string;
  durationMin: number;
  fareBrand: Bilingual;
  adults: number;
  stepReached: Step;
  seenTotal: number;
  currency: 'SAR';
  savedAt: string;
  /** min(first departure, savedAt + 30 days) */
  expiresAt: string;
  extras: Bilingual[];
}

export const RUH_IST: SavedBooking = {
  id: 'drf_8k2p',
  airline: { ar: 'طيران ناس', en: 'flynas' },
  flight: 'XY 123',
  from: { code: 'RUH', city: { ar: 'الرياض', en: 'Riyadh' } },
  to: { code: 'IST', city: { ar: 'إسطنبول', en: 'Istanbul' } },
  date: '2027-01-20',
  depTime: '15:45',
  arrTime: '19:55',
  durationMin: 310,
  fareBrand: { ar: 'الاقتصادية لايت', en: 'Economy Light' },
  adults: 2,
  stepReached: 'extras',
  seenTotal: 1240,
  currency: 'SAR',
  savedAt: '2026-11-26',
  expiresAt: '2026-12-26',
  extras: [
    { ar: 'المقعد 14A', en: 'Seat 14A' },
    { ar: 'حقيبة 23 كغ', en: 'Bag 23 kg' },
  ],
};

export const CAI_JED: SavedBooking = {
  id: 'drf_3m9q',
  airline: { ar: 'مصر للطيران', en: 'EgyptAir' },
  flight: 'MS 641',
  from: { code: 'CAI', city: { ar: 'القاهرة', en: 'Cairo' } },
  to: { code: 'JED', city: { ar: 'جدة', en: 'Jeddah' } },
  date: '2027-01-09',
  depTime: '09:20',
  arrTime: '11:35',
  durationMin: 135,
  fareBrand: { ar: 'الاقتصادية', en: 'Economy' },
  adults: 1,
  stepReached: 'payment',
  seenTotal: 980,
  currency: 'SAR',
  savedAt: '2026-11-29',
  expiresAt: '2026-12-29',
  extras: [],
};

/** Results for the draft's original search, with its stored sort (cheapest) and filters (direct, bag included). */
export interface ResultRow {
  airline: Bilingual;
  initials: string;
  flight: string;
  depTime: string;
  arrTime: string;
  durationMin: number;
  total: number;
  refundable: boolean;
  /** Same airline and nearest departure to the saved flight. */
  closest?: boolean;
}

export const RESULTS: ResultRow[] = [
  {
    airline: { ar: 'السعودية', en: 'Saudia' },
    initials: 'SV',
    flight: 'SV 263',
    depTime: '02:15',
    arrTime: '06:20',
    durationMin: 305,
    total: 1180,
    refundable: true,
  },
  {
    airline: { ar: 'طيران ناس', en: 'flynas' },
    initials: 'XY',
    flight: 'XY 125',
    depTime: '17:10',
    arrTime: '21:25',
    durationMin: 315,
    total: 1290,
    refundable: false,
    closest: true,
  },
  {
    airline: { ar: 'الخطوط التركية', en: 'Turkish Airlines' },
    initials: 'TK',
    flight: 'TK 145',
    depTime: '09:30',
    arrTime: '13:30',
    durationMin: 300,
    total: 1420,
    refundable: true,
  },
];

/* ---------- formatting (the site shows Latin digits in Arabic too) ---------- */

const intlLocale = (locale: Locale) => (locale === 'ar' ? 'ar-u-nu-latn' : 'en-GB');

export function money(amount: number, locale: Locale, currency = 'SAR'): string {
  const formatter = new Intl.NumberFormat(locale === 'ar' ? 'ar-u-nu-latn' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  });
  return formatter
    .formatToParts(amount)
    .map((part) => (part.type === 'currency' ? part.value.replace(/\.$/, '') : part.value))
    .join('')
    .replace(/‏/g, '');
}

export function day(iso: string, locale: Locale, withWeekday = true): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: withWeekday ? 'short' : undefined,
    day: 'numeric',
    month: 'short',
  }).format(new Date(`${iso}T12:00:00`));
}

export function duration(minutes: number, locale: Locale): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return locale === 'ar' ? `${h}س ${m}د` : `${h}h ${m}m`;
}
