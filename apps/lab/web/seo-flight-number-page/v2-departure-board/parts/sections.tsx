/** Body sections of v2: details, operating days, upcoming dates, baggage, on-time (optional), similar flights, FAQ. */
import { ArrowUpRight } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { DATES_SEEN, fmtDate, money, type FlightData } from '../../_shared/data';
import { fill } from '../../_shared/strings';
import { DaysStrip, duration, Faq, faqItems, focusRing, Ltr, Monogram, operatingDaysText, SectionTitle } from '../../_shared/ui';
import { messages } from '../i18n';
import { searchHref } from './price-card';

const card = 'rounded-xl border border-(--line) bg-(--card) p-5';

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-11 items-baseline justify-between gap-4 border-b border-(--line) py-3 last:border-b-0 sm:block sm:border-b-0 sm:py-0">
      <dt className="text-sm text-(--ink-muted)">{label}</dt>
      <dd className="text-end font-semibold text-(--ink) sm:mt-1 sm:text-start">{children}</dd>
    </div>
  );
}

export function Details({ f }: { f: FlightData }) {
  const t = useT(messages);
  const l = useLocale();
  const none = <span className="font-normal text-(--ink-muted)">{t.notPublished}</span>;
  const term = (a: FlightData['origin']) =>
    a.terminal ? <>{a.city[l]}, {fill(t.terminalN, { n: a.terminal })}</> : <>{a.city[l]}: {none}</>;
  return (
    <section aria-labelledby="details" className="space-y-3">
      <SectionTitle id="details">{t.x.detailsTitle}</SectionTitle>
      <dl className={cn(card, 'grid gap-x-8 gap-y-5 sm:grid-cols-3')}>
        <Row label={t.aircraft}>{f.aircraft ? <Ltr>{f.aircraft[l]}</Ltr> : none}</Row>
        <Row label={t.distance}>{f.distanceKm ? fill(t.km, { n: f.distanceKm.toLocaleString('en-US') }) : none}</Row>
        <Row label={t.duration}>{duration(f.durationMin, t)}</Row>
        <Row label={t.x.stopsLabel}>{f.stops === 0 ? t.nonstop : fill(t.stops, { n: f.stops })}</Row>
        <Row label={t.terminal}>{term(f.origin)}</Row>
        <Row label={t.terminal}>{term(f.destination)}</Row>
      </dl>
    </section>
  );
}

export function Days({ f }: { f: FlightData }) {
  const t = useT(messages);
  const l = useLocale();
  return (
    <section aria-labelledby="days" className="space-y-3">
      <SectionTitle id="days" hint={<span className="text-sm text-(--ink-muted)">{t.daysNote}</span>}>{t.daysTitle}</SectionTitle>
      <div className={card}>
        <DaysStrip days={f.days} t={t} locale={l} />
        <p className="mt-3 text-sm text-(--ink-muted)">{operatingDaysText(f.days, l, t)}</p>
      </div>
    </section>
  );
}

export function Dates({ f }: { f: FlightData }) {
  const t = useT(messages);
  const l = useLocale();
  const rows = f.dates.filter((d) => d.operates);
  return (
    <section aria-labelledby="dates" className="space-y-3">
      <SectionTitle id="dates" hint={<span className="text-sm text-(--ink-muted)">{fill(t.datesNote, { date: fmtDate(DATES_SEEN, l, { day: 'numeric', month: 'short' }) })}</span>}>{t.datesTitle}</SectionTitle>
      {rows.length === 0 ? (
        <p className={cn(card, 'text-sm text-(--ink-muted)')}>{t.x.datesEmpty}</p>
      ) : (
        <ul className="divide-y divide-(--line) rounded-xl border border-(--line) bg-(--card)">
          {rows.map((d) => (
            <li key={d.iso} className="flex min-h-14 items-center gap-3 px-4 py-2">
              <p className="min-w-0 flex-1 font-semibold text-(--ink)">
                {fmtDate(d.iso, l, { weekday: 'short', day: 'numeric', month: 'short' })}
              </p>
              <p className="text-end">
                {d.price != null ? (
                  <>
                    <span className="font-bold text-(--brand-ink)">{money(d.price, 'SAR', l)}</span>
                    <span className="block text-xs text-(--ink-muted)">{t.x.indicative}</span>
                  </>
                ) : (
                  <span className="text-sm text-(--ink-muted)">{t.noFare}</span>
                )}
              </p>
              <a
                href={searchHref(f, d.iso)}
                aria-label={fill(t.ctaDate, { date: fmtDate(d.iso, l, { day: 'numeric', month: 'short' }) })}
                className={cn('inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md border border-(--border-strong) px-3 text-sm font-bold text-(--brand-ink) hover:bg-(--surface-2)', focusRing)}
              >
                <span className="hidden sm:inline">{t.cta.split(' ')[0]}</span>
                <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function Baggage({ f }: { f: FlightData }) {
  const t = useT(messages);
  const l = useLocale();
  if (!f.baggage) return null;
  return (
    <section aria-labelledby="bag" className="space-y-3">
      <SectionTitle id="bag">{t.baggageTitle}</SectionTitle>
      <div className={card}>
        <dl className="grid gap-4 sm:grid-cols-2">
          <Row label={t.baggageCabin}>{f.baggage.cabin[l]}</Row>
          <Row label={t.baggageChecked}>{f.baggage.checked[l]}</Row>
        </dl>
        <p className="mt-4 text-sm text-(--ink-muted)">{t.baggageNote}</p>
      </div>
    </section>
  );
}

export function OnTime({ f }: { f: FlightData }) {
  const t = useT(messages);
  if (!f.onTime) return null;
  const o = f.onTime;
  return (
    <section aria-labelledby="ontime" className="space-y-3">
      <SectionTitle id="ontime" hint={<span className="rounded-full border border-(--border-strong) px-2.5 py-0.5 text-xs font-semibold text-(--ink-muted)">{t.ontimeOptional}</span>}>
        {t.ontimeTitle}
      </SectionTitle>
      <div className={card}>
        <p className="font-semibold text-(--ink)">{fill(t.ontimeLead, { p: o.percent })}</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-(--surface-3)" role="img" aria-label={`${o.percent}%`}>
          <div className="h-full rounded-full bg-(--brand)" style={{ width: `${o.percent}%` }} />
        </div>
        <p className="mt-3 text-sm text-(--ink-muted)">{fill(t.ontimeBasis, { d: o.days, n: o.flights, m: o.avgDelay })}</p>
        <p className="text-sm text-(--ink-muted)">{t.ontimeCaveat}</p>
      </div>
    </section>
  );
}

export function SimilarFlights({ f }: { f: FlightData }) {
  const t = useT(messages);
  const l = useLocale();
  if (f.similar.length === 0) return null;
  return (
    <section aria-labelledby="similar" className="space-y-3">
      <SectionTitle id="similar">{t.similarTitle}</SectionTitle>
      <ul className="grid gap-3 sm:grid-cols-3">
        {f.similar.map((s) => (
          <li key={s.number}>
            <a href={`#flight/${s.number.replace(' ', '-')}`} className={cn(card, 'flex min-h-11 flex-col gap-3 hover:bg-(--surface-2)', focusRing)}>
              <span className="flex items-center gap-3">
                <Monogram code={s.code} size="sm" />
                <span className="min-w-0">
                  <Ltr className="block font-bold text-(--brand-ink)">{s.number}</Ltr>
                  <span className="block truncate text-xs text-(--ink-muted)">{s.airline[l]}</span>
                </span>
              </span>
              <span className="font-semibold text-(--ink)">
                <Ltr>{s.dep} – {s.arr}</Ltr>
              </span>
              <span className="text-xs text-(--ink-muted)">
                {duration(s.durationMin, t)} · {operatingDaysText(s.days, l, t)}
              </span>
              <span className="text-sm font-semibold text-(--ink)">
                {s.from
                  ? fill(t.x.similarSeen, { price: money(s.from.amount, s.from.currency, l), date: fmtDate(s.from.seen, l, { day: 'numeric', month: 'short' }) })
                  : <span className="font-normal text-(--ink-muted)">{t.x.similarNoPrice}</span>}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <a href="#route" className={cn('inline-flex min-h-11 items-center text-sm font-bold text-(--action-text) underline underline-offset-4', focusRing)}>
        {fill(t.similarAll, { from: f.origin.city[l], to: f.destination.city[l] })}
      </a>
    </section>
  );
}

export function FaqSection({ f }: { f: FlightData }) {
  const t = useT(messages);
  const l = useLocale();
  const seen = f.from ? fmtDate(f.from.seen, l, { day: 'numeric', month: 'long' }) : null;
  return (
    <section aria-labelledby="faq" className="space-y-3">
      <SectionTitle id="faq">{t.faqTitle}</SectionTitle>
      <Faq items={faqItems(f, t, l, seen)} />
    </section>
  );
}
