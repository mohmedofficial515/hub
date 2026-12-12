import type { ReactNode } from 'react';
import { ArrowDownUp, BadgeCheck, Briefcase, CheckSquare, CircleAlert, CircleCheck, Plane, SlidersHorizontal, Tag } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { RESULTS, RUH_IST, day, duration, money, type ResultRow } from './data';
import { HeroBand } from './site';
import { CARD, Money } from './ui';

/**
 * The results page around pieces 5 and 7, simplified: search summary, the stored sort and filters (cheapest; direct,
 * bag included), the list, and the filters column on large screens.
 */
export function ResultsScene({ top, showClosest = false }: { top?: ReactNode; showClosest?: boolean }) {
  const t = useT(messages);
  const locale = useLocale();
  const date = day(RUH_IST.date, locale);
  return (
    <div className="min-h-[60rem] bg-background pb-12 text-foreground">
      <HeroBand title={t.results.heroTitle} className="pb-24" />
      <div className="relative z-10 container mx-auto -mt-16 px-4">
        <div className={cn(CARD, 'flex flex-wrap items-center justify-between gap-3 px-4 py-3 shadow-sm sm:px-5')}>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-brand-ink sm:text-base">{t.results.search(date)}</p>
            <p className="text-xs font-medium text-ink-muted">{t.results.searchMeta(date)}</p>
          </div>
          <span className="rounded-md border border-border px-4 py-2 text-sm font-bold text-ink">{t.results.modify}</span>
        </div>

        <div className="mt-6 flex flex-col gap-6 lg:flex-row">
          <div className="min-w-0 flex-1 space-y-4">
            {top}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-ink">{t.results.count(RESULTS.length)}</p>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                  <ArrowDownUp className="size-3.5" aria-hidden />
                  {t.results.sortBy}
                </span>
                <div className="flex rounded-md border border-border bg-surface-3/90 p-1">
                  {t.results.sorts.map((label, index) => (
                    <span
                      key={label}
                      aria-current={index === 0 || undefined}
                      className={cn(
                        'rounded px-3 py-1 text-xs font-bold',
                        index === 0 ? 'bg-card text-foreground shadow-xs ring-1 ring-border/80' : 'text-ink-muted',
                      )}
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 lg:hidden">
              <span className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-ink">
                <SlidersHorizontal className="size-3.5" aria-hidden />
                {t.results.filters} (2)
              </span>
              {t.results.filterNames.map((name) => (
                <span key={name} className="rounded-full border border-secondary/40 bg-secondary/10 px-3 py-1.5 text-xs font-bold text-secondary dark:text-action-ink">
                  {name}
                </span>
              ))}
            </div>
            <ul className="grid gap-5">
              {RESULTS.map((row) => (
                <li key={row.flight}>
                  <ResultCard row={row} closest={showClosest && row.closest} />
                </li>
              ))}
            </ul>
          </div>
          <FiltersColumn />
        </div>
      </div>
    </div>
  );
}

function ResultCard({ row, closest }: { row: ResultRow; closest?: boolean }) {
  const t = useT(messages);
  const locale = useLocale();
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      {closest && (
        <div className="flex items-center gap-1.5 border-b border-border px-4 py-2 text-xs font-bold text-secondary dark:text-action-ink">
          <Tag className="size-3.5" aria-hidden />
          {t.gone.closest}
        </div>
      )}
      <div className="flex flex-col lg:flex-row">
        <div className="flex items-center gap-3 px-4 pt-4 lg:w-40 lg:flex-col lg:justify-center lg:px-4 lg:py-6 lg:text-center">
          <span className="flex size-12 items-center justify-center rounded-xl border border-border bg-surface-2 text-sm font-bold text-brand-ink" dir="ltr">
            {row.initials}
          </span>
          <span>
            <span className="block text-sm font-bold text-ink">{row.airline[locale]}</span>
            <span className="block text-xs text-ink-muted">{t.results.economy}</span>
          </span>
        </div>
        <div className="flex flex-1 items-center gap-3 px-4 py-5 sm:px-6">
          <div className="text-center">
            <p className="text-2xl font-medium tracking-tight text-brand-ink tabular-nums sm:text-3xl">{row.depTime}</p>
            <span className="mt-1.5 inline-block rounded-md bg-surface-3 px-2 py-0.5 text-xs font-semibold text-ink">RUH</span>
          </div>
          <div className="flex flex-1 flex-col items-center gap-1.5">
            <span className="rounded-full bg-info-soft px-2.5 py-0.5 text-xs font-bold text-ink-muted">{duration(row.durationMin, locale)}</span>
            <span className="relative flex w-full items-center justify-center">
              <span className="absolute h-px w-full border-t border-dashed border-border-strong" />
              <Plane className="relative size-4 rotate-45 bg-card text-secondary rtl:-rotate-45" aria-hidden />
            </span>
            <span className="text-xs text-ink-muted">{t.results.direct}</span>
          </div>
          <div className="text-center">
            <p className="text-2xl font-medium tracking-tight text-brand-ink tabular-nums sm:text-3xl">{row.arrTime}</p>
            <span className="mt-1.5 inline-block rounded-md bg-surface-3 px-2 py-0.5 text-xs font-semibold text-ink">IST</span>
          </div>
        </div>
        <div className="flex flex-row flex-wrap items-center justify-between gap-3 bg-surface-2/70 p-4 sm:p-5 lg:w-56 lg:flex-col lg:items-stretch lg:justify-center lg:text-center">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-ink-muted">{t.results.total}</span>
            <Money className="text-2xl leading-none font-bold tracking-tight text-brand-ink lg:text-3xl">{money(row.total, locale)}</Money>
            <span
              className={cn(
                'mt-1 inline-flex w-fit items-center gap-1 rounded-md border px-2 py-0.5 text-2xs font-bold lg:mx-auto',
                row.refundable ? 'border-success/40 bg-success-soft text-success-ink' : 'border-danger/40 bg-danger-soft text-danger-ink',
              )}
            >
              {row.refundable ? <CircleCheck className="size-3" aria-hidden /> : <CircleAlert className="size-3" aria-hidden />}
              {row.refundable ? t.results.refundable : t.results.nonRefundable}
            </span>
          </div>
          <span className="flex min-h-11 items-center justify-center rounded-lg bg-secondary px-6 text-sm font-bold text-white">{t.results.book}</span>
        </div>
      </div>
    </article>
  );
}

function FiltersColumn() {
  const t = useT(messages);
  const locale = useLocale();
  const groups = [
    { icon: BadgeCheck, title: t.results.stops, value: t.results.filterNames[0] },
    { icon: Briefcase, title: t.results.baggage, value: t.results.filterNames[1] },
  ];
  return (
    <aside className="hidden w-72 shrink-0 lg:block">
      <div className={cn(CARD, 'sticky top-6 space-y-6 p-5')}>
        <p className="flex items-center gap-2 text-sm font-bold text-brand-ink">
          <SlidersHorizontal className="size-4 text-secondary" aria-hidden />
          {t.results.filters}
        </p>
        {groups.map((group) => (
          <div key={group.title}>
            <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-ink">
              <group.icon className="size-4 text-secondary" aria-hidden />
              {group.title}
            </p>
            <span className="flex items-center gap-2 rounded-xl border border-secondary/50 bg-secondary/5 px-3 py-2.5 text-sm font-semibold text-ink">
              <CheckSquare className="size-4 text-secondary" aria-hidden />
              {group.value}
            </span>
          </div>
        ))}
        <div>
          <p className="mb-2 text-sm font-bold text-ink">{t.results.price}</p>
          <p className="flex justify-between text-lg font-bold text-brand-ink">
            <Money>{money(1180, locale)}</Money>
            <Money>{money(1420, locale)}</Money>
          </p>
          <div className="mt-2 h-1.5 rounded-full bg-highlight" />
        </div>
      </div>
    </aside>
  );
}
