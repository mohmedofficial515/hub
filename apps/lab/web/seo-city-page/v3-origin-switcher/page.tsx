/**
 * v3-origin-switcher: the destination page led by one question, "where are you flying from?". A navy panel lists the
 * departure cities; choosing one redraws the gold arc, shows that route's dated fare, usual flight time and airlines,
 * and fills the From field of the search card under it (and the other way round: typing a city in the card moves the
 * panel). Below: an airport comparison table, airlines as links, demand strip, tips and FAQ side by side.
 * Scenarios: `?scenario=stale|nodata`.
 */
import '../../home/v3-departure-line/tokens.css';
import { useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages as homeMessages } from '../../home/v3-departure-line/i18n';
import { shortDate, type Criteria } from '../../home/v3-departure-line/parts/format';
import type { Airport } from '../../home/v3-departure-line/parts/mocks';
import { emptyCriteria, SEARCH_ID, SearchCard } from '../../home/v3-departure-line/parts/search-card';
import { SiteHeader } from '../../home/v3-departure-line/parts/site-header';
import { commonMessages } from '../../seo-route-page/common/i18n';
import { fill, scenarioFromHash } from '../../seo-route-page/common/data';
import { Breadcrumbs, Chips, container, Faq, MonthStrip, SectionHead } from '../../seo-route-page/common/ui';
import { cityAirport, cityData } from '../common/city';
import { messages } from './i18n';
import { OriginPanel } from './parts/panel';

export default function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <City scenario={scenarioFromHash()} />
    </MotionConfig>
  );
}

function City({ scenario }: { scenario: ReturnType<typeof scenarioFromHash> }) {
  const t = useT(messages);
  const home = useT(homeMessages);
  const locale = useLocale();
  const c = commonMessages[locale];
  const data = useMemo(() => cityData(scenario), [scenario]);
  const [criteria, setCriteria] = useState<Criteria>(() => {
    const e = emptyCriteria();
    const first = data.routes[0]?.airport[locale] ?? null;
    return { ...e, trip: 'oneWay', legs: [{ ...e.legs[0], from: first, to: cityAirport(locale) }] };
  });
  const selected = criteria.legs[0].from?.code ?? null;
  const pick = (a: Airport) => setCriteria((cr) => ({ ...cr, legs: [{ ...cr.legs[0], from: a }, ...cr.legs.slice(1)] }));
  const crumbs = [
    { label: t.breadcrumbs.home, href: '#' },
    { label: t.breadcrumbs.flights, href: '#' },
    { label: t.breadcrumbs.cities, href: '#' },
    { label: t.breadcrumbs.current },
  ];
  const a = t.airports;
  const compare: Array<[string, string, string]> = [
    [a.rowSide, a.ist.side, a.saw.side],
    [a.rowDist, a.ist.dist, a.saw.dist],
    [a.rowFor, a.ist.note, a.saw.note],
  ];

  return (
    <div className="gv-home min-h-dvh overflow-x-clip" id="top">
      <a href={`#${SEARCH_ID}`} className="sr-only z-50 rounded-md bg-(--card) px-4 py-2 font-semibold text-(--brand-ink) focus:not-sr-only focus:absolute focus:start-4 focus:top-4">
        {t.skip}
      </a>
      <div className="bg-(--surface-brand) text-(--on-brand)">
        <SiteHeader t={home.header} sandbox={null} />
      </div>
      <main>
        <section className={cn(container, 'pt-4 pb-8 lg:pt-8 lg:pb-10')}>
          <Breadcrumbs items={crumbs} label={t.nav} />
          <div className="mt-3 grid items-end gap-4 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-14">
            <h1 className={cn('text-[1.875rem] font-bold text-balance text-(--brand-ink) sm:text-4xl lg:text-5xl', locale === 'ar' ? 'leading-[1.3]' : 'leading-[1.12] tracking-[-0.01em]')}>{t.h1}</h1>
            <p className="max-w-2xl text-base leading-relaxed text-(--ink) sm:text-lg">{t.intro}</p>
          </div>
        </section>

        <div className={container}>
          <OriginPanel t={t} data={data} selected={selected} onSelect={pick} />
          <div className="mt-4">
            <SearchCard criteria={criteria} onChange={setCriteria} maintenance={false} t={home} />
          </div>
        </div>

        <div className={cn(container, 'flex flex-col gap-14 py-12 lg:gap-20 lg:py-16')}>
          <section aria-labelledby="airports-title">
            <SectionHead id="airports-title" title={a.title} lead={a.lead} />
            <div className="overflow-x-auto rounded-2xl border border-(--line) bg-(--card)">
              <table className="w-full border-collapse text-start">
                <caption className="sr-only">{t.compare.caption}</caption>
                <thead>
                  <tr className="bg-(--surface-2) text-start">
                    <td className="w-20 px-3 py-3 sm:w-28 sm:px-5" />
                    {[a.ist, a.saw].map((x, i) => (
                      <th key={i} scope="col" className="px-3 py-3 text-start sm:px-5">
                        <span dir="ltr" translate="no" className="me-2 block text-2xl font-bold text-(--brand-ink) sm:inline">{i ? 'SAW' : 'IST'}</span>
                        <span className="text-base font-bold text-(--ink)">{x.name}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--line)">
                  {compare.map(([k, x, y]) => (
                    <tr key={k} className="align-top">
                      <th scope="row" className="px-3 py-3 text-start text-sm font-semibold text-(--ink-muted) sm:px-5">{k}</th>
                      <td className="px-3 py-3 text-base leading-relaxed text-(--ink) sm:px-5">{x}</td>
                      <td className="px-3 py-3 text-base leading-relaxed text-(--ink) sm:px-5">{y}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {data.airlines.length > 0 && (
            <section aria-labelledby="airlines-title">
              <SectionHead id="airlines-title" title={t.airlines.title} lead={t.airlines.lead} />
              <Chips items={data.airlines.map((x) => ({ label: x.name[locale], meta: x.code }))} label={t.airlines.title} />
            </section>
          )}

          {data.months && (
            <section aria-labelledby="when-title">
              <SectionHead id="when-title" title={t.when.title} lead={t.when.lead} />
              <MonthStrip months={data.months.map((level) => ({ level, index: null }))} labels={c.monthsShort} levels={c.levels} legendTitle={t.when.legend} />
            </section>
          )}

          <div className="grid gap-12 lg:grid-cols-2 lg:gap-14">
            <section aria-labelledby="tips-title">
              <SectionHead id="tips-title" title={t.tipsTitle} />
              <ol className="flex flex-col gap-3">
                {t.tips.items.map((x, i) => (
                  <li key={i} className="rounded-2xl border border-(--line) bg-(--card) p-4">
                    <h3 className="text-base font-bold text-(--brand-ink)">
                      <span className="tnum me-2 text-(--ink-muted)">{i + 1}.</span>
                      {x.t}
                    </h3>
                    <p className="mt-1 text-base leading-relaxed text-(--ink)">{x.d}</p>
                  </li>
                ))}
              </ol>
            </section>
            <section aria-labelledby="faq-title">
              <SectionHead id="faq-title" title={c.faqTitle} />
              <Faq items={t.faq} idBase="origin-faq" />
            </section>
          </div>

          <section aria-labelledby="related-title" className="rounded-2xl bg-(--surface-2) p-5 sm:p-8">
            <h2 id="related-title" className="mb-4 text-xl font-bold text-(--brand-ink)">{t.relatedTitle}</h2>
            <Chips items={t.related} label={t.relatedTitle} />
          </section>
          <p className="text-sm text-(--ink-muted)">{fill(c.updated, { date: shortDate(t.reviewed, locale) })}</p>
        </div>
      </main>
    </div>
  );
}
