/** The origin switcher: a navy panel where the departure city drives the arc, the dated fare and the airlines. */
import { Plane } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import { fareState, fill } from '../../../seo-route-page/common/data';
import { duration } from '../../../seo-route-page/common/route';
import { PriceStamp } from '../../../seo-route-page/common/ui';
import { focusRing } from '../../../home/v3-departure-line/parts/field';
import type { Airport } from '../../../home/v3-departure-line/parts/mocks';
import { RouteArc, RouteLine } from '../../../home/v3-departure-line/parts/route-arc';
import { cityAirport, type CityData } from '../../common/city';
import type { Messages } from '../i18n';

export const PANEL_ID = 'origin-panel';

export function OriginPanel({ t, data, selected, onSelect }: { t: Messages; data: CityData; selected: string | null; onSelect: (a: Airport) => void }) {
  const locale = useLocale();
  const p = t.panel;
  const sel = data.routes.find((r) => r.airport[locale].code === selected) ?? null;
  const dest = cityAirport(locale);
  const stops = [{ airport: sel?.airport[locale] ?? null }, { airport: dest }];
  const names = new Map(data.airlines.map((a) => [a.code, a.name[locale]]));

  return (
    <section aria-labelledby="panel-title" id={PANEL_ID} className="overflow-hidden rounded-3xl bg-(--surface-brand) text-(--on-brand)">
      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="border-b border-(--line-on-brand) p-5 sm:p-8 lg:border-e lg:border-b-0">
          <h2 id="panel-title" className="text-2xl font-bold">{p.title}</h2>
          {data.routes.length === 0 ? (
            <p className="mt-3 text-base leading-relaxed text-(--on-brand-muted)">{p.none}</p>
          ) : (
            <fieldset className="mt-4">
              <legend className="sr-only">{p.group}</legend>
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                {data.routes.map((r) => {
                  const a = r.airport[locale];
                  return (
                    <label
                      key={a.code}
                      className={cn(
                        'relative flex min-h-14 cursor-pointer items-center justify-between gap-2 rounded-xl border border-(--line-on-brand) px-4 py-2 hover:bg-(--line-on-brand)',
                        'has-checked:border-(--on-brand) has-checked:bg-(--line-on-brand)',
                        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-solid has-focus-visible:outline-(--on-brand)',
                      )}
                    >
                      <input type="radio" name="origin" value={a.code} checked={selected === a.code} onChange={() => onSelect(a)} className="sr-only" />
                      <span className="min-w-0 truncate text-base font-bold">{a.city}</span>
                      <span className="tnum shrink-0 text-sm text-(--on-brand-muted)">
                        <span dir="ltr" translate="no" className="font-semibold">{a.code}</span>
                        <span className="hidden sm:inline"> · {duration(r.minutes, locale)}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}
        </div>

        <div className="flex flex-col gap-6 p-5 sm:p-8" aria-live="polite">
          <div className="hidden sm:block">
            <RouteArc stops={stops} summary={sel ? `${fill(t.routes.about, { d: duration(sel.minutes, locale) })}` : null} emptyHint={p.pick} ariaLabel={p.arcAria} routeText={sel ? fill(t.routes.open, { city: sel.airport[locale].city }) : null} ends={{ from: p.from, to: p.to }} compact />
          </div>
          <div className="sm:hidden">
            <RouteLine stops={stops} summary={sel ? fill(t.routes.about, { d: duration(sel.minutes, locale) }) : null} emptyHint={p.pickShort} ariaLabel={p.arcAria} routeText={sel ? fill(t.routes.open, { city: sel.airport[locale].city }) : null} ends={{ from: p.from, to: p.to }} />
          </div>
          {sel ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2">
                {fareState(sel.fare) === 'fresh' ? (
                  <PriceStamp fare={sel.fare} tone="brand" compact />
                ) : (
                  <PriceStamp fare={sel.fare} tone="brand" />
                )}
                <div>
                  <p className="text-sm font-semibold text-(--on-brand-muted)">{p.airlines}</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {sel.airlines.map((c) => (
                      <li key={c} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-(--line-on-brand) px-3 text-sm">
                        <Plane className="size-3.5 text-(--highlight) rtl:-scale-x-100" aria-hidden />
                        <span>{names.get(c) ?? c}</span>
                        <span dir="ltr" translate="no" className="tnum text-xs text-(--on-brand-muted)">{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <a
                href="#flight-search"
                className={cn('inline-flex min-h-11 w-fit items-center rounded-md bg-(--action) px-5 text-sm font-bold text-(--action-foreground) hover:bg-(--action-hover)', focusRing, 'focus-visible:outline-(--on-brand)')}
              >
                {fill(p.cta, { city: sel.airport[locale].city })}
              </a>
            </>
          ) : (
            <p className="text-base leading-relaxed text-(--on-brand-muted)">{p.pick}</p>
          )}
        </div>
      </div>
    </section>
  );
}
