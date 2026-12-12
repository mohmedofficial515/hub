import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import { city, daysAgo, fmtDate, fmtDuration, fmtMoney, type Airline } from '@lab/mocks/seo';
import { focusRing, SectionHead } from '@lab/ui/seo-chrome';
import { fill, type Messages } from '../i18n';

const STALE_DAYS = 5;

export function Routes({ airline, prices, onRetry, t }: { airline: Airline; prices: 'ready' | 'loading' | 'error'; onRetry: () => void; t: Messages['routes'] }) {
  const locale = useLocale();
  const reduce = useReducedMotion();
  const empty = airline.routes.length === 0;
  return (
    <section aria-labelledby="routes-title" aria-busy={prices === 'loading'}>
      <SectionHead id="routes-title" title={t.title} hint={empty ? undefined : t.hint} />
      {empty ? (
        <div className="rounded-[14px] border border-dashed border-(--border-strong) p-6 text-center sm:p-8">
          <p className="text-base font-bold text-(--brand-ink)">{t.emptyTitle}</p>
          <p className="mx-auto mt-1 max-w-md text-base text-(--ink-muted)">{t.emptyBody}</p>
          <a href="#search-title" className={cn('mt-4 inline-flex min-h-11 items-center rounded-lg bg-(--action) px-5 font-bold text-(--action-foreground) hover:bg-(--action-hover)', focusRing)}>{t.emptyCta}</a>
        </div>
      ) : (
        <>
          {prices === 'error' && (
            <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-(--line) bg-(--warning-soft) p-4">
              <div>
                <p className="font-bold text-(--warning-ink)">{t.errorTitle}</p>
                <p className="text-sm text-(--ink)">{t.errorBody}</p>
              </div>
              <button type="button" onClick={onRetry} className={cn('min-h-11 rounded-lg border border-(--border-strong) bg-(--card) px-4 text-sm font-bold text-(--ink)', focusRing)}>{t.retry}</button>
            </div>
          )}
          <ul className="divide-y divide-(--line) border-y border-(--line)">
            {airline.routes.map((r, i) => {
              const age = daysAgo(r.seenAt);
              const stale = age >= STALE_DAYS;
              const from = city(r.from, locale);
              const to = city(r.to, locale);
              return (
                <motion.li
                  key={r.from + r.to}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.28, delay: Math.min(i, 5) * 0.04 }}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-4 sm:grid-cols-[minmax(0,1fr)_9rem_auto] sm:gap-x-6"
                >
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-x-2 text-lg font-bold text-(--brand-ink)">
                      <span>{from}</span>
                      <ArrowRight aria-hidden className="size-4 shrink-0 text-(--ink-muted) rtl:rotate-180" />
                      <span>{to}</span>
                    </p>
                    <p className="text-sm text-(--ink-muted)">
                      <bdi translate="no" className="tabular-nums">{r.from} · {r.to}</bdi> · {fmtDuration(r.durationMin, locale)} · {r.nonstop ? t.nonstop : t.stops}
                    </p>
                  </div>
                  <div className="text-end sm:order-none sm:text-start">
                    {prices === 'loading' ? (
                      <div role="status" aria-label={t.loading} className="space-y-1.5">
                        <div className="h-5 w-20 animate-pulse rounded bg-(--surface-3) motion-reduce:animate-none" />
                        <div className="h-3.5 w-24 animate-pulse rounded bg-(--surface-3) motion-reduce:animate-none" />
                      </div>
                    ) : prices === 'error' ? (
                      <p className="text-sm text-(--ink-muted)">{t.unavailable}</p>
                    ) : (
                      <>
                        <p className="text-sm text-(--ink-muted)">{t.from}</p>
                        <p className="text-xl leading-tight font-bold text-(--brand-ink) tabular-nums">{fmtMoney(r.price, r.currency, locale)}</p>
                        <p className={cn('text-xs', stale ? 'font-semibold text-(--warning-ink)' : 'text-(--ink-muted)')}>
                          {stale ? fill(t.seenOld, { n: age }) : fill(t.seen, { date: fmtDate(r.seenAt, locale) })}
                        </p>
                      </>
                    )}
                  </div>
                  <a
                    href="#search-title"
                    aria-label={fill(t.searchRoute, { from, to })}
                    className={cn('col-span-2 inline-flex min-h-11 items-center justify-center rounded-lg border border-(--border-strong) px-5 text-sm font-bold text-(--brand-ink) hover:bg-(--surface-3) sm:col-span-1', focusRing)}
                  >
                    {t.search}
                  </a>
                </motion.li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
