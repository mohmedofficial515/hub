import type { Locale } from '@lab/i18n';
import { intlLocale } from './money';
import { DIRECTIONS, FARES, PRICE_CHANGE, type Bilingual, type Direction, type Fare, type Segment } from './mock';

export const clockOf = (local: string) => local.slice(11, 16);
const dayMs = 86_400_000;
const msOf = (local: string) => Date.parse(`${local}Z`);

export function dayMonthOf(local: string, locale: Locale) {
  const date = new Date(`${local.slice(0, 10)}T00:00:00Z`);
  return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date);
}

export function dateOf(local: string, locale: Locale, long = false) {
  const date = new Date(`${local.slice(0, 10)}T00:00:00Z`);
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: long ? 'long' : 'short',
    day: 'numeric',
    month: long ? 'long' : 'short',
    timeZone: 'UTC',
  }).format(date);
}

export function dayOffsetOf(dep: string, arr: string) {
  return Math.round((Date.parse(`${arr.slice(0, 10)}T00:00:00Z`) - Date.parse(`${dep.slice(0, 10)}T00:00:00Z`)) / dayMs);
}

export function durationOf(minutes: number, locale: Locale) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (locale === 'ar') return h ? (m ? `${h} س ${m} د` : `${h} س`) : `${m} د`;
  return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
}

export const pick = (b: Bilingual, locale: Locale) => b[locale];

/** The gap between two segments of one direction. */
export interface Layover {
  minutes: number;
  /** The next flight leaves from another airport than the one you land at. */
  airportChange: boolean;
  /** The wait crosses local midnight. */
  overnight: boolean;
  /** A short one needs attention: under 90 minutes, or an airport change under 4 hours. */
  tight: boolean;
}

export function layoverBetween(a: Segment, b: Segment): Layover {
  const minutes = Math.round((msOf(b.departingAt) - msOf(a.arrivingAt)) / 60_000);
  const airportChange = a.destination.iata !== b.origin.iata;
  const overnight = a.arrivingAt.slice(0, 10) !== b.departingAt.slice(0, 10);
  return { minutes, airportChange, overnight, tight: minutes < 90 || (airportChange && minutes < 240) };
}

export function directionMinutes(d: Direction) {
  const first = d.segments[0];
  const last = d.segments[d.segments.length - 1];
  return Math.round((msOf(last.arrivingAt) - msOf(first.departingAt)) / 60_000);
}

export const fareById = (id: string): Fare => FARES.find((f) => f.id === id) ?? FARES[0];

export const travellerCount = (fare: Fare) => fare.price.lines.reduce((n, l) => n + l.count, 0);

/** "mm:ss" from seconds. */
export function mmss(seconds: number) {
  const s = Math.max(0, seconds);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function clockTime(ms: number, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale(locale), { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms));
}

/** Total trip length is the sum of both directions, door to door. */
export const tripMinutes = () => DIRECTIONS.reduce((n, d) => n + directionMinutes(d), 0);

const centsOf = (v: string) => {
  const [i, f = ''] = v.split('.');
  return BigInt(i + (f + '00').slice(0, 2));
};
const fromCents = (c: bigint) => {
  const s = (c < 0n ? -c : c).toString().padStart(3, '0');
  return `${c < 0n ? '-' : ''}${s.slice(0, -2)}.${s.slice(-2)}`;
};
/** Exact decimal helpers (BigInt cents, no float math). */
export const addDecimal = (a: string, b: string) => fromCents(centsOf(a) + centsOf(b));
export const subDecimal = (a: string, b: string) => fromCents(centsOf(a) - centsOf(b));
export const mulDecimal = (a: string, n: number) => fromCents(centsOf(a) * BigInt(n));

/** State "price changed": the picked fare carries the new taxes (+62.00 per traveller) and total. */
export function applyPriceChange(fares: Fare[], changed: boolean): Fare[] {
  if (!changed) return fares;
  return fares.map((f) =>
    f.id !== PRICE_CHANGE.fareId
      ? f
      : {
          ...f,
          price: {
            ...f.price,
            taxes: PRICE_CHANGE.newTaxes,
            total: PRICE_CHANGE.newTotal,
            lines: f.price.lines.map((l) => ({ ...l, taxes: addDecimal(l.taxes, '62.00') })),
          },
        },
  );
}
