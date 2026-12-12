/**
 * Mock data for the flight-number page, shaped like what the page would get from the API: a flight designator
 * (airline + number), the route, the scheduled times in LOCAL time of each airport, operating days, and optional
 * blocks that may be missing (terminal, aircraft, baggage, on-time, price). `scenario` removes data on purpose so every
 * version shows its partial / empty / error states. Select with `?scenario=partial|empty|loading|error|noprice`.
 * "Today" is fixed so screenshots do not drift.
 */
import type { Locale } from '@lab/i18n';

export type Bi = { ar: string; en: string };
export const TODAY = '2026-12-05';
/** The day the date-strip fares were last seen (a fare never shows without its date). */
export const DATES_SEEN = '2026-12-04';

export interface Airport {
  code: string;
  city: Bi;
  name: Bi;
  /** null when the terminal is not published. */
  terminal: string | null;
}

export interface Fare {
  amount: number;
  currency: string;
  /** ISO date the fare was last seen. A price never shows without it. */
  seen: string;
}

export interface DatePrice {
  iso: string;
  operates: boolean;
  /** null: the flight runs, but no fare has been seen for this date. */
  price: number | null;
}

export interface OnTime {
  /** % of arrivals within 15 minutes of schedule. */
  percent: number;
  days: number;
  flights: number;
  /** Average delay of the late ones, minutes. */
  avgDelay: number;
}

export interface Similar {
  number: string;
  airline: Bi;
  code: string;
  dep: string;
  arr: string;
  durationMin: number;
  days: number[];
  from: Fare | null;
}

export interface FlightData {
  number: string;
  airlineCode: string;
  airline: Bi;
  origin: Airport;
  destination: Airport;
  dep: string;
  arr: string;
  /** 1 when it lands the next calendar day. */
  arrDayOffset: number;
  durationMin: number;
  distanceKm: number | null;
  stops: number;
  /** 0 = Sunday .. 6 = Saturday. */
  days: number[];
  aircraft: Bi | null;
  baggage: { cabin: Bi; checked: Bi } | null;
  onTime: OnTime | null;
  from: Fare | null;
  dates: DatePrice[];
  similar: Similar[];
}

export type Scenario = 'default' | 'partial' | 'noprice' | 'empty' | 'loading' | 'error';

export function scenarioFromHash(): Scenario {
  const q = location.hash.split('?')[1] ?? '';
  const s = new URLSearchParams(q).get('scenario');
  return s === 'partial' || s === 'noprice' || s === 'empty' || s === 'loading' || s === 'error' ? s : 'default';
}

const RUH: Airport = {
  code: 'RUH',
  city: { ar: 'الرياض', en: 'Riyadh' },
  name: { ar: 'مطار الملك خالد الدولي', en: 'King Khalid International' },
  terminal: '3',
};
const CAI: Airport = {
  code: 'CAI',
  city: { ar: 'القاهرة', en: 'Cairo' },
  name: { ar: 'مطار القاهرة الدولي', en: 'Cairo International' },
  terminal: '3',
};

const OPERATES = [0, 1, 3, 5]; // Sun, Mon, Wed, Fri

export function addDays(iso: string, n: number): string {
  const d = parseIso(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function buildDates(withPrices: boolean): DatePrice[] {
  const prices = [612, 640, 598, 702, 655, 590, 688, 720, 610, 645, 699, 604, 631, 580];
  return Array.from({ length: 14 }, (_, i) => {
    const iso = addDays(TODAY, i + 1);
    const operates = OPERATES.includes(parseIso(iso).getUTCDay());
    // A gap on purpose: one operating date has no fare seen yet.
    const price = withPrices && operates && i !== 7 ? prices[i] : null;
    return { iso, operates, price };
  });
}

const SIMILAR: Similar[] = [
  { number: 'SV 303', airline: { ar: 'الخطوط السعودية', en: 'Saudia' }, code: 'SV', dep: '14:20', arr: '16:15', durationMin: 175, days: [0, 1, 2, 3, 4, 5, 6], from: { amount: 655, currency: 'SAR', seen: '2026-12-04' } },
  { number: 'XY 563', airline: { ar: 'طيران ناس', en: 'flynas' }, code: 'XY', dep: '07:45', arr: '09:40', durationMin: 175, days: [1, 3, 6], from: { amount: 548, currency: 'SAR', seen: '2026-12-03' } },
  { number: 'MS 641', airline: { ar: 'مصر للطيران', en: 'EgyptAir' }, code: 'MS', dep: '22:10', arr: '00:05', durationMin: 175, days: [0, 2, 4, 6], from: null },
];

export function flightScenario(s: Scenario): FlightData | null {
  if (s === 'empty') return null;
  const full: FlightData = {
    number: 'SV 301',
    airlineCode: 'SV',
    airline: { ar: 'الخطوط السعودية', en: 'Saudia' },
    origin: RUH,
    destination: CAI,
    dep: '09:05',
    arr: '10:55',
    arrDayOffset: 0,
    durationMin: 170,
    distanceKm: 1920,
    stops: 0,
    days: OPERATES,
    aircraft: { ar: 'إيرباص A320neo', en: 'Airbus A320neo' },
    baggage: {
      cabin: { ar: 'حقيبة يد واحدة حتى 7 كجم', en: 'One cabin bag up to 7 kg' },
      checked: { ar: 'حقيبة مسجلة 23 كجم في أغلب الأسعار', en: 'One 23 kg bag on most fares' },
    },
    onTime: { percent: 86, days: 90, flights: 38, avgDelay: 24 },
    from: { amount: 590, currency: 'SAR', seen: '2026-12-04' },
    dates: buildDates(true),
    similar: SIMILAR,
  };
  if (s === 'noprice') return { ...full, from: null, dates: buildDates(false), similar: SIMILAR.map((x) => ({ ...x, from: null })) };
  if (s === 'partial')
    return {
      ...full,
      origin: { ...RUH, terminal: null },
      destination: { ...CAI, terminal: null },
      distanceKm: null,
      aircraft: null,
      baggage: null,
      onTime: null,
      dates: buildDates(false),
      similar: SIMILAR.slice(0, 1),
    };
  return full;
}

// ---------- formatting (Latin digits in every locale, like the real site) ----------
const tag = (l: Locale) => (l === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB');

export function fmtDate(iso: string, l: Locale, o: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(tag(l), { ...o, timeZone: 'UTC' }).format(parseIso(iso));
}
export function dayLabel(dow: number, l: Locale, width: 'short' | 'long' = 'short'): string {
  // 2026-12-06 is a Sunday.
  return fmtDate(addDays('2026-12-06', dow), l, { weekday: width });
}
export function money(amount: number, currency: string, l: Locale): string {
  const text = new Intl.NumberFormat(tag(l), { style: 'currency', currency, currencyDisplay: 'code', maximumFractionDigits: 0 }).format(amount);
  return `⁦${text}⁩`; // isolate: the amount keeps its own direction inside RTL text
}
