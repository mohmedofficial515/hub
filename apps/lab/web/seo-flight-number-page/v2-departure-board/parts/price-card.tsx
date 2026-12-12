/**
 * The booking card: "from" price with the date it was seen (a price never appears without its date), the honest
 * note, and the pre-filled search CTA. Sticks under the header on desktop; on phones it sits right under the hero.
 * No price: the card says so and still offers the search.
 */
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { fmtDate, money, type FlightData } from '../../_shared/data';
import { fill } from '../../_shared/strings';
import { focusRing } from '../../_shared/ui';
import { messages } from '../i18n';

/** The real page links to the results with the search in the URL; the lab keeps it as a hash. */
export function searchHref(f: FlightData, date: string): string {
  return `#search?from=${f.origin.code}&to=${f.destination.code}&date=${date}&flight=${f.number.replace(' ', '')}&adults=1`;
}

export function PriceCard({ f }: { f: FlightData }) {
  const t = useT(messages);
  const l = useLocale();
  const next = f.dates.find((d) => d.operates) ?? null;
  const date = next ? fmtDate(next.iso, l, { weekday: 'short', day: 'numeric', month: 'short' }) : null;
  return (
    <aside aria-label={t.cta} className="rounded-xl border border-(--line) bg-(--card) p-5 lg:sticky lg:top-4">
      {f.from ? (
        <>
          <p className="text-sm font-semibold text-(--ink-muted)">{t.priceFrom}</p>
          <p className="mt-1 text-4xl leading-none font-bold text-(--brand-ink)">{money(f.from.amount, f.from.currency, l)}</p>
          <p className="mt-2 text-sm font-semibold text-(--ink)">{fill(t.priceSeen, { date: fmtDate(f.from.seen, l, { day: 'numeric', month: 'short', year: 'numeric' }) })}</p>
          <p className="mt-1 text-sm text-(--ink-muted)">{t.priceNote}</p>
        </>
      ) : (
        <>
          <p className="text-lg font-bold text-(--brand-ink)">{t.priceNone}</p>
          <p className="mt-1 text-sm text-(--ink-muted)">{t.priceNoneNote}</p>
        </>
      )}
      <a
        href={searchHref(f, next?.iso ?? '')}
        className={cn('mt-5 flex min-h-12 w-full items-center justify-center rounded-md bg-(--action) px-6 font-bold text-(--action-foreground) hover:bg-(--action-hover)', focusRing)}
      >
        {t.cta}
      </a>
      {date && (
        <p className="mt-3 text-xs text-(--ink-muted)">
          {fill(t.prefilled, { from: f.origin.code, to: f.destination.code, date })}
        </p>
      )}
    </aside>
  );
}
