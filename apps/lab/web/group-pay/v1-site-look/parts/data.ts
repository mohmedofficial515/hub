/**
 * Mock data shaped like the group-pay contract (research/group-pay/05-api-contract.md): `GroupPayPublicView`,
 * `GroupPayOwnerView`, `OwnerContribution`, `TripSummary`. Money is a decimal number here; the real API sends
 * strings and the site formats them with `formatMoney`. Local to this version.
 */
import { useEffect, useState } from 'react';
import { useLocale } from '@lab/i18n';
import { formatMoney } from '@web/apiEndpoint/shared/money';
import { messages, type Messages } from '../i18n';

export type Lang = 'ar' | 'en';

export function useText(): { t: Messages; lang: Lang } {
  const lang = useLocale();
  return { t: messages[lang], lang };
}

/** `{name}` placeholders. */
export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? `{${key}}`));
}

export const intlLocale = (lang: Lang) => (lang === 'ar' ? 'ar-u-nu-latn' : 'en-US');

/** As the site: `formatMoney` with Latin digits in Arabic, two decimals. */
export function money(amount: number, lang: Lang, decimals = 2): string {
  return formatMoney(amount.toFixed(2), 'USD', intlLocale(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/** Deadline in Riyadh time, as the airline gives it. */
export function dateTime(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(intlLocale(lang), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Asia/Riyadh',
  }).format(new Date(iso));
}

export function shortDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(intlLocale(lang), { day: 'numeric', month: 'long', timeZone: 'Asia/Riyadh' }).format(
    new Date(iso),
  );
}

export type Mode = 'HOLD' | 'WINDOW';
export type PotStatus = 'OPEN' | 'FUNDED' | 'BOOKING' | 'BOOKED' | 'EXPIRED' | 'CANCELLED' | 'FROZEN' | 'SETTLING' | 'SETTLED';
export type OnCancel = 'REFUND' | 'GIFT';

/** `GroupPayPublicView` + the owner fields the pieces need. */
export const POT = {
  id: 'gp_01JF7KQ2XW',
  mode: 'HOLD' as Mode,
  status: 'OPEN' as PotStatus,
  ownerFirstName: { ar: 'أحمد', en: 'Ahmed' },
  shortUrl: 'goteav.com/g/7Kq2Xw',
  target: 1240,
  collected: 700,
  percent: 56,
  remaining: 540,
  contributorsCount: 4,
  deadline: '2026-12-16T15:00:00Z',
  limits: { min: 5, max: 500, maxGuest: 300 },
  trip: {
    origin: 'RUH',
    destination: 'IST',
    out: { flight: 'TK 145', dep: '08:05', arr: '12:45' },
    back: { flight: 'TK 144', dep: '17:30', arr: '21:55' },
    travellersCount: 4,
  },
  fare: 1012,
  taxes: 206.4,
  service: 21.6,
};

/** Time left on the countdown when a piece opens (the mockups' 41 h 12 min). */
export const LEFT_AT_OPEN_MS = (41 * 3600 + 12 * 60 + 8) * 1000;

/** `recent` of the public view: last 5, `displayName: null` for anonymous. No messages (owner only). */
export const RECENT: Array<{ name: Record<Lang, string> | null; amount: number; ago: Record<Lang, string> }> = [
  { name: { ar: 'سارة', en: 'Sara' }, amount: 300, ago: { ar: 'قبل ساعتين', en: '2 hours ago' } },
  { name: { ar: 'خالد', en: 'Khaled' }, amount: 200, ago: { ar: 'قبل 4 ساعات', en: '4 hours ago' } },
  { name: { ar: 'أم أحمد', en: 'Umm Ahmed' }, amount: 150, ago: { ar: 'قبل 5 ساعات', en: '5 hours ago' } },
  { name: null, amount: 50, ago: { ar: 'قبل 6 ساعات', en: '6 hours ago' } },
];

/** `OwnerContribution[]`: never the contributor's e-mail, phone or card. */
export const CONTRIBUTIONS: Array<{
  id: string;
  name: Record<Lang, string> | null;
  message: Record<Lang, string> | null;
  amount: number;
  onCancel: OnCancel;
  time: string;
}> = [
  { id: 'c1', name: { ar: 'سارة', en: 'Sara' }, message: { ar: '«رحلة سعيدة يا أحمد 💜»', en: '"Have a happy trip, Ahmed 💜"' }, amount: 300, onCancel: 'REFUND', time: '11:05' },
  { id: 'c2', name: { ar: 'خالد', en: 'Khaled' }, message: { ar: '«استمتعوا!»', en: '"Enjoy!"' }, amount: 200, onCancel: 'GIFT', time: '09:40' },
  { id: 'c3', name: { ar: 'أم أحمد', en: 'Umm Ahmed' }, message: { ar: '«ربنا يحفظكم»', en: '"God keep you all"' }, amount: 150, onCancel: 'GIFT', time: '08:12' },
  { id: 'c4', name: null, message: null, amount: 50, onCancel: 'REFUND', time: '07:30' },
];

/** `GroupPayOwnerSummary[]` for the list. */
export const OWNER_LIST: Array<{
  id: string;
  key: 'ist' | 'cai' | 'dxb';
  status: PotStatus;
  mode: Mode;
  target: number;
  collected: number;
  percent: number;
  contributors: number;
  date: string;
  ref?: string;
}> = [
  { id: 'gp_01JF7KQ2XW', key: 'ist', status: 'OPEN', mode: 'HOLD', target: 1240, collected: 700, percent: 56, contributors: 4, date: '2026-12-16T15:00:00Z' },
  { id: 'gp_01JE2CAI9P', key: 'cai', status: 'FUNDED', mode: 'WINDOW', target: 860, collected: 860, percent: 100, contributors: 6, date: '2026-12-09T09:00:00Z' },
  { id: 'gp_01JC8DXB4M', key: 'dxb', status: 'BOOKED', mode: 'HOLD', target: 1530, collected: 1530, percent: 100, contributors: 5, date: '2026-11-02T12:00:00Z', ref: 'GTV-8K2QX' },
];

export const PRICE = { old: 1240, up: 1286.4, down: 1198.2 };

export const OWNER_EMAIL = 'a•••@example.com';

/** Live countdown from the moment the piece opens. Ticks once a second; the numbers are information, not decoration. */
export function useCountdown(leftMs: number) {
  const [end] = useState(() => Date.now() + leftMs);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const left = Math.max(0, end - now);
  const h = Math.floor(left / 3_600_000);
  const m = Math.floor((left % 3_600_000) / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  return { h, m, s, pad: (n: number) => String(n).padStart(2, '0') };
}
