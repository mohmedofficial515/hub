/**
 * Shared by the three home-popular-routes versions: the tabs, the routes (taken from the first keyword batch,
 * research/seo-2026-11/01-keywords.md, priority A and B), the price text and the keyboard behaviour of the tabs.
 *
 * MOCK DATA. In production the list comes from the dashboard-managed SEO content and the prices from the stored
 * "lowest fare seen" per route, each with the date it was seen. Slugs follow the owner's rule (language of the page).
 */
import { useRef, type KeyboardEvent } from 'react';
import { useLocale } from '@lab/i18n';

export type Locale = 'ar' | 'en';
type Bi = Record<Locale, string>;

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

export type Price = { amount: number; cur: 'SAR' | 'AED' | 'KWD' | 'QAR' | 'EGP' | 'TRY'; seen: string };
export type Route = { from: string; to: string; price: Price };
export type Tab = { id: string; name: Bi; routes: Route[] };

const seen = '2026-12-03';
const p = (amount: number, cur: Price['cur']): Price => ({ amount, cur, seen });

export const TABS: Tab[] = [
  {
    id: 'sa',
    name: { ar: 'السعودية', en: 'Saudi Arabia' },
    routes: [
      { from: 'RUH', to: 'CAI', price: p(1240, 'SAR') },
      { from: 'JED', to: 'CAI', price: p(980, 'SAR') },
      { from: 'RUH', to: 'IST', price: p(1590, 'SAR') },
      { from: 'JED', to: 'IST', price: p(1460, 'SAR') },
      { from: 'DMM', to: 'CAI', price: p(1310, 'SAR') },
      { from: 'RUH', to: 'DXB', price: p(690, 'SAR') },
      { from: 'RUH', to: 'AYT', price: p(1830, 'SAR') },
      { from: 'RUH', to: 'TZX', price: p(1720, 'SAR') },
    ],
  },
  {
    id: 'gulf',
    name: { ar: 'الإمارات والخليج', en: 'UAE & Gulf' },
    routes: [
      { from: 'DXB', to: 'IST', price: p(1180, 'AED') },
      { from: 'DXB', to: 'CAI', price: p(1050, 'AED') },
      { from: 'KWI', to: 'IST', price: p(135, 'KWD') },
      { from: 'KWI', to: 'CAI', price: p(110, 'KWD') },
      { from: 'DOH', to: 'IST', price: p(1650, 'QAR') },
    ],
  },
  {
    id: 'eg',
    name: { ar: 'مصر', en: 'Egypt' },
    routes: [
      { from: 'CAI', to: 'JED', price: p(7900, 'EGP') },
      { from: 'CAI', to: 'RUH', price: p(9400, 'EGP') },
      { from: 'CAI', to: 'MED', price: p(8300, 'EGP') },
      { from: 'CAI', to: 'IST', price: p(11200, 'EGP') },
    ],
  },
  {
    id: 'tr',
    name: { ar: 'تركيا', en: 'Turkey' },
    routes: [
      { from: 'IST', to: 'CAI', price: p(6200, 'TRY') },
      { from: 'IST', to: 'JED', price: p(9800, 'TRY') },
      { from: 'IST', to: 'DXB', price: p(8700, 'TRY') },
    ],
  },
];

const TEXT = {
  ar: {
    from: 'من',
    seen: 'شوهد',
    months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    cur: { SAR: 'ر.س', AED: 'د.إ', KWD: 'د.ك', QAR: 'ر.ق', EGP: 'ج.م', TRY: 'ل.ت' },
  },
  en: {
    from: 'from',
    seen: 'seen',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    cur: { SAR: 'SAR', AED: 'AED', KWD: 'KWD', QAR: 'QAR', EGP: 'EGP', TRY: 'TRY' },
  },
};

/** "from 1,240 SAR" and "seen 3 Dec" as separate pieces, so a layout may place them on two lines. */
export function priceParts(locale: Locale, price: Price) {
  const t = TEXT[locale];
  const [, m, d] = price.seen.split('-').map(Number);
  return {
    from: t.from,
    amount: price.amount.toLocaleString('en-US'),
    cur: t.cur[price.cur],
    seen: `${t.seen} ${d} ${t.months[m - 1]}`,
  };
}

export function cityName(locale: Locale, code: string) {
  return AIRPORTS[code][locale];
}

/** `/{locale}/flights/{slug}`: slug in the language of the page (owner rule, keyword list "slug rules"). */
export function routeHref(locale: Locale, r: { from: string; to: string }) {
  const a = AIRPORTS[r.from][locale];
  const b = AIRPORTS[r.to][locale];
  const slug =
    locale === 'ar'
      ? `طيران-من-${a}-إلى-${b}`.replace(/\s+/g, '-')
      : `${a}-to-${b}-flights`.toLowerCase().replace(/\s+/g, '-');
  return `/${locale}/flights/${slug}`;
}

/** The lab must not navigate its frame away; the real page keeps the plain link. */
export const labLink = (e: { preventDefault: () => void }) => e.preventDefault();

/**
 * Roving tabindex + arrow keys for a tablist. Horizontal lists follow the visual direction (in RTL the right arrow
 * goes to the previous tab); vertical lists use up/down; 'both' accepts either. Home and End jump to the ends. Activation follows focus.
 */
export function useRovingTabs(ids: string[], active: string, setActive: (id: string) => void, axis: 'x' | 'y' | 'both' = 'x') {
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const locale = useLocale();
  const onKeyDown = (e: KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl' || locale === 'ar';
    const i = ids.indexOf(active);
    const nexts = [axis !== 'x' ? 'ArrowDown' : '', axis !== 'y' ? (rtl ? 'ArrowLeft' : 'ArrowRight') : ''];
    const prevs = [axis !== 'x' ? 'ArrowUp' : '', axis !== 'y' ? (rtl ? 'ArrowRight' : 'ArrowLeft') : ''];
    let n = -1;
    if (nexts.includes(e.key)) n = (i + 1) % ids.length;
    else if (prevs.includes(e.key)) n = (i - 1 + ids.length) % ids.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = ids.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setActive(ids[n]);
    refs.current[ids[n]]?.focus();
  };
  return { refs, onKeyDown };
}

/** An on/off switch (role=switch) for the optional "from" prices. */
export function PriceSwitch({
  on,
  setOn,
  label,
  tone = 'surface',
}: {
  on: boolean;
  setOn: (v: boolean) => void;
  label: string;
  tone?: 'surface' | 'brand';
}) {
  const brand = tone === 'brand';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setOn(!on)}
      className={`inline-flex min-h-11 items-center gap-3 whitespace-nowrap rounded-full px-1 text-base font-medium outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
        brand
          ? 'text-(--on-brand) focus-visible:ring-(--highlight) focus-visible:ring-offset-(--surface-brand)'
          : 'text-(--ink) focus-visible:ring-(--brand) focus-visible:ring-offset-(--background)'
      }`}
    >
      <span
        aria-hidden
        className={`relative flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
          on
            ? 'border-(--action) bg-(--action)'
            : brand
              ? 'border-(--line-on-brand) bg-transparent'
              : 'border-(--border-strong) bg-(--surface-3)'
        }`}
      >
        <span
          className={`absolute size-[18px] rounded-full bg-white transition-all ${
            on ? 'start-[22px]' : brand ? 'start-[3px] opacity-80' : 'start-[3px] !bg-(--ink-muted)'
          }`}
        />
      </span>
      {label}
    </button>
  );
}

/** Country of each airport, to group a tab's routes by destination. */
export const COUNTRY: Record<string, { id: string; name: Bi }> = {
  RUH: { id: 'sa', name: { ar: 'السعودية', en: 'Saudi Arabia' } },
  JED: { id: 'sa', name: { ar: 'السعودية', en: 'Saudi Arabia' } },
  DMM: { id: 'sa', name: { ar: 'السعودية', en: 'Saudi Arabia' } },
  MED: { id: 'sa', name: { ar: 'السعودية', en: 'Saudi Arabia' } },
  DXB: { id: 'ae', name: { ar: 'الإمارات', en: 'UAE' } },
  KWI: { id: 'kw', name: { ar: 'الكويت', en: 'Kuwait' } },
  DOH: { id: 'qa', name: { ar: 'قطر', en: 'Qatar' } },
  CAI: { id: 'eg', name: { ar: 'مصر', en: 'Egypt' } },
  IST: { id: 'tr', name: { ar: 'تركيا', en: 'Turkey' } },
  TZX: { id: 'tr', name: { ar: 'تركيا', en: 'Turkey' } },
  AYT: { id: 'tr', name: { ar: 'تركيا', en: 'Turkey' } },
};
