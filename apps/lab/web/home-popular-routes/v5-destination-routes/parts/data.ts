/**
 * MOCK data for v5. In production the routes come from the dashboard-managed SEO content and each price from the
 * stored "lowest fare seen" of that route WITH the date it was seen; a route with no fresh fare has no `price`.
 * Prices and dates here are invented fixtures.
 *
 * Photos: only the city's own photo is used. A destination with no honest photo has `photo: null` and the card draws
 * a tonal placeholder with its airport code. Missing today: JED, MED, KWI, DMM, TZX, ALY (listed in the README).
 */
import antalya from '../assets/antalya.webp';
import dubai from '../assets/dubai.webp';
import giza from '../assets/giza.webp';
import istanbul from '../assets/istanbul.webp';
import lusail from '../assets/lusail.webp';
import riyadh from '../assets/riyadh.webp';

export type Locale = 'ar' | 'en';
type Bi = Record<Locale, string>;
export type Currency = 'SAR' | 'AED' | 'KWD' | 'QAR' | 'EGP' | 'TRY';

export const AIRPORTS: Record<string, Bi> = {
  RUH: { ar: 'الرياض', en: 'Riyadh' },
  JED: { ar: 'جدة', en: 'Jeddah' },
  DMM: { ar: 'الدمام', en: 'Dammam' },
  MED: { ar: 'المدينة المنورة', en: 'Medina' },
  DXB: { ar: 'دبي', en: 'Dubai' },
  KWI: { ar: 'الكويت', en: 'Kuwait' },
  DOH: { ar: 'الدوحة', en: 'Doha' },
  CAI: { ar: 'القاهرة', en: 'Cairo' },
  IST: { ar: 'إسطنبول', en: 'Istanbul' },
  TZX: { ar: 'طرابزون', en: 'Trabzon' },
  AYT: { ar: 'أنطاليا', en: 'Antalya' },
};

/**
 * Photo of the DESTINATION city of a card. CAI uses the Giza pyramids (Giza is part of Greater Cairo) and DOH uses
 * Lusail (a few km north of Doha): both are flagged in the README for the owner to confirm or replace.
 */
export const PHOTOS: Record<string, string | null> = {
  IST: istanbul,
  DXB: dubai,
  AYT: antalya,
  RUH: riyadh,
  CAI: giza,
  DOH: lusail,
  JED: null,
  MED: null,
  KWI: null,
  DMM: null,
  TZX: null,
};

export type Fare = { amount: number; cur: Currency; seen: string };
export type Route = { from: string; to: string; fare?: Fare };
export type Tab = { id: string; name: Bi; routes: Route[]; more: Route[] };

const f = (amount: number, cur: Currency, seen = '2026-12-03'): Fare => ({ amount, cur, seen });

export const TABS: Tab[] = [
  {
    id: 'sa',
    name: { ar: 'السعودية', en: 'Saudi Arabia' },
    routes: [
      { from: 'RUH', to: 'CAI', fare: f(1240, 'SAR') },
      { from: 'RUH', to: 'IST', fare: f(1590, 'SAR') },
      { from: 'RUH', to: 'DXB', fare: f(690, 'SAR') },
      { from: 'RUH', to: 'AYT', fare: f(1830, 'SAR', '2026-11-28') },
    ],
    more: [
      { from: 'JED', to: 'CAI' },
      { from: 'JED', to: 'IST' },
      { from: 'DMM', to: 'CAI' },
      { from: 'RUH', to: 'TZX' },
    ],
  },
  {
    id: 'gulf',
    name: { ar: 'الإمارات والخليج', en: 'UAE & Gulf' },
    routes: [
      { from: 'DXB', to: 'IST', fare: f(1180, 'AED') },
      { from: 'DXB', to: 'CAI', fare: f(1050, 'AED') },
      { from: 'KWI', to: 'IST', fare: f(135, 'KWD') },
      { from: 'DOH', to: 'IST' },
    ],
    more: [
      { from: 'KWI', to: 'CAI' },
      { from: 'DOH', to: 'CAI' },
    ],
  },
  {
    id: 'eg',
    name: { ar: 'مصر', en: 'Egypt' },
    routes: [
      { from: 'CAI', to: 'JED', fare: f(7900, 'EGP') },
      { from: 'CAI', to: 'RUH', fare: f(9400, 'EGP', '2025-11-20') },
      { from: 'CAI', to: 'IST', fare: f(11200, 'EGP') },
      { from: 'CAI', to: 'DXB' },
    ],
    more: [{ from: 'CAI', to: 'MED' }],
  },
  {
    id: 'tr',
    name: { ar: 'تركيا', en: 'Turkey' },
    routes: [
      { from: 'IST', to: 'CAI', fare: f(6200, 'TRY') },
      { from: 'IST', to: 'DXB', fare: f(8700, 'TRY') },
      { from: 'IST', to: 'RUH', fare: f(9100, 'TRY') },
      { from: 'IST', to: 'JED', fare: f(9800, 'TRY') },
    ],
    more: [{ from: 'IST', to: 'MED' }],
  },
];

const MONTHS = {
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** "3 Dec", or "20 Nov 2025" when the fare was seen in an earlier year than today. Latin digits, as on the site. */
export function seenDate(locale: Locale, iso: string, today = new Date()) {
  const [y, m, d] = iso.split('-').map(Number);
  const base = `${d} ${MONTHS[locale][m - 1]}`;
  return y === today.getFullYear() ? base : `${base} ${y}`;
}

export const amountText = (n: number) => n.toLocaleString('en-US');

export const cityName = (locale: Locale, code: string) => AIRPORTS[code][locale];

/** `/{locale}/flights/{slug}`, slug in the language of the page (owner rule, keyword list "slug rules"). */
export function routeHref(locale: Locale, r: { from: string; to: string }) {
  const a = AIRPORTS[r.from][locale];
  const b = AIRPORTS[r.to][locale];
  const slug =
    locale === 'ar'
      ? `طيران-من-${a}-إلى-${b}`.replace(/\s+/g, '-')
      : `${a}-to-${b}-flights`.toLowerCase().replace(/\s+/g, '-');
  return `/${locale}/flights/${slug}`;
}
