import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import { city, daysAgo, fmtDate, fmtDuration, fmtMoney, type Airline } from '@lab/mocks/seo';
import { focusRing } from '@lab/ui/seo-chrome';
import { fill, type Messages } from '../i18n';

const STALE_DAYS = 5;

export function Board({ airline, prices, onRetry, t, b }: { airline: Airline; prices: 'ready' | 'loading' | 'error'; onRetry: () => void; t: Messages['routes']; b: Messages['board'] }) {
  const locale = useLocale();
  const reduce = useReducedMotion();
  const [origin, setOrigin] = useState<string | null>(null);
  const [sort, setSort] = useState<'price' | 'time'>('price');
  const origins = [...new Set(airline.routes.map((r) => r.from))];
  const rows = airline.routes
    .filter((r) => !origin || r.from === origin)
    .sort((x, y) => (sort === 'price' ? x.price - y.price : x.durationMin - y.durationMin));
  const chip = (on: boolean) =>
    cn('inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold', on ? 'border-(--brand-ink) bg-(--brand-ink) text-(--brand-foreground)' : 'border-(--border-strong) text-(--ink) hover:bg-(--surface-3)', focusRing);
  return (
    <section id="routes" aria-labelledby="routes-title" aria-busy={prices === 'loading'} className="scroll-mt-28">
      <div className="mb-5">
        <h2 id="routes-title" className="text-xl font-bold text-(--brand-ink) sm:text-2xl">{t.title}</h2>
        {airline.routes.length > 0 && <p className="mt-1 text-base text-(--ink-muted)">{t.hint}</p>}
      </div>
      {airline.routes.length === 0 ? (
        <div className="rounded-[18px] border border-dashed border-(--border-strong) p-8 text-center">
          <p className="text-lg font-bold text-(--brand-ink)">{t.emptyTitle}</p>
          <p className="mx-auto mt-1 max-w-md text-base text-(--ink-muted)">{t.emptyBody}</p>
          <a href="#top" className={cn('mt-4 inline-flex min-h-11 items-center rounded-lg bg-(--action) px-5 font-bold text-(--action-foreground) hover:bg-(--action-hover)', focusRing)}>{t.emptyCta}</a>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div role="group" aria-label={b.filter} className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={!origin} onClick={() => setOrigin(null)} className={chip(!origin)}>{b.all}</button>
              {origins.map((o) => (
                <button key={o} type="button" aria-pressed={origin === o} onClick={() => setOrigin(o)} className={chip(origin === o)}>{city(o, locale)}</button>
              ))}
            </div>
            <div role="group" aria-label={b.sort} className="flex gap-2">
              <button type="button" aria-pressed={sort === 'price'} onClick={() => setSort('price')} className={chip(sort === 'price')}>{b.byPrice}</button>
              <button type="button" aria-pressed={sort === 'time'} onClick={() => setSort('time')} className={chip(sort === 'time')}>{b.byTime}</button>
            </div>
          </div>
          {prices === 'error' && (
            <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-(--line) bg-(--warning-soft) p-4">
              <div>
                <p className="font-bold text-(--warning-ink)">{t.errorTitle}</p>
                <p className="text-sm text-(--ink)">{t.errorBody}</p>
              </div>
              <button type="button" onClick={onRetry} className={cn('min-h-11 rounded-lg border border-(--border-strong) bg-(--card) px-4 text-sm font-bold text-(--ink)', focusRing)}>{t.retry}</button>
            </div>
          )}
          <div className="overflow-hidden rounded-[18px] border border-(--line)">
            <div aria-hidden className="hidden grid-cols-[minmax(0,2fr)_6rem_7rem_minmax(0,1.3fr)_7rem] gap-4 border-b border-(--line) bg-(--surface-2) px-5 py-2.5 text-xs font-bold text-(--ink-muted) md:grid">
              <span>{b.route}</span>
              <span>{b.time}</span>
              <span>{b.stops}</span>
              <span>{b.price}</span>
              <span />
            </div>
            <ul className="divide-y divide-(--line)">
              {rows.length === 0 && <li className="p-6 text-center text-base text-(--ink-muted)">{b.noMatch}</li>}
              {rows.map((r, i) => {
                const age = daysAgo(r.seenAt);
                const stale = age >= STALE_DAYS;
                const from = city(r.from, locale);
                const to = city(r.to, locale);
                return (
                  <motion.li
                    key={r.from + r.to}
                    layout={!reduce}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(i, 5) * 0.03 }}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 bg-(--card) px-4 py-4 md:grid-cols-[minmax(0,2fr)_6rem_7rem_minmax(0,1.3fr)_7rem] md:px-5"
                  >
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-x-2 text-lg font-bold text-(--brand-ink)">
                        {from}
                        <ArrowRight aria-hidden className="size-4 text-(--ink-muted) rtl:rotate-180" />
                        {to}
                      </p>
                      <p className="text-sm text-(--ink-muted)" dir="ltr" translate="no" style={{ textAlign: 'start' }}>
                        <bdi className="tabular-nums">{r.from} - {r.to}</bdi>
                      </p>
                    </div>
                    <p className="hidden text-base text-(--ink) md:block">{fmtDuration(r.durationMin, locale)}</p>
                    <p className="hidden text-base text-(--ink) md:block">{r.nonstop ? t.nonstop : t.stops}</p>
                    <div className="text-end md:text-start">
                      {prices === 'loading' ? (
                        <div role="status" aria-label={t.loading} className="flex flex-col items-end gap-1.5 md:items-start">
                          <div className="h-5 w-20 animate-pulse rounded bg-(--surface-3) motion-reduce:animate-none" />
                          <div className="h-3.5 w-24 animate-pulse rounded bg-(--surface-3) motion-reduce:animate-none" />
                        </div>
                      ) : prices === 'error' ? (
                        <p className="text-sm text-(--ink-muted)">{t.unavailable}</p>
                      ) : (
                        <>
                          <p className="text-xs font-semibold text-(--ink-muted) md:hidden">{t.from}</p>
                          <p className="text-xl leading-tight font-bold text-(--brand-ink) tabular-nums">
                            <span className="me-1.5 hidden text-xs font-semibold text-(--ink-muted) md:inline">{t.from}</span>
                            {fmtMoney(r.price, r.currency, locale)}
                          </p>
                          <p className={cn('text-xs', stale ? 'font-semibold text-(--warning-ink)' : 'text-(--ink-muted)')}>
                            {stale ? fill(t.seenOld, { n: age }) : fill(t.seen, { date: fmtDate(r.seenAt, locale) })}
                          </p>
                        </>
                      )}
                    </div>
                    <p className="col-span-2 text-sm text-(--ink-muted) md:hidden">
                      {fmtDuration(r.durationMin, locale)} · {r.nonstop ? t.nonstop : t.stops}
                    </p>
                    <a
                      href="#top"
                      aria-label={fill(t.searchRoute, { from, to })}
                      className={cn('col-span-2 inline-flex min-h-11 items-center justify-center rounded-lg border border-(--border-strong) px-4 text-sm font-bold text-(--brand-ink) hover:bg-(--surface-3) md:col-span-1', focusRing)}
                    >
                      {t.search}
                    </a>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </section>
  );
}
