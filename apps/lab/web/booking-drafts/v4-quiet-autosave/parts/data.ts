/**
 * Mock data shaped like the plan's draft model (research/booking-drafts-plan §5) and the checkout totals the real
 * wizard reads. Local to this version; nothing shared is edited.
 */
import { useLocale } from '@lab/i18n';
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

const intlLocale = (lang: Lang) => (lang === 'ar' ? 'ar-u-nu-latn' : 'en-US');

/** As `formatMoney` in web: the sign without its closing full stop; whole amounts without decimals. */
export function money(amount: number, lang: Lang, currency = 'SAR'): string {
  return new Intl.NumberFormat(intlLocale(lang), { style: 'currency', currency, maximumFractionDigits: 0 })
    .format(amount)
    .replace(/\.(?=[‏‎\s]*$)/, '');
}

export function day(iso: string, lang: Lang, withWeekday = true): string {
  return new Intl.DateTimeFormat(intlLocale(lang), {
    weekday: withWeekday ? 'short' : undefined,
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(iso));
}

export const CITY: Record<string, Record<Lang, string>> = {
  RUH: { ar: 'الرياض', en: 'Riyadh' },
  IST: { ar: 'إسطنبول', en: 'Istanbul' },
  JED: { ar: 'جدة', en: 'Jeddah' },
  CAI: { ar: 'القاهرة', en: 'Cairo' },
  DXB: { ar: 'دبي', en: 'Dubai' },
  DMM: { ar: 'الدمام', en: 'Dammam' },
};

export const AIRLINE: Record<string, Record<Lang, string>> = {
  XY: { ar: 'طيران ناس', en: 'flynas' },
  SV: { ar: 'السعودية', en: 'Saudia' },
  TK: { ar: 'الخطوط التركية', en: 'Turkish Airlines' },
  F3: { ar: 'طيران أديل', en: 'flyadeal' },
  MS: { ar: 'مصر للطيران', en: 'EgyptAir' },
};

export const BRAND: Record<string, Record<Lang, string>> = {
  light: { ar: 'السياحية الخفيفة', en: 'Economy Light' },
  classic: { ar: 'السياحية الكلاسيكية', en: 'Economy Classic' },
};

/** Route in reading order: the arrow follows the page direction. */
export function cityRoute(from: string, to: string, lang: Lang): string {
  return `${CITY[from][lang]} ${lang === 'ar' ? '←' : '→'} ${CITY[to][lang]}`;
}

export const PASSENGERS = [
  { first: { ar: 'محمد', en: 'Mohammed' }, last: { ar: 'الحربي', en: 'Alharbi' }, dob: '1988-04-12', passport: 'A•••••472' },
  { first: { ar: 'سارة', en: 'Sara' }, last: { ar: 'الحربي', en: 'Alharbi' }, dob: '1991-09-03', passport: 'A•••••918' },
];

/** The saved booking (`flight_booking_drafts` row) as the resume screens read it. */
export const DRAFT = {
  id: 'drf_7Qm2',
  from: 'RUH',
  to: 'IST',
  carrier: 'XY',
  flight: 'XY 553',
  departs: '2027-01-20',
  depTime: '15:45',
  arrTime: '19:55',
  duration: { ar: '4س 10د', en: '4h 10m' },
  brand: 'light',
  seat: '14A',
  seatPrice: 45,
  bagPrice: 95,
  taxes: 140,
  fare: 960,
  seenTotal: 1240,
  savedAt: '2026-11-28',
  keptUntil: '2026-12-28',
  stepReached: 1, // 0-based index into co.nav: seats & bags
};

export type ChangeScenario = 'same' | 'priceUp' | 'brand' | 'priceDown';

/** What the resume call returns per scenario (plan §7 `changes[]`), already priced. */
export function resumeOf(s: ChangeScenario) {
  switch (s) {
    case 'priceUp':
      return { fare: 1075, seatKept: false, depTime: '16:20', arrTime: '20:30', brand: 'light', total: 1310, changes: 3, approve: 'price' as const };
    case 'brand':
      return { fare: 1055, seatKept: true, depTime: DRAFT.depTime, arrTime: DRAFT.arrTime, brand: 'classic', total: 1335, changes: 3, approve: 'brand' as const };
    case 'priceDown':
      return { fare: 905, seatKept: true, depTime: DRAFT.depTime, arrTime: DRAFT.arrTime, brand: 'light', total: 1185, changes: 1, approve: null };
    default:
      return { fare: DRAFT.fare, seatKept: true, depTime: DRAFT.depTime, arrTime: DRAFT.arrTime, brand: 'light', total: DRAFT.seenTotal, changes: 0, approve: null };
  }
}

export type CardState = 'valid' | 'changed' | 'gone' | 'expiring';

export const ACCOUNT_DRAFTS: Array<{
  id: string;
  state: CardState;
  from: string;
  to: string;
  carrier: string;
  flight: string;
  date: string;
  dep: string;
  arr: string;
  duration: Record<Lang, string>;
  pax: 1 | 2 | 3;
  step: number;
  seen: number;
  now?: number;
  ago: Record<Lang, string>;
  kept: string;
}> = [
  { id: 'a', state: 'valid', from: 'RUH', to: 'IST', carrier: 'XY', flight: 'XY 553', date: '2027-01-20', dep: '15:45', arr: '19:55', duration: DRAFT.duration, pax: 2, step: 1, seen: 1240, ago: { ar: 'منذ ساعتين', en: '2 hours ago' }, kept: '2026-12-28' },
  { id: 'b', state: 'changed', from: 'JED', to: 'CAI', carrier: 'SV', flight: 'SV 305', date: '2027-01-15', dep: '09:30', arr: '11:45', duration: { ar: '2س 15د', en: '2h 15m' }, pax: 1, step: 3, seen: 980, now: 1050, ago: { ar: 'أمس', en: 'yesterday' }, kept: '2026-12-29' },
  { id: 'c', state: 'gone', from: 'RUH', to: 'DXB', carrier: 'F3', flight: 'F3 141', date: '2026-12-18', dep: '07:10', arr: '09:55', duration: { ar: '1س 45د', en: '1h 45m' }, pax: 1, step: 2, seen: 640, ago: { ar: 'منذ 4 أيام', en: '4 days ago' }, kept: '2026-12-18' },
  { id: 'd', state: 'expiring', from: 'DMM', to: 'CAI', carrier: 'MS', flight: 'MS 662', date: '2026-12-01', dep: '13:20', arr: '15:40', duration: { ar: '3س 20د', en: '3h 20m' }, pax: 3, step: 0, seen: 2180, ago: { ar: 'منذ 6 أيام', en: '6 days ago' }, kept: '2026-12-01' },
];

export const RESULTS = [
  { id: 'r1', carrier: 'XY', flight: 'XY 555', dep: '17:10', arr: '21:20', duration: { ar: '4س 10د', en: '4h 10m' }, price: 1290, refundable: false, tag: 'closest' as const },
  { id: 'r2', carrier: 'SV', flight: 'SV 263', dep: '13:20', arr: '17:35', duration: { ar: '4س 15د', en: '4h 15m' }, price: 1345, refundable: true },
  { id: 'r3', carrier: 'TK', flight: 'TK 145', dep: '14:05', arr: '18:30', duration: { ar: '4س 25د', en: '4h 25m' }, price: 1410, refundable: true },
];
