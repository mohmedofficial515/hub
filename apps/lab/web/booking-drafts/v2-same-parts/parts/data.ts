/**
 * The saved booking every piece talks about, shaped like the planned `flight_booking_drafts` row
 * (F:/Goteav/research/booking-drafts-plan/plan.md §5), and the totals of each resume case. Amounts in SAR.
 */
import type { Locale } from '@lab/i18n';

export type Scenario = 'same' | 'up' | 'brand' | 'down';

export interface Totals {
  fare: number;
  taxes: number;
  extras: number;
  total: number;
  departs: string;
  arrives: string;
  seat: boolean;
}

/** stepReached = extras, seenTotal = 2,480 SAR, expiresAt = first departure (20 Jan). */
export const SAVED = {
  id: 'drf_7Q2KX',
  route: { from: 'RUH', to: 'IST' },
  flight: 'XY 123',
  seenTotal: 2480,
  currency: 'SAR',
  stepReached: 2,
} as const;

export const TOTALS: Record<Scenario, Totals> = {
  same: { fare: 2190, taxes: 250, extras: 40, total: 2480, departs: '15:45', arrives: '19:55', seat: true },
  up: { fare: 2330, taxes: 250, extras: 30, total: 2610, departs: '16:20', arrives: '20:30', seat: false },
  brand: { fare: 2400, taxes: 250, extras: 40, total: 2690, departs: '15:45', arrives: '19:55', seat: true },
  down: { fare: 2100, taxes: 250, extras: 40, total: 2390, departs: '15:45', arrives: '19:55', seat: true },
};

/** formatMoney's output in the site: "SAR 2,480" in English, "2,480 ر.س" in Arabic, Latin digits in both. */
export function sar(amount: number, locale: Locale): string {
  const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(amount);
  return locale === 'ar' ? `${number} ر.س` : `SAR ${number}`;
}
