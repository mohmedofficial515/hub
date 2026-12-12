import { ArrowLeftRight, CircleCheck, CircleHelp, CircleX, Clock, TriangleAlert, MoonStar } from 'lucide-react';
import { Fragment } from 'react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { DIRECTIONS, type Fare, type Segment } from '../../_shared/mock';
import { checkedOnSegment, factRows, toneClass } from '../../_shared/facts';
import { Amount, formatMoney } from '../../_shared/money';
import { addDecimal, clockOf, dayMonthOf, dayOffsetOf, directionMinutes, durationOf, layoverBetween, mulDecimal, pick, travellerCount } from '../../_shared/model';
import { Ltr, Monogram } from '../../_shared/ui';

/** Flights tab: one row per flight, grouped by direction; a wait row between flights with its warnings. */
export function FlightsTab() {
  const t = useT(messages);
  const locale = useLocale();
  return (
    <div className="space-y-6">
      {DIRECTIONS.map((d) => (
        <section key={d.id} aria-labelledby={`ft-${d.id}`}>
          <h3 id={`ft-${d.id}`} className="mb-2 text-base font-semibold text-brand-ink">
            {d.id === 'outbound' ? t.outbound : t.inbound}
            <span className="ms-2 text-sm font-medium text-ink-muted">
              {durationOf(directionMinutes(d), locale)} · {t.stopsCount(d.segments.length - 1)}
            </span>
          </h3>
          <ol className="divide-y divide-border overflow-hidden rounded-xl border border-border">
            {d.segments.map((s, i) => {
              const next = d.segments[i + 1];
              return (
                <Fragment key={s.id}>
                  <li>
                    <Row seg={s} />
                  </li>
                  {next && (
                    <li>
                      <Wait seg={s} next={next} />
                    </li>
                  )}
                </Fragment>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}

function Row({ seg }: { seg: Segment }) {
  const t = useT(messages);
  const locale = useLocale();
  const off = dayOffsetOf(seg.departingAt, seg.arrivingAt);
  const term = (v: string | null) => (v ? ` · ${t.seg.terminal(v)}` : '');
  return (
    <div className="grid gap-x-4 gap-y-3 bg-card p-4 md:grid-cols-[11rem_minmax(0,1fr)_14rem] md:items-center">
      <div>
        <p className="text-lg font-semibold text-brand-ink" dir="ltr">
          <span className="tnum">{clockOf(seg.departingAt)}</span>
          <span aria-hidden className="mx-1.5 text-ink-muted">–</span>
          <span className="tnum">{clockOf(seg.arrivingAt)}</span>
          {off > 0 && <sup className="ms-0.5 text-xs font-semibold text-warning-ink">{t.nextDay(off)}<span className="sr-only"> {t.nextDayLong(off)}</span></sup>}
        </p>
        <p className="text-sm text-ink-muted">{dayMonthOf(seg.departingAt, locale)} · {durationOf(seg.durationMinutes, locale)}</p>
      </div>
      <div className="min-w-0 text-sm">
        <p className="font-semibold text-ink">
          {pick(seg.origin.city, locale)} <Ltr className="font-mono text-ink-muted">{seg.origin.iata}</Ltr>
          <span aria-hidden className="mx-1.5 text-ink-muted">{locale === 'ar' ? '←' : '→'}</span>
          {pick(seg.destination.city, locale)} <Ltr className="font-mono text-ink-muted">{seg.destination.iata}</Ltr>
        </p>
        <p className="text-ink-muted">
          {pick(seg.origin.airport, locale)}{term(seg.originTerminal)}
        </p>
        <p className="text-ink-muted">
          {pick(seg.destination.airport, locale)}{term(seg.destinationTerminal)}
        </p>
      </div>
      <div className="flex items-start gap-3 text-sm">
        <Monogram code={seg.marketing.iata} className="size-9 text-xs" />
        <div className="min-w-0">
          <p className="font-semibold text-ink">{pick(seg.marketing.name, locale)}</p>
          <p className="text-ink-muted"><Ltr>{seg.flightNumber}</Ltr> · {seg.aircraft}</p>
        </div>
      </div>
    </div>
  );
}

function Wait({ seg, next }: { seg: Segment; next: Segment }) {
  const t = useT(messages);
  const locale = useLocale();
  const l = layoverBetween(seg, next);
  const flags = [
    l.airportChange && { icon: TriangleAlert, title: t.layover.airportChange(seg.destination.iata, next.origin.iata), hint: t.layover.airportChangeHint },
    l.overnight && { icon: MoonStar, title: t.layover.overnight, hint: t.layover.overnightHint },
    l.tight && { icon: TriangleAlert, title: t.layover.tight, hint: t.layover.tightHint },
  ].filter(Boolean) as { icon: typeof Clock; title: string; hint: string }[];
  return (
    <div className="bg-surface-2 px-4 py-3">
      <p className="flex items-center gap-2 text-sm font-semibold text-ink">
        <Clock className="size-4 text-ink-muted" aria-hidden />
        {t.layover.title(durationOf(l.minutes, locale), pick(seg.destination.city, locale))}
      </p>
      {flags.map((f) => (
        <p key={f.title} className="mt-2 flex items-start gap-2 rounded-lg border border-border bg-warning-soft p-2.5 text-sm">
          <f.icon className="mt-0.5 size-4 shrink-0 text-warning-ink" aria-hidden />
          <span>
            <span className="font-semibold text-ink">{f.title}</span>
            <span className="block text-ink-muted">{f.hint}</span>
          </span>
        </p>
      ))}
    </div>
  );
}

/** Bags and rules tab: all six questions for the selected fare, the checked bag per flight, then the rule sentences. */
export function RulesTab({ fare }: { fare: Fare }) {
  const t = useT(messages);
  const locale = useLocale();
  const money = (v: string) => formatMoney(v, fare.price.currency, locale);
  const rows = factRows(fare, t, locale);
  const segments = DIRECTIONS.flatMap((d) => d.segments);
  const change =
    fare.change.allowed === null ? t.rulesTab.unknown : fare.change.allowed === false ? t.rulesTab.changeNo : fare.change.fee && fare.change.fee !== '0.00' ? t.rulesTab.change(money(fare.change.fee)) : t.rulesTab.changeFree;
  const refund =
    fare.refund.allowed === null ? t.rulesTab.unknown : fare.refund.allowed === false ? t.rulesTab.refundNo : fare.refund.fee && fare.refund.fee !== '0.00' ? t.rulesTab.refund(money(fare.refund.fee)) : t.rulesTab.refundFree;
  const RefundIcon = fare.refund.allowed === null ? CircleHelp : fare.refund.allowed ? CircleCheck : CircleX;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold text-brand-ink">{t.rulesTab.title(fare.name)}</h3>
        <dl className="mt-3 grid gap-x-8 sm:grid-cols-2">
          {rows.map((r) => (
            <div key={r.key} className="flex items-start gap-3 border-t border-border py-3">
              <r.icon className={cn('mt-0.5 size-5 shrink-0', toneClass[r.tone])} aria-hidden />
              <div className="min-w-0 text-sm">
                <dt className="text-ink-muted">{r.label}</dt>
                <dd className="font-semibold text-ink">{r.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>

      <div>
        <h3 className="text-base font-semibold text-brand-ink">{t.rulesTab.perFlight}</h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {segments.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-3 py-2.5 text-sm">
              <span className="text-ink">
                <Ltr className="font-semibold">{s.flightNumber}</Ltr>
                <span className="ms-2 text-ink-muted"><Ltr>{s.origin.iata}</Ltr> {locale === 'ar' ? '←' : '→'} <Ltr>{s.destination.iata}</Ltr></span>
              </span>
              <span className={cn('font-semibold', fare.checked[s.id] ? 'text-ink' : 'text-danger-ink')}>{checkedOnSegment(fare, s, t)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-3 rounded-xl bg-surface-2 p-4 text-sm leading-6 text-ink">
        <p className="flex items-start gap-2"><ArrowLeftRight className="mt-1 size-4 shrink-0 text-ink-muted" aria-hidden />{change}</p>
        <p className="flex items-start gap-2"><RefundIcon className="mt-1 size-4 shrink-0 text-ink-muted" aria-hidden />{refund}</p>
        <p className="text-xs text-ink-muted">{t.rulesTab.note}</p>
      </div>
    </div>
  );
}

/** Price tab: a receipt, one line per traveller type then the fee and the total. */
export function PriceTab({ fare }: { fare: Fare }) {
  const t = useT(messages);
  const locale = useLocale();
  const money = (v: string) => formatMoney(v, fare.price.currency, locale);
  const n = travellerCount(fare);
  return (
    <div className="mx-auto max-w-xl">
      <h3 className="text-base font-semibold text-brand-ink">{t.priceTab.title} · {fare.name}</h3>
      <dl className="mt-3 text-sm">
        {fare.price.lines.map((l) => {
          const unit = addDecimal(l.base, l.taxes);
          return (
            <div key={l.type} className="flex items-start justify-between gap-4 border-t border-border py-3">
              <dt className="text-ink">
                {t.price.traveller(l.type, l.count)}
                <span className="block text-xs text-ink-muted">{t.price.base} <Ltr>{money(l.base)}</Ltr> · {t.price.taxes} <Ltr>{money(l.taxes)}</Ltr></span>
                {l.count > 1 && <span className="block text-xs text-ink-muted"><Ltr>{money(unit)}</Ltr> {t.priceTab.unit}</span>}
              </dt>
              <dd className="font-semibold text-ink"><Ltr>{money(mulDecimal(unit, l.count))}</Ltr></dd>
            </div>
          );
        })}
        <div className="flex items-start justify-between gap-4 border-t border-border py-3">
          <dt className="text-ink">
            {t.price.fee}
            <span className="block text-xs text-ink-muted">{t.price.feeHint}</span>
          </dt>
          <dd className="font-semibold text-ink"><Ltr>{money(fare.price.serviceFee)}</Ltr></dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-border-strong pt-4">
          <dt className="text-base font-semibold text-ink">
            {t.price.totalFor(n)}
            <span className="block text-xs font-normal text-ink-muted">{t.price.includes}</span>
          </dt>
          <dd className="text-2xl font-semibold text-brand-ink"><Amount amount={fare.price.total} currency={fare.price.currency} locale={locale} /></dd>
        </div>
      </dl>
      <p className="mt-4 text-xs leading-5 text-ink-muted">{t.priceTab.note} {t.price.charged(fare.price.currency)}</p>
    </div>
  );
}
