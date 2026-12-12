/**
 * Shared types and helpers of the SEO pages: demand levels, price freshness (never a price without its date,
 * never one older than 30 days), and the `?scenario=` switch used in screenshots.
 */
import type { Locale } from '@lab/i18n';
import { TODAY } from '../../home/v3-departure-line/parts/mocks';

export { TODAY };
export type Level = 'best' | 'good' | 'busy' | 'peak';
export type Loc<T = string> = Record<Locale, T>;

export interface FarePoint {
  amount: string;
  currency: string;
  /** ISO date the fare was seen in a real search. */
  seenAt: string;
}

export const MAX_FARE_AGE_DAYS = 30;

export function daysBetween(fromIso: string, toIso: string): number {
  const p = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  return Math.round((p(toIso) - p(fromIso)) / 86400000);
}

export type FareState = 'fresh' | 'stale' | 'none';
export function fareState(fare: FarePoint | null | undefined): FareState {
  if (!fare) return 'none';
  return daysBetween(fare.seenAt, TODAY) > MAX_FARE_AGE_DAYS ? 'stale' : 'fresh';
}

export type SeoScenario = 'default' | 'stale' | 'nodata';
export function scenarioFromHash(): SeoScenario {
  const q = new URLSearchParams(location.hash.split('?')[1] ?? '').get('scenario');
  return q === 'stale' || q === 'nodata' ? q : 'default';
}

export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

/** Stub: 12 booleans for the demand strip, month index 0 = January. */
export interface MonthInfo {
  level: Level;
  /** Fare index against the year's lowest month (100 = cheapest). Null = no data for that month. */
  index: number | null;
}
