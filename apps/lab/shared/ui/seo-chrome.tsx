/**
 * Chrome shared by the SEO page versions (airline page, guide page): site header context, breadcrumbs, a neutral
 * monogram box (never a real airline logo), a collapsible FAQ list and a pre-filled search form.
 * Uses only the version's role tokens (`--surface-brand`, `--ink`, `--line`, ...), so it takes the look of whichever
 * version wraps it in `.gv-seo`. Its own strings live in `chromeMessages` and are spread into each version's i18n.
 */
import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight, Menu, Moon, Search } from 'lucide-react';
import { cn } from '@lab/utils';
import { AIRPORTS, addDays, city, type Locale, TODAY } from '@lab/mocks/seo';

export const focusRing =
  'outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring)';

export const chromeMessages = {
  ar: {
    header: { home: 'جوتيف، الصفحة الرئيسية', nav: 'التنقل الرئيسي', flights: 'الطيران', airlines: 'شركات الطيران', guides: 'الأدلة', help: 'المساعدة', language: 'English', languageAria: 'التبديل إلى الإنجليزية', theme: 'تبديل المظهر', signIn: 'تسجيل الدخول', menu: 'القائمة' },
    breadcrumbs: 'مسار التنقل',
    skip: 'تخطَّ إلى المحتوى',
    form: { from: 'من', to: 'إلى', depart: 'الذهاب', ret: 'العودة', trip: 'نوع الرحلة', roundTrip: 'ذهاب وعودة', oneWay: 'ذهاب فقط', travellers: 'المسافرون', adult: 'بالغ', adults: 'بالغين', search: 'ابحث عن رحلات', airlineOnly: 'الشركة', swap: 'تبديل المطارين' },
    faq: { expand: 'عرض الإجابة' },
  },
  en: {
    header: { home: 'Goteav, home', nav: 'Main navigation', flights: 'Flights', airlines: 'Airlines', guides: 'Guides', help: 'Help', language: 'العربية', languageAria: 'Switch to Arabic', theme: 'Switch theme', signIn: 'Sign in', menu: 'Menu' },
    breadcrumbs: 'Breadcrumb',
    skip: 'Skip to content',
    form: { from: 'From', to: 'To', depart: 'Depart', ret: 'Return', trip: 'Trip', roundTrip: 'Round trip', oneWay: 'One way', travellers: 'Travellers', adult: 'adult', adults: 'adults', search: 'Search flights', airlineOnly: 'Airline', swap: 'Swap airports' },
    faq: { expand: 'Show answer' },
  },
};
export type ChromeMessages = (typeof chromeMessages)['ar'];

const link = cn(
  'inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-(--on-brand) hover:bg-(--line-on-brand)',
  focusRing,
  'focus-visible:outline-(--on-brand)',
);

export function SiteHeader({ t, current }: { t: ChromeMessages['header']; current: 'airlines' | 'guides' }) {
  const items = [
    ['flights', t.flights],
    ['airlines', t.airlines],
    ['guides', t.guides],
    ['help', t.help],
  ] as const;
  return (
    <header className="relative">
      <div className="mx-auto flex h-16 w-full max-w-[80rem] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#top" aria-label={t.home} className={cn('inline-flex min-h-11 items-center rounded-md text-2xl leading-none font-bold text-(--on-brand)', focusRing, 'focus-visible:outline-(--on-brand)')} translate="no" dir="ltr">
          go<span className="text-(--action)">t</span>eav
        </a>
        <nav aria-label={t.nav} className="ms-6 hidden md:block">
          <ul className="flex items-center gap-1">
            {items.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={id === current ? 'page' : undefined} className={cn(link, id === current && 'underline decoration-(--highlight) decoration-2 underline-offset-[10px]')}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <button type="button" className={cn(link, 'hidden sm:inline-flex')} aria-label={t.languageAria}>
            {t.language}
          </button>
          <button type="button" className={cn(link, 'hidden w-11 justify-center px-0 sm:inline-flex')} aria-label={t.theme}>
            <Moon className="size-5" aria-hidden />
          </button>
          <a href="#sign-in" className={cn('ms-1 hidden min-h-11 items-center rounded-md border border-(--line-on-brand) px-4 text-sm font-bold text-(--on-brand) hover:bg-(--line-on-brand) sm:inline-flex', focusRing, 'focus-visible:outline-(--on-brand)')}>
            {t.signIn}
          </a>
          <button type="button" aria-label={t.menu} className={cn(link, 'w-11 justify-center px-0 md:hidden')}>
            <Menu className="size-6" aria-hidden />
          </button>
        </div>
      </div>
    </header>
  );
}

export interface Crumb {
  label: string;
  href?: string;
  onClick?: () => void;
}
/** `onBrand`: drawn on the navy block (light text). */
export function Breadcrumbs({ items, label, onBrand }: { items: Crumb[]; label: string; onBrand?: boolean }) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center text-sm">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex items-center">
              {last ? (
                <span aria-current="page" className={cn('py-2 font-semibold', onBrand ? 'text-(--on-brand)' : 'text-(--ink)')}>
                  {c.label}
                </span>
              ) : (
                <a
                  href={c.href ?? '#'}
                  onClick={(e) => {
                    if (c.onClick) {
                      e.preventDefault();
                      c.onClick();
                    }
                  }}
                  className={cn('inline-flex min-h-11 items-center rounded-sm underline-offset-4 hover:underline', focusRing, onBrand ? 'text-(--on-brand-muted) hover:text-(--on-brand) focus-visible:outline-(--on-brand)' : 'text-(--ink-muted) hover:text-(--ink)')}
                >
                  {c.label}
                </a>
              )}
              {!last && <ChevronRight aria-hidden className={cn('mx-1.5 size-4 shrink-0 rtl:rotate-180', onBrand ? 'text-(--on-brand-muted)' : 'text-(--ink-subtle)')} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** A neutral stand-in for an airline logo: the IATA code in a quiet box. */
export function Monogram({ code, size = 'md', onBrand }: { code: string; size?: 'sm' | 'md' | 'lg'; onBrand?: boolean }) {
  return (
    <span
      aria-hidden
      translate="no"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-lg border font-bold tracking-wide tabular-nums',
        size === 'lg' ? 'size-16 text-xl' : size === 'md' ? 'size-12 text-base' : 'size-9 text-xs',
        onBrand ? 'border-(--line-on-brand) bg-(--line-on-brand) text-(--on-brand)' : 'border-(--line) bg-(--surface-2) text-(--brand-ink)',
      )}
    >
      {code}
    </span>
  );
}

/** Collapsible FAQ on native <details>: keyboard and screen reader behaviour for free, no script. */
export function FaqList({ items, openFirst, className }: { items: { q: string; a: string }[]; openFirst?: boolean; className?: string }) {
  return (
    <div className={cn('divide-y divide-(--line) border-y border-(--line)', className)}>
      {items.map((it, i) => (
        <details key={i} open={openFirst && i === 0} className="group">
          <summary className={cn('flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-start text-base font-semibold text-(--brand-ink) marker:hidden [&::-webkit-details-marker]:hidden', focusRing, 'rounded-sm')}>
            <span className="text-pretty">{it.q}</span>
            <ChevronDown aria-hidden className="size-5 shrink-0 text-(--ink-muted) transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <p className="max-w-[65ch] pb-5 text-base leading-relaxed text-(--ink)">{it.a}</p>
        </details>
      ))}
    </div>
  );
}

export function SectionHead({ id, title, hint, action }: { id: string; title: string; hint?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
      <div>
        <h2 id={id} className="scroll-mt-24 text-xl font-bold text-(--brand-ink) sm:text-2xl">
          {title}
        </h2>
        {hint && <p className="mt-1 text-sm text-(--ink-muted)">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

const control =
  'min-h-11 w-full rounded-lg border border-(--border-strong) bg-(--card) px-3 text-base font-semibold text-(--ink) ' + focusRing;

/**
 * A pre-filled search form. `layout="bar"`: one horizontal row from `lg` up; `layout="stack"`: always vertical (for
 * a rail). `lockedAirline` shows a read-only chip so the traveller sees the search is limited to that airline.
 */
export function SearchForm({
  t,
  locale,
  from,
  to,
  layout = 'bar',
  lockedAirline,
  idPrefix,
  onBrand,
}: {
  t: ChromeMessages['form'];
  locale: Locale;
  from: string;
  to: string;
  layout?: 'bar' | 'stack';
  lockedAirline?: string;
  idPrefix: string;
  onBrand?: boolean;
}) {
  const uid = useId();
  const [f, setF] = useState(from);
  const [d, setD] = useState(to);
  const [round, setRound] = useState(true);
  const [go, setGo] = useState(addDays(TODAY, 21));
  const [back, setBack] = useState(addDays(TODAY, 28));
  const [pax, setPax] = useState(1);
  const codes = Object.keys(AIRPORTS);
  const id = (n: string) => `${idPrefix}-${uid}-${n}`;
  const bar = layout === 'bar';
  const label = cn('mb-1 block text-xs font-semibold', onBrand ? 'text-(--on-brand-muted)' : 'text-(--ink-muted)');
  return (
    <div className="@container">
    <form
      onSubmit={(e) => e.preventDefault()}
      aria-label={t.search}
      className={cn('grid gap-3', bar && '@md:grid-cols-2 @3xl:grid-cols-[minmax(0,1.3fr)_auto_minmax(0,1.3fr)_minmax(0,2.2fr)_minmax(0,1.2fr)_auto] @3xl:items-end')}
    >
      <div role="radiogroup" aria-label={t.trip} className={cn('flex gap-2', bar && '@md:col-span-full')}>
        {([true, false] as const).map((r) => (
          <button
            key={String(r)}
            type="button"
            role="radio"
            aria-checked={round === r}
            onClick={() => setRound(r)}
            className={cn(
              'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold',
              focusRing,
              round === r
                ? onBrand ? 'border-(--on-brand) bg-(--on-brand) text-(--brand-ink)' : 'border-(--brand-ink) bg-(--brand-ink) text-(--brand-foreground)'
                : onBrand ? 'border-(--line-on-brand) text-(--on-brand)' : 'border-(--border-strong) text-(--ink) hover:bg-(--surface-3)',
            )}
          >
            {r ? t.roundTrip : t.oneWay}
          </button>
        ))}
      </div>
      <div>
        <label htmlFor={id('from')} className={label}>
          {t.from}
        </label>
        <select id={id('from')} value={f} onChange={(e) => setF(e.target.value)} className={control}>
          {codes.map((c) => (
            <option key={c} value={c}>
              {city(c, locale)} ({c})
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        aria-label={t.swap}
        onClick={() => {
          setF(d);
          setD(f);
        }}
        className={cn('hidden size-11 items-center justify-center rounded-lg border border-(--border-strong) bg-(--card) text-(--ink) hover:bg-(--surface-3)', bar && '@3xl:inline-flex', focusRing)}
      >
        <span aria-hidden className="text-lg leading-none">⇄</span>
      </button>
      <div>
        <label htmlFor={id('to')} className={label}>
          {t.to}
        </label>
        <select id={id('to')} value={d} onChange={(e) => setD(e.target.value)} className={control}>
          {codes.map((c) => (
            <option key={c} value={c}>
              {city(c, locale)} ({c})
            </option>
          ))}
        </select>
      </div>
      <div className={cn('grid gap-3', round ? 'grid-cols-2' : 'grid-cols-1')}>
        <div>
          <label htmlFor={id('go')} className={label}>
            {t.depart}
          </label>
          <input id={id('go')} type="date" value={go} min={TODAY} onChange={(e) => setGo(e.target.value)} className={control} />
        </div>
        {round && (
          <div>
            <label htmlFor={id('back')} className={label}>
              {t.ret}
            </label>
            <input id={id('back')} type="date" value={back} min={go} onChange={(e) => setBack(e.target.value)} className={control} />
          </div>
        )}
      </div>
      <div>
          <label htmlFor={id('pax')} className={label}>
            {t.travellers}
          </label>
          <select id={id('pax')} value={pax} onChange={(e) => setPax(Number(e.target.value))} className={control}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? t.adult : t.adults}
              </option>
            ))}
          </select>
      </div>
      <button
        type="submit"
        className={cn(
          'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-(--action) px-6 text-base font-bold text-(--action-foreground) hover:bg-(--action-hover)',
          focusRing,
          bar && '@md:col-span-2 @3xl:col-span-1',
          onBrand && 'focus-visible:outline-(--on-brand)',
        )}
      >
        <Search aria-hidden className="size-5" />
        {t.search}
      </button>
      {lockedAirline && (
        <p className={cn('flex items-center gap-2 text-sm', bar && '@md:col-span-full', onBrand ? 'text-(--on-brand-muted)' : 'text-(--ink-muted)')}>
          {t.airlineOnly}:
          <span className={cn('rounded-md border px-2 py-0.5 font-semibold', onBrand ? 'border-(--line-on-brand) text-(--on-brand)' : 'border-(--line) bg-(--surface-2) text-(--ink)')}>{lockedAirline}</span>
        </p>
      )}
    </form>
    </div>
  );
}
