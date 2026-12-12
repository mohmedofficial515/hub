import { useLocale } from '@lab/i18n';
import { AIRPORTS, type Airline } from '@lab/mocks/seo';
import type { Messages } from '../i18n';

/** The facts as one ruled line of cells; a fact with no data is dropped and the line closes up. */
export function Ledger({ airline, t }: { airline: Airline; t: Messages['facts'] }) {
  const locale = useLocale();
  const cells = [
    { k: t.iata, v: <span translate="no" className="tabular-nums">{airline.iata}</span> },
    airline.hubs.length ? { k: t.hubs, v: airline.hubs.map((h) => AIRPORTS[h].city[locale]).join(locale === 'ar' ? '، ' : ', ') } : null,
    airline.alliance ? { k: t.alliance, v: airline.alliance[locale] } : null,
    airline.fleet.length ? { k: t.fleet, v: <span translate="no">{airline.fleet.join(' · ')}</span> } : null,
    airline.baggage ? { k: t.baggage, v: airline.baggage.carryOn[locale] } : null,
  ].filter(Boolean) as { k: string; v: React.ReactNode }[];
  return (
    <dl aria-label={t.title} className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-(--line) bg-(--line) lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
      {cells.map((c) => (
        <div key={c.k} className="bg-(--surface-2) p-3.5 odd:last:col-span-2 lg:odd:last:col-span-1">
          <dt className="text-xs font-semibold text-(--ink-muted)">{c.k}</dt>
          <dd className="mt-1 text-base leading-snug font-bold text-(--brand-ink)">{c.v}</dd>
        </div>
      ))}
    </dl>
  );
}
