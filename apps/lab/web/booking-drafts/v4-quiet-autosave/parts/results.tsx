/**
 * The flight results page, simplified (features/flights/index.tsx): modify bar, filter sidebar, results bar and
 * FlightCard (CarrierPanel · SliceRoute · BookPanel). The saved booking speaks above the list.
 */
import type { ReactNode } from 'react';
import { Bookmark, ChevronDown, CircleCheck, CircleX, Plane, SlidersHorizontal, X } from 'lucide-react';
import { cn } from '@lab/utils';
import { AIRLINE, DRAFT, RESULTS, cityRoute, day, fill, money, useText } from './data';
import { Amount, GATE_SECONDARY, Notice, TEXT_BUTTON } from './ui';
import { HeroBand } from './site';

export function ResultsFrame({ route, children, list }: { route: [string, string]; children?: ReactNode; list: ReactNode }) {
  const { t, lang } = useText();
  const filters = [t.res.filterStops, t.res.filterAirline, t.res.filterTime];
  return (
    <div className="bg-background text-foreground min-h-screen pb-24">
      <HeroBand title={t.res.heroTitle} active={1} className="h-[200px] sm:h-[210px]" />
      <div className="container mx-auto px-4 pt-6">
        <div className="border-border bg-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3">
          <p className="text-brand-ink text-sm font-bold">
            {fill(t.res.searchLine, { route: cityRoute(route[0], route[1], lang), date: day(DRAFT.departs, lang) })}
          </p>
          <button type="button" className={GATE_SECONDARY}>
            {t.res.modify}
          </button>
        </div>
        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
          <aside className="border-border bg-card hidden w-[300px] shrink-0 rounded-2xl border p-5 lg:block">
            <h2 className="text-brand-ink flex items-center gap-2 text-sm font-bold">
              <SlidersHorizontal className="text-secondary size-4" aria-hidden />
              {t.res.filterTitle}
            </h2>
            <ul className="mt-4 space-y-2">
              {filters.map((filter) => (
                <li key={filter} className="border-secondary/30 bg-secondary/5 text-ink rounded-xl border px-3 py-2.5 text-sm font-semibold">
                  {filter}
                </li>
              ))}
            </ul>
          </aside>
          <div className="min-w-0 flex-1 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-brand-ink text-sm font-bold">
                {fill(t.res.count, { n: 8 })} <span className="text-ink-muted font-semibold">· {t.res.sort}</span>
              </p>
              <button type="button" className={cn(GATE_SECONDARY, 'px-4 lg:hidden')}>
                <SlidersHorizontal className="size-4" aria-hidden />
                {t.res.filters} (3)
              </button>
            </div>
            {children}
            {list}
          </div>
        </div>
      </div>
    </div>
  );
}

type Result = (typeof RESULTS)[number];

/** FlightCard: carrier, the slice across the middle, the book panel; an optional tag line in words above. */
export function ResultCard({ result, from, to, tag }: { result: Result; from: string; to: string; tag?: string }) {
  const { t, lang } = useText();
  return (
    <div className="border-border bg-card overflow-hidden rounded-2xl border">
      {tag && (
        <p className="border-border text-secondary dark:text-secondary bg-surface-2/60 flex items-center gap-2 border-b px-4 py-2 text-xs font-bold">
          <Bookmark className="size-3.5" aria-hidden />
          {tag}
        </p>
      )}
      <div className="divide-border flex flex-col divide-y lg:flex-row lg:divide-x lg:divide-y-0 rtl:lg:divide-x-reverse">
        <div className="flex shrink-0 flex-row items-center gap-3 p-4 lg:w-40 lg:flex-col lg:justify-center lg:text-center">
          <span className="border-border text-ink-muted flex size-12 shrink-0 items-center justify-center rounded-lg border bg-white p-2 text-sm font-bold">
            {result.carrier}
          </span>
          <span>
            <span className="text-brand-ink block text-sm font-bold">{AIRLINE[result.carrier][lang]}</span>
            <span className="text-ink-muted block text-xs">{t.res.economy}</span>
          </span>
        </div>
        <div className="flex flex-1 items-center justify-between gap-2 px-4 py-5 sm:gap-4 sm:px-6">
          {[
            [result.dep, from],
            [result.arr, to],
          ].map(([time, code], index) => (
            <div key={code} className={cn('shrink-0 text-center sm:min-w-[90px]', index === 1 && 'order-3')}>
              <span className="text-ink-muted mb-1 block text-xs font-medium">{day(DRAFT.departs, lang)}</span>
              <span className="text-brand-ink mb-1 block text-2xl font-semibold tracking-tighter tabular-nums sm:text-4xl">{time}</span>
              <span className="border-border/50 bg-surface-3/80 text-ink rounded-md border px-2 py-0.5 text-sm font-medium">{code}</span>
            </div>
          ))}
          <div className="order-2 flex min-w-0 flex-1 flex-col items-center px-1">
            <span className="bg-secondary/15 text-ink mb-2 rounded-full px-2 py-0.5 text-2xs font-semibold whitespace-nowrap sm:text-xs">{result.duration[lang]}</span>
            <span className="relative flex h-4 w-full items-center justify-center">
              <span className="border-border-strong absolute w-full border-t border-dashed" />
              <span className="text-secondary border-border bg-card relative flex h-6 w-6 items-center justify-center rounded-full border">
                <Plane className="size-3.5 rtl:-scale-x-100" aria-hidden />
              </span>
            </span>
            <span className="text-ink-muted mt-2 text-xs font-medium">
              <bdi dir="ltr">{result.flight}</bdi> · {t.co.direct}
            </span>
          </div>
        </div>
        <div className="bg-surface-2/70 flex shrink-0 flex-row flex-wrap items-center justify-between gap-x-4 gap-y-3 p-4 sm:p-5 lg:w-56 lg:flex-col lg:items-stretch lg:justify-center lg:gap-4">
          <div className="flex flex-col gap-1 lg:items-center lg:text-center">
            <span className="text-ink-muted text-xs font-medium">{t.res.totalPrice}</span>
            <Amount className="text-brand-ink text-2xl leading-none font-bold tracking-tight lg:text-3xl">{money(result.price, lang)}</Amount>
            <span
              className={cn(
                'mt-1 inline-flex w-fit items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold',
                result.refundable ? 'border-success/40 bg-success-soft text-success-ink' : 'border-danger/40 bg-danger-soft text-danger-ink',
              )}
            >
              {result.refundable ? <CircleCheck className="size-3.5" aria-hidden /> : <CircleX className="size-3.5" aria-hidden />}
              {result.refundable ? t.res.refundable : t.res.nonRefundable}
            </span>
          </div>
          <button type="button" className="bg-action hover:bg-action-hover flex h-11 w-full cursor-pointer items-center justify-center rounded-md px-5 text-sm font-bold text-white sm:w-auto lg:w-full">
            {t.res.book}
          </button>
        </div>
      </div>
      <div className="border-border bg-surface-2/40 text-ink flex min-h-11 items-center justify-center gap-2 border-t text-sm font-semibold dark:bg-transparent">
        {t.res.fareDetails}
        <ChevronDown className="size-4" aria-hidden />
      </div>
    </div>
  );
}

/** Gone → results: a warning Notice above the list, saying why and what was kept. */
export function GoneNotice({ onDelete, onClose }: { onDelete: () => void; onClose: () => void }) {
  const { t, lang } = useText();
  const vars = { flight: DRAFT.flight, date: day(DRAFT.departs, lang) };
  return (
    <Notice tone="warning" role="status">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-brand-ink text-sm font-bold">{fill(t.res.goneTitle, vars)}</p>
          <p className="mt-1 text-sm leading-relaxed font-medium">{fill(t.res.goneText, vars)}</p>
          <button type="button" onClick={onDelete} className={cn(TEXT_BUTTON, 'text-danger-ink mt-1')}>
            {t.res.goneDelete}
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.res.goneClose}
          className="text-ink-muted hover:bg-warning-soft -m-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-secondary/40"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </Notice>
  );
}
