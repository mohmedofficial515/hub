import { Clock, MoonStar, TriangleAlert } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { DIRECTIONS, type Direction } from '../../_shared/mock';
import { clockOf, dateOf, directionMinutes, durationOf, layoverBetween, pick } from '../../_shared/model';
import { Ltr } from '../../_shared/ui';

const startMs = (d: Direction) => Date.parse(`${d.segments[0].departingAt}Z`);
const pct = (ms: number, d: Direction) => ((ms - startMs(d)) / 60_000 / directionMinutes(d)) * 100;

/**
 * Both directions on one scale of time. Each flight is a block as wide as its duration; the gaps are the waits, drawn
 * dashed. The warnings of a wait sit under the bar as chips with words, so a short or overnight connection is seen
 * before any detail is opened.
 */
export function RouteBars() {
  const t = useT(messages);
  const locale = useLocale();
  return (
    <section aria-labelledby="bar-h" className="rounded-2xl border border-border bg-card p-4 sm:p-6">
      <h2 id="bar-h" className="text-lg font-semibold text-brand-ink">{t.bar.title}</h2>
      <p className="text-sm text-ink-muted">{t.bar.hint}</p>
      <div className="mt-5 space-y-7">
        {DIRECTIONS.map((d) => (
          <Bar key={d.id} direction={d} locale={locale} />
        ))}
      </div>
    </section>
  );
}

function Bar({ direction: d, locale }: { direction: Direction; locale: 'ar' | 'en' }) {
  const t = useT(messages);
  const first = d.segments[0];
  const last = d.segments[d.segments.length - 1];
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h3 className="text-base font-semibold text-ink">
          {d.id === 'outbound' ? t.outbound : t.inbound}
          <span className="ms-2 text-sm font-medium text-ink-muted">{dateOf(first.departingAt, locale)}</span>
        </h3>
        <p className="text-sm text-ink-muted">
          <span className="font-semibold text-ink tnum">{durationOf(directionMinutes(d), locale)}</span>
          <span aria-hidden> · </span>
          {t.stopsCount(d.segments.length - 1)}
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-sm">
        <Endpoint code={first.origin.iata} time={clockOf(first.departingAt)} align="start" />
        <Endpoint code={last.destination.iata} time={clockOf(last.arrivingAt)} align="end" />
      </div>

      <div className="relative mt-1.5 h-9" role="img" aria-label={d.segments.map((s) => `${s.flightNumber} ${durationOf(s.durationMinutes, locale)}`).join(', ')}>
        <span aria-hidden className="absolute inset-x-0 top-1/2 border-t border-dashed border-ink-muted" />
        {d.segments.map((s) => {
          const left = pct(Date.parse(`${s.departingAt}Z`), d);
          const width = (s.durationMinutes / directionMinutes(d)) * 100;
          return (
            <span
              key={s.id}
              aria-hidden
              style={{ insetInlineStart: `${left}%`, width: `${width}%` }}
              className="absolute inset-y-0 flex items-center justify-center overflow-hidden rounded-lg border border-brand-ink bg-brand-soft px-1 font-mono text-xs font-semibold text-brand-ink"
            >
              {s.marketing.iata}
            </span>
          );
        })}
      </div>

      <ul className="mt-3 flex flex-wrap gap-2">
        {d.segments.slice(0, -1).map((s, i) => {
          const next = d.segments[i + 1];
          const l = layoverBetween(s, next);
          const flags = [
            l.airportChange && { icon: TriangleAlert, text: t.layover.airportChange(s.destination.iata, next.origin.iata) },
            l.overnight && { icon: MoonStar, text: t.layover.overnight },
            l.tight && { icon: TriangleAlert, text: t.layover.tight },
          ].filter(Boolean) as { icon: typeof Clock; text: string }[];
          return (
            <li key={s.id} className="flex flex-wrap items-center gap-2">
              <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3 text-sm text-ink">
                <Clock className="size-4 text-ink-muted" aria-hidden />
                {t.layover.title(durationOf(l.minutes, locale), pick(s.destination.city, locale))}
              </span>
              {flags.map((f) => (
                <span key={f.text} className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-warning-soft px-3 text-sm font-semibold text-ink">
                  <f.icon className="size-4 text-warning-ink" aria-hidden />
                  {f.text}
                </span>
              ))}
            </li>
          );
        })}
        {d.segments.length === 1 && <li className="text-sm text-ink-muted">{t.stopsCount(0)}</li>}
      </ul>
    </div>
  );
}

function Endpoint({ code, time, align }: { code: string; time: string; align: 'start' | 'end' }) {
  return (
    <p className={cn('flex items-baseline gap-2', align === 'end' && 'text-end')}>
      <Ltr className="text-xl font-semibold text-brand-ink">{time}</Ltr>
      <Ltr className="font-mono text-sm font-medium text-ink-muted">{code}</Ltr>
    </p>
  );
}
