/**
 * MOCK data for v6. In production the routes come from the dashboard-managed SEO content and each price from the
 * stored "lowest fare seen" of that route WITH the date it was seen; a route with no fresh fare has no `fare`.
 * Prices and dates are invented fixtures. Photos are v5's self-hosted assets (see ../../v5-destination-routes/assets/SOURCES.md).
 *
 * A destination with no honest photo has `null` and the card draws a neutral dark placeholder.
 * Missing in the cards shown: JED (Jeddah). Missing for future routes: MED, KWI, DMM, TZX.
 */
import antalya from '../../v5-destination-routes/assets/antalya.webp';
import dubai from '../../v5-destination-routes/assets/dubai.webp';
import giza from '../../v5-destination-routes/assets/giza.webp';
import istanbul from '../../v5-destination-routes/assets/istanbul.webp';
import lusail from '../../v5-destination-routes/assets/lusail.webp';
import riyadh from '../../v5-destination-routes/assets/riyadh.webp';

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

/** Photo of the DESTINATION city. CAI = Giza pyramids, DOH = Lusail (owner to confirm, as in v5). */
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
export type Tab = { id: string; name: Bi; routes: Route[] };

const f = (amount: number, cur: Currency, seen = '2026-12-03'): Fare => ({ amount, cur, seen });

/** Four routes per tab: the same 2x2 grid as the current section. */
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
  },
  {
    id: 'gulf',
    name: { ar: 'الإمارات والخليج', en: 'UAE & Gulf' },
    routes: [
      { from: 'DXB', to: 'IST', fare: f(1180, 'AED') },
      { from: 'KWI', to: 'CAI', fare: f(110, 'KWD') },
      { from: 'DXB', to: 'AYT', fare: f(1420, 'AED') },
      { from: 'DOH', to: 'IST' },
    ],
  },
  {
    id: 'eg',
    name: { ar: 'مصر', en: 'Egypt' },
    routes: [
      { from: 'CAI', to: 'JED', fare: f(7900, 'EGP') },
      { from: 'CAI', to: 'RUH', fare: f(9400, 'EGP') },
      { from: 'CAI', to: 'IST', fare: f(11200, 'EGP') },
      { from: 'CAI', to: 'DXB' },
    ],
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
  },
];

const MONTHS = {
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** "3 Dec", or "20 Nov 2025" when seen in an earlier year. Latin digits, as on the site. */
export function seenDate(locale: Locale, iso: string, today = new Date()) {
  const [y, m, d] = iso.split('-').map(Number);
  const base = `${d} ${MONTHS[locale][m - 1]}`;
  return y === today.getFullYear() ? base : `${base} ${y}`;
}

export const amountText = (n: number) => n.toLocaleString('en-US');

export const cityName = (locale: Locale, code: string) => AIRPORTS[code][locale];

/** `/{locale}/flights/{slug}`, slug in the language of the page (owner rule). */
export function routeHref(locale: Locale, r: { from: string; to: string }) {
  const a = AIRPORTS[r.from][locale];
  const b = AIRPORTS[r.to][locale];
  const slug =
    locale === 'ar'
      ? `طيران-من-${a}-إلى-${b}`.replace(/\s+/g, '-')
      : `${a}-to-${b}-flights`.toLowerCase().replace(/\s+/g, '-');
  return `/${locale}/flights/${slug}`;
}
