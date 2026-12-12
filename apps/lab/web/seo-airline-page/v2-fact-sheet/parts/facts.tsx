import { Fragment } from 'react';
import { useLocale } from '@lab/i18n';
import { AIRPORTS, type Airline } from '@lab/mocks/seo';
import type { Messages } from '../i18n';

/** The facts panel: a definition list, rows with no data are left out (never "N/A"). */
export function Facts({ airline, t }: { airline: Airline; t: Messages['facts'] }) {
  const locale = useLocale();
  const rows: { k: string; v: React.ReactNode }[] = [
    { k: t.iata, v: <span translate="no" className="tabular-nums">{airline.iata}</span> },
    airline.hubs.length ? { k: t.hubs, v: airline.hubs.map((h) => `${AIRPORTS[h].city[locale]} (${h})`).join(locale === 'ar' ? '، ' : ', ') } : null,
    airline.alliance ? { k: t.alliance, v: airline.alliance[locale] } : null,
    airline.fleet.length ? { k: t.fleet, v: <span translate="no">{airline.fleet.join(' · ')}</span> } : null,
    airline.baggage ? { k: t.baggage, v: airline.baggage.carryOn[locale] } : null,
  ].filter(Boolean) as { k: string; v: React.ReactNode }[];
  return (
    <section aria-labelledby="facts-title" className="rounded-[18px] border border-(--line) bg-(--surface-2) p-4 sm:p-5">
      <h2 id="facts-title" className="mb-3 text-lg font-bold text-(--brand-ink)">{t.title}</h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 text-sm">
        {rows.map((r, i) => (
          <Fragment key={r.k}>
            <dt className={`py-2.5 font-semibold text-(--ink-muted) ${i ? 'border-t border-(--line)' : ''}`}>{r.k}</dt>
            <dd className={`py-2.5 text-base font-semibold text-(--ink) ${i ? 'border-t border-(--line)' : ''}`}>{r.v}</dd>
          </Fragment>
        ))}
      </dl>
    </section>
  );
}
