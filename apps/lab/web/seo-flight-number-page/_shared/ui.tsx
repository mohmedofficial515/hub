/**
 * Small parts both versions use: header (context only), breadcrumbs, neutral airline monogram, operating-days strip,
 * FAQ (native details, so it is indexable without JS), duration helper and the empty / error / loading blocks.
 * Rules honoured: thin lines instead of shadows, no side/top colour stripes on cards, no gradients, 44px targets.
 */
import type { ReactNode } from 'react';
import { ChevronDown, ChevronRight, Menu, TriangleAlert, SearchX } from 'lucide-react';
import { cn } from '@lab/utils';
import { dayLabel, type FlightData } from './data';
import { fill, common } from './strings';

type Common = (typeof common)['ar'];

export const focusRing =
  'outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring)';
export const focusRingOnBrand =
  'outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--on-brand)';

export function duration(min: number, t: Common): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? fill(t.hm, { h, m }) : fill(t.hOnly, { h });
}

/** Codes and times keep their own direction inside RTL text. */
export function Ltr({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <bdi dir="ltr" className={cn('tnum', className)}>
      {children}
    </bdi>
  );
}

export function SiteHeader({ t }: { t: Common['header'] }) {
  const link = cn('inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-(--on-brand) hover:bg-(--line-on-brand)', focusRingOnBrand);
  return (
    <header>
      <div className="mx-auto flex h-16 w-full max-w-[80rem] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#top" aria-label={t.home} className={cn('inline-flex min-h-11 items-center rounded-md text-2xl leading-none font-bold text-(--on-brand)', focusRingOnBrand)} translate="no" dir="ltr">
          go<span className="text-(--action)">t</span>eav
        </a>
        <nav aria-label={t.nav} className="ms-6 hidden md:block">
          <ul className="flex items-center gap-1">
            <li><a href="#flights" aria-current="page" className={cn(link, 'underline decoration-(--highlight) decoration-2 underline-offset-[10px]')}>{t.flights}</a></li>
            <li><a href="#manage" className={link}>{t.manageBooking}</a></li>
            <li><a href="#help" className={link}>{t.help}</a></li>
          </ul>
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <button type="button" className={cn(link, 'hidden sm:inline-flex')} aria-label={t.languageAria}>{t.language}</button>
          <a href="#sign-in" className={cn(link, 'hidden border border-(--line-on-brand) px-4 sm:inline-flex')}>{t.signIn}</a>
          <button type="button" aria-label={t.menu} className={cn(link, 'w-11 justify-center px-0 md:hidden')}>
            <Menu className="size-6" aria-hidden />
          </button>
        </div>
      </div>
    </header>
  );
}

export function Breadcrumbs({ items, label, onBrand }: { items: { label: string; href: string }[]; label: string; onBrand?: boolean }) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-0 text-sm">
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={it.href} className="flex items-center gap-1">
              {last ? (
                <span aria-current="page" className={cn('inline-flex min-h-11 items-center font-semibold', onBrand ? 'text-(--on-brand)' : 'text-(--ink)')}>
                  <Ltr>{it.label}</Ltr>
                </span>
              ) : (
                <a href={it.href} className={cn('inline-flex min-h-11 items-center rounded-md underline-offset-4 hover:underline', onBrand ? 'text-(--on-brand-muted) ' + focusRingOnBrand : 'text-(--ink-muted) ' + focusRing)}>
                  {it.label}
                </a>
              )}
              {!last && <ChevronRight className={cn('size-4 shrink-0 rtl:rotate-180', onBrand ? 'text-(--on-brand-muted)' : 'text-(--ink-subtle)')} aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Neutral airline mark: two letters in a box. Never a real or imitated logo. */
export function Monogram({ code, size = 'md', onBrand }: { code: string; size?: 'sm' | 'md' | 'lg'; onBrand?: boolean }) {
  return (
    <span
      aria-hidden
      dir="ltr"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-md border font-bold tracking-wide',
        size === 'sm' && 'size-9 text-xs',
        size === 'md' && 'size-11 text-sm',
        size === 'lg' && 'size-14 text-lg',
        onBrand ? 'border-(--line-on-brand) text-(--on-brand)' : 'border-(--border-strong) bg-(--surface-2) text-(--brand-ink)',
      )}
    >
      {code}
    </span>
  );
}

/** Mon..Sun, the days it flies filled, the rest outlined. Text says it too, so colour is never the only signal. */
export function DaysStrip({ days, t, locale }: { days: number[]; t: Common; locale: 'ar' | 'en' }) {
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <ul className="grid grid-cols-7 gap-1.5" aria-label={t.daysTitle}>
      {order.map((d) => {
        const on = days.includes(d);
        return (
          <li
            key={d}
            title={dayLabel(d, locale, 'long')}
            className={cn(
              'flex min-h-14 flex-col items-center justify-center rounded-md border px-0.5 text-center',
              on ? 'border-(--brand-ink) bg-(--brand-soft) text-(--brand-ink)' : 'border-(--line) text-(--ink-muted)',
            )}
          >
            <span className="text-xs font-bold">{dayLabel(d, locale)}</span>
            <span className="sr-only">{on ? t.operates : t.noFlight}</span>
            <span aria-hidden className="text-xs">{on ? '●' : '–'}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function operatingDaysText(days: number[], locale: 'ar' | 'en', t: Common): string {
  if (days.length === 7) return t.daily;
  return [1, 2, 3, 4, 5, 6, 0].filter((d) => days.includes(d)).map((d) => dayLabel(d, locale, 'long')).join(locale === 'ar' ? '، ' : ', ');
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-(--line) rounded-xl border border-(--line) bg-(--card)">
      {items.map((it, i) => (
        <details key={it.q} className="group" open={i === 0 ? undefined : undefined}>
          <summary className={cn('flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-start font-semibold text-(--brand-ink) [&::-webkit-details-marker]:hidden', focusRing)}>
            <span>{it.q}</span>
            <ChevronDown className="size-5 shrink-0 text-(--ink-muted) transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
          </summary>
          <p className="px-4 pb-4 text-sm leading-7 text-(--ink)">{it.a}</p>
        </details>
      ))}
    </div>
  );
}

export function faqItems(f: FlightData, t: Common, locale: 'ar' | 'en', seen: string | null): { q: string; a: string }[] {
  const from = f.origin.city[locale];
  const to = f.destination.city[locale];
  const q = t.faq;
  return [
    { q: fill(q.directQ, { number: f.number }), a: f.stops === 0 ? fill(q.directYes, { from, to }) : fill(q.directNo, { n: f.stops }) },
    { q: q.timeQ, a: fill(q.timeA, { d: duration(f.durationMin, t) }) },
    {
      q: q.termQ,
      a: f.origin.terminal && f.destination.terminal ? fill(q.termYes, { from, to, a: f.origin.terminal, b: f.destination.terminal }) : q.termNo,
    },
    { q: q.bagQ, a: q.bagA },
    { q: q.daysQ, a: fill(q.daysA, { days: operatingDaysText(f.days, locale, t) }) },
    ...(seen ? [{ q: q.priceQ, a: fill(q.priceA, { date: seen }) }] : []),
  ];
}

export function StateBlock({ kind, t, onRetry }: { kind: 'empty' | 'error'; t: Common['state']; onRetry?: () => void }) {
  const Icon = kind === 'empty' ? SearchX : TriangleAlert;
  return (
    <section className="mx-auto my-16 w-full max-w-lg rounded-xl border border-(--line) bg-(--card) p-8 text-center" role={kind === 'error' ? 'alert' : undefined}>
      <Icon className="mx-auto size-8 text-(--ink-muted)" aria-hidden />
      <h1 className="mt-4 text-xl font-bold text-(--brand-ink)">{kind === 'empty' ? t.emptyTitle : t.errorTitle}</h1>
      <p className="mt-2 text-sm leading-7 text-(--ink-muted)">{kind === 'empty' ? t.emptyBody : t.errorBody}</p>
      {kind === 'empty' ? (
        <a href="#search" className={cn('mt-6 inline-flex min-h-11 items-center rounded-md bg-(--action) px-6 font-bold text-(--action-foreground) hover:bg-(--action-hover)', focusRing)}>{t.emptyCta}</a>
      ) : (
        <button type="button" onClick={onRetry} className={cn('mt-6 inline-flex min-h-11 items-center rounded-md border border-(--border-strong) px-6 font-bold text-(--brand-ink) hover:bg-(--surface-2)', focusRing)}>{t.retry}</button>
      )}
    </section>
  );
}

export function LoadingBlock({ label }: { label: string }) {
  const bar = 'animate-pulse rounded-md bg-(--surface-3) motion-reduce:animate-none';
  return (
    <div role="status" aria-label={label} className="mx-auto w-full max-w-[80rem] space-y-4 px-4 py-8 sm:px-6 lg:px-8">
      <div className={cn(bar, 'h-10 w-2/3 max-w-md')} />
      <div className={cn(bar, 'h-40 w-full')} />
      <div className="grid gap-4 md:grid-cols-3">
        <div className={cn(bar, 'h-32')} />
        <div className={cn(bar, 'h-32')} />
        <div className={cn(bar, 'h-32')} />
      </div>
    </div>
  );
}

export function SectionTitle({ id, children, hint }: { id: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <h2 id={id} className="scroll-mt-28 text-xl font-bold text-(--brand-ink)">{children}</h2>
      {hint}
    </div>
  );
}

export function Pill({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' }) {
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold', tone === 'success' ? 'border-(--success) text-(--success-ink)' : 'border-(--border-strong) text-(--ink-muted)')}>
      {children}
    </span>
  );
}
