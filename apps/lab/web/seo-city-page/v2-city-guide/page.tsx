/**
 * v2-city-guide: the destination page as a city guide. A navy block carries breadcrumbs, H1 and a four-fact card about
 * the city; the search card (To = Istanbul, From empty) overlaps it; then the routes into the city as link cards with
 * a dated fare, the two airports, airlines, a demand strip, numbered tips, FAQ and other destinations.
 * Scenarios: `?scenario=stale|nodata`.
 */
import '../../home/v3-departure-line/tokens.css';
import { useMemo, useState } from 'react';
import { motion, MotionConfig, useReducedMotion } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages as homeMessages } from '../../home/v3-departure-line/i18n';
import { shortDate, type Criteria } from '../../home/v3-departure-line/parts/format';
import { emptyCriteria, SEARCH_ID, SearchCard } from '../../home/v3-departure-line/parts/search-card';
import { SiteHeader } from '../../home/v3-departure-line/parts/site-header';
import { commonMessages } from '../../seo-route-page/common/i18n';
import { scenarioFromHash, fill } from '../../seo-route-page/common/data';
import { Breadcrumbs, Chips, container, Faq, MonthStrip, SectionHead } from '../../seo-route-page/common/ui';
import { cityAirport, cityData } from '../common/city';
import { messages } from './i18n';
import { AirlineList, Airports, Routes, Tips } from './parts/sections';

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
  const reduce = useReducedMotion();
  const data = useMemo(() => cityData(scenario), [scenario]);
  const [criteria, setCriteria] = useState<Criteria>(() => {
    const e = emptyCriteria();
    return { ...e, legs: [{ ...e.legs[0], to: cityAirport(locale) }] };
  });
  const enter = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.32, delay, ease: [0.2, 0.8, 0.2, 1] as const } };
  const crumbs = [
    { label: t.breadcrumbs.home, href: '#' },
    { label: t.breadcrumbs.flights, href: '#' },
    { label: t.breadcrumbs.cities, href: '#' },
    { label: t.breadcrumbs.current },
  ];
  const facts = (['airports', 'zone', 'currency', 'language'] as const).map((k) => [t.facts[k], t.factValues[k]] as const);

  return (
    <div className="gv-home min-h-dvh overflow-x-clip" id="top">
      <a href={`#${SEARCH_ID}`} className="sr-only z-50 rounded-md bg-(--card) px-4 py-2 font-semibold text-(--brand-ink) focus:not-sr-only focus:absolute focus:start-4 focus:top-4">
        {t.skip}
      </a>
      <div className="bg-(--surface-brand) text-(--on-brand)">
        <SiteHeader t={home.header} sandbox={null} />
        <div className="mx-auto grid w-full max-w-[80rem] items-end gap-8 px-4 pt-2 pb-16 sm:px-6 sm:pb-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14 lg:px-8 lg:pb-36">
          <motion.div {...enter(0)}>
            <Breadcrumbs items={crumbs} label={t.nav} onBrand />
            <h1 className={cn('mt-3 max-w-2xl text-[1.875rem] font-bold text-balance sm:text-4xl lg:text-5xl', locale === 'ar' ? 'leading-[1.3]' : 'leading-[1.12] tracking-[-0.01em]')}>{t.h1}</h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-(--on-brand-muted) sm:text-lg">{t.intro}</p>
          </motion.div>
          <motion.dl {...enter(0.08)} aria-label={t.factsTitle} className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-(--line-on-brand) bg-(--line-on-brand)">
            {facts.map(([k, v]) => (
              <div key={k} className="bg-(--surface-brand) px-4 py-4">
                <dt className="text-sm text-(--on-brand-muted)">{k}</dt>
                <dd className="mt-1 text-lg font-bold">{v}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>

      <main>
        <div className="relative z-10 mx-auto -mt-10 w-full max-w-[80rem] px-3 sm:-mt-16 sm:px-6 lg:-mt-24 lg:px-8">
          <SearchCard criteria={criteria} onChange={setCriteria} maintenance={false} t={home} />
        </div>
        <div className={cn(container, 'flex flex-col gap-14 py-12 lg:gap-20 lg:py-16')}>
          <Routes t={t} data={data} />
          <Airports t={t} />
          <AirlineList t={t} data={data} />
          {data.months && (
            <section aria-labelledby="when-title">
              <SectionHead id="when-title" title={t.when.title} lead={t.when.lead} />
              <MonthStrip months={data.months.map((level) => ({ level, index: null }))} labels={c.monthsShort} levels={c.levels} legendTitle={t.when.legend} />
            </section>
          )}
          <Tips t={t} />
          <section aria-labelledby="faq-title" className="max-w-3xl">
            <h2 id="faq-title" className="mb-5 text-2xl font-bold text-(--brand-ink) md:text-3xl">{c.faqTitle}</h2>
            <Faq items={t.faq} idBase="city-faq" />
          </section>
          <section aria-labelledby="related-title">
            <h2 id="related-title" className="mb-4 text-xl font-bold text-(--brand-ink)">{t.relatedTitle}</h2>
            <Chips items={t.related} label={t.relatedTitle} />
          </section>
          <p className="text-sm text-(--ink-muted)">{fill(c.updated, { date: shortDate(t.reviewed, locale) })}</p>
        </div>
      </main>
    </div>
  );
}
