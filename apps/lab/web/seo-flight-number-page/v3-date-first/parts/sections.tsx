/** v3 sections: schedule timeline, aircraft and baggage, on-time (optional), similar chips, FAQ. */
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { fmtDate, money, type FlightData } from '../../_shared/data';
import { fill } from '../../_shared/strings';
import { DaysStrip, duration, Faq, faqItems, focusRing, Ltr, Monogram, operatingDaysText, SectionTitle } from '../../_shared/ui';
import { messages } from '../i18n';

const card = 'rounded-xl border border-(--line) bg-(--card) p-5';

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-(--line) py-3 last:border-b-0">
      <dt className="text-sm text-(--ink-muted)">{label}</dt>
      <dd className="text-end font-semibold text-(--ink)">{children}</dd>
    </div>
  );
}

export function Schedule({ f }: { f: FlightData }) {
  const t = useT(messages);
  const l = useLocale();
  const term = (a: FlightData['origin']) => (a.terminal ? fill(t.terminalN, { n: a.terminal }) : `${t.terminal}: ${t.notPublished}`);
  const Step = ({ time, title, sub }: { time: string; title: string; sub: string }) => (
    <li className="relative ps-8">
      <span aria-hidden className="absolute start-0 top-1.5 size-3 rounded-full border-2 border-(--brand-ink) bg-(--card)" />
      <p className="font-bold text-(--ink)"><Ltr>{time}</Ltr> <span className="font-semibold">{title}</span></p>
      <p className="text-sm text-(--ink-muted)">{sub}</p>
    </li>
  );
  return (
    <section aria-labelledby="schedule" className="space-y-3">
      <SectionTitle id="schedule" hint={<span className="text-sm text-(--ink-muted)">{t.local}</span>}>{t.x.scheduleTitle}</SectionTitle>
      <div className={cn(card, 'grid gap-6 md:grid-cols-2')}>
        <ol className="relative space-y-6">
          <span aria-hidden className="absolute start-[5px] top-4 bottom-8 w-px bg-(--border-strong)" />
          <Step time={f.dep} title={fill(t.x.stepDepart, { city: f.origin.city[l] })} sub={`${f.origin.name[l]} · ${term(f.origin)}`} />
          <li className="ps-8 text-sm font-semibold text-(--ink-muted)">{fill(t.x.stepFlight, { d: duration(f.durationMin, t) })} · {f.stops === 0 ? t.nonstop : fill(t.stops, { n: f.stops })}{f.distanceKm ? ` · ${fill(t.km, { n: f.distanceKm.toLocaleString('en-US') })}` : ''}</li>
          <Step time={f.arr} title={fill(t.x.stepArrive, { city: f.destination.city[l] })} sub={`${f.destination.name[l]} · ${term(f.destination)}`} />
        </ol>
        <div>
          <h3 className="mb-2 font-bold text-(--brand-ink)">{t.daysTitle}</h3>
          <DaysStrip days={f.days} t={t} locale={l} />
          <p className="mt-3 text-sm text-(--ink-muted)">{operatingDaysText(f.days, l, t)}. {t.daysNote}</p>
        </div>
      </div>
    </section>
  );
}

export function Details({ f }: { f: FlightData }) {
  const t = useT(messages);
  const l = useLocale();
  const none = <span className="font-normal text-(--ink-muted)">{t.notPublished}</span>;
  return (
    <section aria-labelledby="details" className="space-y-3">
      <SectionTitle id="details">{t.x.detailsTitle}</SectionTitle>
      <div className={cn('grid gap-6', f.onTime && 'md:grid-cols-2')}>
        <dl className={card}>
          <Fact label={t.aircraft}>{f.aircraft ? <Ltr>{f.aircraft[l]}</Ltr> : none}</Fact>
          <Fact label={t.baggageCabin}>{f.baggage ? f.baggage.cabin[l] : none}</Fact>
          <Fact label={t.baggageChecked}>{f.baggage ? f.baggage.checked[l] : none}</Fact>
          <p className="pt-3 text-sm text-(--ink-muted)">{t.baggageNote}</p>
        </dl>
        {f.onTime && (
          <div className={card}>
            <p className="mb-2 flex items-center gap-2 font-bold text-(--brand-ink)">
              {t.ontimeTitle}
              <span className="rounded-full border border-(--border-strong) px-2.5 py-0.5 text-xs font-semibold text-(--ink-muted)">{t.ontimeOptional}</span>
            </p>
            <p className="text-5xl leading-none font-bold text-(--brand-ink)"><Ltr>{f.onTime.percent}%</Ltr></p>
            <p className="mt-2 font-semibold text-(--ink)">{fill(t.ontimeLead, { p: f.onTime.percent })}</p>
            <p className="mt-2 text-sm text-(--ink-muted)">{fill(t.ontimeBasis, { d: f.onTime.days, n: f.onTime.flights, m: f.onTime.avgDelay })} {t.ontimeCaveat}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export function Similar({ f }: { f: FlightData }) {
  const t = useT(messages);
  const l = useLocale();
  if (!f.similar.length) return null;
  return (
    <section aria-labelledby="similar" className="space-y-3">
      <SectionTitle id="similar">{t.similarTitle}</SectionTitle>
      <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {f.similar.map((s) => (
          <li key={s.number} className="shrink-0">
            <a href={`#flight/${s.number.replace(' ', '-')}`} className={cn('flex min-h-14 items-center gap-3 rounded-full border border-(--border-strong) bg-(--card) py-2 ps-2 pe-5 hover:bg-(--surface-2)', focusRing)}>
              <Monogram code={s.code} size="sm" />
              <span>
                <span className="block font-bold text-(--brand-ink)"><Ltr>{s.number}</Ltr> <span className="font-semibold text-(--ink)"><Ltr>{s.dep}</Ltr></span></span>
                <span className="block text-xs text-(--ink-muted)">{s.from ? `${fill(t.x.similarSeen, { price: money(s.from.amount, s.from.currency, l) })} · ${fmtDate(s.from.seen, l, { day: 'numeric', month: 'short' })}` : t.x.similarNoPrice}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <a href="#route" className={cn('inline-flex min-h-11 items-center text-sm font-bold text-(--action-text) underline underline-offset-4', focusRing)}>{fill(t.similarAll, { from: f.origin.city[l], to: f.destination.city[l] })}</a>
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
