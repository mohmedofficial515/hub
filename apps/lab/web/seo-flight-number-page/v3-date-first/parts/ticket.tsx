/**
 * The ticket: one white card overlapping the navy block. Left: the flight (monogram, number, codes, times, duration).
 * Right (the stub, split by a dashed hairline): the chosen date, its fare WITH the date it was seen, and the
 * pre-filled search CTA. Choosing another date below swaps the stub (price cross-fades; instant under reduced motion).
 */
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { DATES_SEEN, fmtDate, money, type DatePrice, type FlightData } from '../../_shared/data';
import { fill } from '../../_shared/strings';
import { duration, focusRing, Ltr, Monogram } from '../../_shared/ui';
import { messages } from '../i18n';

export function searchHref(f: FlightData, date: string): string {
  return `#search?from=${f.origin.code}&to=${f.destination.code}&date=${date}&flight=${f.number.replace(' ', '')}&adults=1`;
}

function Stop({ f, side }: { f: FlightData; side: 'from' | 'to' }) {
  const t = useT(messages);
  const l = useLocale();
  const a = side === 'from' ? f.origin : f.destination;
  return (
    <div className={cn('min-w-0', side === 'to' && 'text-end')}>
      <p className="text-3xl leading-none font-bold text-(--brand-ink) sm:text-5xl"><Ltr>{side === 'from' ? f.dep : f.arr}</Ltr>
        {side === 'to' && f.arrDayOffset > 0 && <sup className="ms-1 text-xs font-semibold text-(--ink-muted)">{fill(t.dayOffset, { n: f.arrDayOffset })}</sup>}
      </p>
      <p className="mt-2 font-bold text-(--ink)"><Ltr>{a.code}</Ltr> {a.city[l]}</p>
      <p className="text-xs text-(--ink-muted)">{a.terminal ? fill(t.terminalN, { n: a.terminal }) : `${t.terminal}: ${t.notPublished}`}</p>
    </div>
  );
}

export function Ticket({ f, pick }: { f: FlightData; pick: DatePrice | null }) {
  const t = useT(messages);
  const l = useLocale();
  const reduce = useReducedMotion();
  const dateText = pick ? fmtDate(pick.iso, l, { weekday: 'short', day: 'numeric', month: 'short' }) : null;
  const fare = pick?.price != null ? { amount: pick.price, seen: DATES_SEEN } : !pick && f.from ? { amount: f.from.amount, seen: f.from.seen } : null;
  return (
    <section aria-label={t.x.ticketAria} className="grid rounded-xl border border-(--line) bg-(--card) md:grid-cols-[1fr_auto_19rem]">
      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <Monogram code={f.airlineCode} />
          <p className="min-w-0 font-semibold text-(--ink)"><span className="block truncate">{f.airline[l]}</span><Ltr className="text-sm text-(--ink-muted)">{f.number}</Ltr></p>
        </div>
        <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-start gap-3 sm:gap-6">
          <Stop f={f} side="from" />
          <div className="flex w-16 flex-col items-center pt-3 sm:w-40 sm:pt-5">
            <span aria-hidden className="h-px w-full bg-(--border-strong)" />
            <span className="mt-2 text-center text-sm font-semibold text-(--ink)">{duration(f.durationMin, t)}</span>
            <span className="text-center text-xs text-(--ink-muted)">{f.stops === 0 ? t.nonstop : fill(t.stops, { n: f.stops })}</span>
          </div>
          <Stop f={f} side="to" />
        </div>
        <p className="mt-5 text-xs text-(--ink-muted)">{t.local}</p>
      </div>
      <div aria-hidden className="mx-5 border-t border-dashed border-(--border-strong) md:mx-0 md:my-5 md:border-s md:border-t-0" />
      <div className="flex flex-col gap-3 p-5 sm:p-6" aria-live="polite">
        <p className="text-sm text-(--ink-muted)">{dateText ? `${t.x.selected}: ` : ''}<span className="font-semibold text-(--ink)">{dateText ?? t.x.noDate}</span></p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={pick?.iso ?? 'x'} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            {fare ? (
              <>
                <p className="text-sm text-(--ink-muted)">{t.priceFrom}</p>
                <p className="text-4xl leading-none font-bold text-(--brand-ink)">{money(fare.amount, 'SAR', l)}</p>
                <p className="mt-1 text-sm font-semibold text-(--ink)">{fill(t.priceSeen, { date: fmtDate(fare.seen, l, { day: 'numeric', month: 'short', year: 'numeric' }) })}</p>
                <p className="mt-1 text-xs text-(--ink-muted)">{t.priceNote}</p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold text-(--brand-ink)">{pick ? t.noFare : t.priceNone}</p>
                <p className="mt-1 text-xs text-(--ink-muted)">{t.priceNoneNote}</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
        <a href={searchHref(f, pick?.iso ?? '')} className={cn('mt-auto flex min-h-12 items-center justify-center rounded-md bg-(--action) px-6 font-bold text-(--action-foreground) hover:bg-(--action-hover)', focusRing)}>{t.cta}</a>
        {dateText && <p className="text-xs text-(--ink-muted)">{fill(t.prefilled, { from: f.origin.code, to: f.destination.code, date: dateText })}</p>}
      </div>
    </section>
  );
}
