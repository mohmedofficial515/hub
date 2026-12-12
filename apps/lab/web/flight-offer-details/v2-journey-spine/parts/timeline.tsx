import { Fragment, type ReactNode } from 'react';
import { Clock, MoonStar, TriangleAlert } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import type { Direction, Segment } from '../../_shared/mock';
import { clockOf, dateOf, dayMonthOf, dayOffsetOf, directionMinutes, durationOf, layoverBetween, pick, type Layover } from '../../_shared/model';
import { Ltr, Monogram } from '../../_shared/ui';

/**
 * One direction as a vertical spine: time at the reading start, a rail with a dot at every take-off and landing,
 * the flight's facts on the other side. Between two flights the rail turns dashed and carries the layover with its
 * warnings (airport change, overnight, short connection) in words, not colour alone.
 */
export function DirectionSpine({ direction }: { direction: Direction }) {
  const t = useT(messages);
  const locale = useLocale();
  const first = direction.segments[0];
  const last = direction.segments[direction.segments.length - 1];
  const stops = direction.segments.length - 1;
  const heading = direction.id === 'outbound' ? t.outbound : t.inbound;

  return (
    <article aria-labelledby={`dir-${direction.id}`} className="rounded-2xl border border-border bg-card">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h3 id={`dir-${direction.id}`} className="text-lg font-semibold text-brand-ink">
            {heading}
            <span className="ms-2 text-sm font-medium text-ink-muted">{dateOf(first.departingAt, locale, true)}</span>
          </h3>
          <p className="text-sm text-ink">
            {pick(first.origin.city, locale)}
            <span aria-hidden className="mx-1.5 text-ink-muted rtl:hidden">→</span>
            <span aria-hidden className="mx-1.5 text-ink-muted ltr:hidden">←</span>
            <span className="sr-only"> {locale === 'ar' ? 'إلى' : 'to'} </span>
            {pick(last.destination.city, locale)}
          </p>
        </div>
        <p className="text-sm text-ink-muted">
          <span className="font-semibold text-ink tnum">{durationOf(directionMinutes(direction), locale)}</span>
          <span aria-hidden> · </span>
          {t.stopsCount(stops)}
        </p>
      </header>

      <div className="px-4 py-5 sm:px-6">
        {direction.segments.map((seg, i) => {
          const next = direction.segments[i + 1];
          return (
            <Fragment key={seg.id}>
              <SegmentBlock seg={seg} />
              {next && <LayoverRow layover={layoverBetween(seg, next)} seg={seg} next={next} />}
            </Fragment>
          );
        })}
      </div>
    </article>
  );
}

const COL = 'grid grid-cols-[3.25rem_1.25rem_minmax(0,1fr)] gap-x-2.5 sm:grid-cols-[4.5rem_1.25rem_minmax(0,1fr)] sm:gap-x-4';

function Dot({ filled, part }: { filled?: boolean; part: 'top' | 'bottom' }) {
  return (
    <span aria-hidden className="relative flex justify-center">
      <span className={cn('absolute w-px bg-brand-ink', part === 'top' ? 'top-[0.9rem] bottom-0' : 'top-0 h-[0.9rem]')} />
      <span className={cn('relative mt-[0.4rem] size-3 rounded-full border-2 border-brand-ink', filled ? 'bg-brand-ink' : 'bg-card')} />
    </span>
  );
}

function Rail({ children }: { children?: ReactNode }) {
  return (
    <span aria-hidden className="relative flex justify-center">
      <span className="absolute inset-y-0 w-px bg-brand-ink" />
      {children}
    </span>
  );
}

function Time({ time, sub, plus, plusLabel }: { time: string; sub: string; plus?: string; plusLabel?: string }) {
  return (
    <div className="text-end">
      <p className="text-lg leading-7 font-semibold text-brand-ink" dir="ltr">
        <span className="tnum">{time}</span>
        {plus && (
          <sup className="ms-0.5 text-xs font-semibold text-warning-ink">
            {plus}
            <span className="sr-only"> {plusLabel}</span>
          </sup>
        )}
      </p>
      <p className="text-xs text-ink-muted">{sub}</p>
    </div>
  );
}

function Place({ seg, end }: { seg: Segment; end: 'origin' | 'destination' }) {
  const t = useT(messages);
  const locale = useLocale();
  const p = seg[end];
  const terminal = end === 'origin' ? seg.originTerminal : seg.destinationTerminal;
  return (
    <div className="min-w-0 pt-0.5">
      <p className="text-base leading-6 font-semibold text-ink">
        {pick(p.city, locale)} <Ltr className="font-mono text-sm font-medium text-ink-muted">{p.iata}</Ltr>
      </p>
      <p className="text-sm text-ink-muted">
        {pick(p.airport, locale)}
        {terminal && (
          <>
            <span aria-hidden> · </span>
            {t.seg.terminal(terminal)}
          </>
        )}
      </p>
    </div>
  );
}

function SegmentBlock({ seg }: { seg: Segment }) {
  const t = useT(messages);
  const locale = useLocale();
  const offset = dayOffsetOf(seg.departingAt, seg.arrivingAt);
  return (
    <div className={COL}>
      <Time time={clockOf(seg.departingAt)} sub={dayMonthOf(seg.departingAt, locale)} />
      <Dot filled part="top" />
      <Place seg={seg} end="origin" />

      <span />
      <Rail />
      <div className="my-3 flex items-start gap-3 rounded-xl bg-surface-2 p-3">
        <Monogram code={seg.marketing.iata} className="hidden size-9 text-xs sm:grid" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-semibold text-ink">
            {pick(seg.marketing.name, locale)}
            <span aria-hidden> · </span>
            <Ltr>{seg.flightNumber}</Ltr>
          </p>
          <p className="text-ink-muted">
            <span className="tnum">{durationOf(seg.durationMinutes, locale)}</span>
            <span aria-hidden> · </span>
            {seg.aircraft}
            <span aria-hidden> · </span>
            {t.seg.cabin}
          </p>
          {seg.operatedBy && <p className="text-ink-muted">{t.seg.operatedBy(pick(seg.operatedBy, locale))}</p>}
        </div>
      </div>

      <Time
        time={clockOf(seg.arrivingAt)}
        sub={dayMonthOf(seg.arrivingAt, locale)}
        plus={offset > 0 ? t.nextDay(offset) : undefined}
        plusLabel={offset > 0 ? t.nextDayLong(offset) : undefined}
      />
      <Dot part="bottom" />
      <Place seg={seg} end="destination" />
    </div>
  );
}

function LayoverRow({ layover, seg, next }: { layover: Layover; seg: Segment; next: Segment }) {
  const t = useT(messages);
  const locale = useLocale();
  const city = pick(seg.destination.city, locale);
  const warnings: { key: string; icon: typeof Clock; title: string; hint: string }[] = [];
  if (layover.airportChange) {
    warnings.push({ key: 'ap', icon: TriangleAlert, title: t.layover.airportChange(seg.destination.iata, next.origin.iata), hint: t.layover.airportChangeHint });
  }
  if (layover.overnight) warnings.push({ key: 'on', icon: MoonStar, title: t.layover.overnight, hint: t.layover.overnightHint });
  if (layover.tight) warnings.push({ key: 'tight', icon: TriangleAlert, title: t.layover.tight, hint: t.layover.tightHint });

  return (
    <div className={cn(COL, 'my-1')}>
      <span />
      <span aria-hidden className="relative flex justify-center">
        <span className="absolute inset-y-0 border-s border-dashed border-ink-muted" />
      </span>
      <div className="min-w-0 space-y-2 py-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Clock className="size-4 shrink-0 text-ink-muted" aria-hidden />
          <span>{t.layover.title(durationOf(layover.minutes, locale), city)}</span>
        </p>
        {warnings.map((w) => (
          <div key={w.key} className="flex items-start gap-2.5 rounded-xl border border-border bg-warning-soft p-3">
            <w.icon className="mt-0.5 size-5 shrink-0 text-warning-ink" aria-hidden />
            <div className="min-w-0 text-sm">
              <p className="font-semibold text-ink">{w.title}</p>
              <p className="text-ink-muted">{w.hint}</p>
            </div>
          </div>
        ))}
        {warnings.length === 0 && <p className="text-sm text-ink-muted">{t.layover.fine}</p>}
      </div>
    </div>
  );
}
