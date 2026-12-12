/** Sections of v2-city-guide. A section with no data returns null (the page simply has no hole). */
import { ArrowUpRight } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import { commonMessages } from '../../../seo-route-page/common/i18n';
import { fareState, fill } from '../../../seo-route-page/common/data';
import { duration } from '../../../seo-route-page/common/route';
import { PriceStamp, SectionHead } from '../../../seo-route-page/common/ui';
import { focusRing } from '../../../home/v3-departure-line/parts/field';
import type { CityData } from '../../common/city';
import type { Messages } from '../i18n';

export function Routes({ t, data }: { t: Messages; data: CityData }) {
  const locale = useLocale();
  if (!data.routes.length) return null;
  const r = t.routes;
  return (
    <section aria-labelledby="routes-title">
      <SectionHead id="routes-title" title={r.title} lead={r.lead} />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.routes.map((x) => {
          const a = x.airport[locale];
          const fresh = fareState(x.fare) === 'fresh';
          return (
            <li key={a.code}>
              <a
                href="#"
                aria-label={fill(r.open, { city: a.city })}
                className={cn('group flex h-full flex-col justify-between gap-5 rounded-2xl border border-(--line) bg-(--card) p-5 hover:bg-(--surface-2)', focusRing)}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate text-lg font-bold text-(--brand-ink)">{a.city}</span>
                    <span className="mt-0.5 block text-sm text-(--ink-muted)">
                      <span dir="ltr" translate="no" className="tnum font-semibold">{a.code}</span>
                      {' · '}
                      {fill(r.about, { d: duration(x.minutes, locale) })}
                    </span>
                  </span>
                  <ArrowUpRight className="size-5 shrink-0 text-(--ink-muted) group-hover:text-(--brand-ink) rtl:-scale-x-100" aria-hidden />
                </span>
                {fresh ? <PriceStamp fare={x.fare} compact /> : <span className="text-sm leading-relaxed text-(--ink-muted)">{r.seeFares}</span>}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Airports({ t }: { t: Messages }) {
  const a = t.airports;
  const items = [
    { code: 'IST', ...a.ist },
    { code: 'SAW', ...a.saw },
  ];
  return (
    <section aria-labelledby="airports-title">
      <SectionHead id="airports-title" title={a.title} lead={a.lead} />
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((x) => (
          <article key={x.code} className="rounded-2xl border border-(--line) bg-(--card) p-5">
            <div className="flex items-baseline gap-3">
              <span dir="ltr" translate="no" className="text-3xl font-bold text-(--brand-ink)">{x.code}</span>
              <h3 className="text-lg font-bold text-(--ink)">{x.name}</h3>
            </div>
            <p className="mt-2 text-sm font-semibold text-(--ink-muted)">
              {x.side} · {x.dist}
            </p>
            <p className="mt-3 text-base leading-relaxed text-(--ink)">{x.note}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function AirlineList({ t, data }: { t: Messages; data: CityData }) {
  const locale = useLocale();
  if (!data.airlines.length) return null;
  const a = t.airlines;
  return (
    <section aria-labelledby="airlines-title">
      <SectionHead id="airlines-title" title={a.title} lead={a.lead} />
      <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {data.airlines.map((x) => (
          <li key={x.code} className="flex items-center gap-3 border-b border-(--line) py-3">
            <span translate="no" className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-(--surface-3) text-sm font-bold text-(--brand-ink)">{x.code}</span>
            <span className="min-w-0">
              <span className="block text-base font-bold text-(--brand-ink)">{x.name[locale]}</span>
              <span className="block text-sm text-(--ink-muted)">
                {x.airport === 'both' ? a.both : `${a.at}: ${x.airport}`}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Tips({ t }: { t: Messages }) {
  return (
    <section aria-labelledby="tips-title">
      <SectionHead id="tips-title" title={t.tips.title} />
      <ol className="grid gap-x-10 gap-y-6 md:grid-cols-2">
        {t.tips.items.map((x, i) => (
          <li key={i} className="flex gap-4">
            <span className="tnum flex size-9 shrink-0 items-center justify-center rounded-full bg-(--surface-3) text-base font-bold text-(--brand-ink)">{i + 1}</span>
            <div>
              <h3 className="text-base font-bold text-(--brand-ink)">{x.t}</h3>
              <p className="mt-1 text-base leading-relaxed text-(--ink)">{x.d}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export { commonMessages };
