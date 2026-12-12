/**
 * v3-fare-board: the route page as a flat editorial page, fare first. No big hero: breadcrumbs, H1 and intro on the
 * left, a dated fare card on the right, the full-width pre-filled search card straight under them, then a navy
 * departure board for the airlines, a month picker (tabs) that answers "when is it cheaper?", the FAQ with a sticky
 * title, and a nearby-routes band. Scenarios: `?scenario=stale|nodata`.
 */
import '../../home/v3-departure-line/tokens.css';
import { useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages as homeMessages } from '../../home/v3-departure-line/i18n';
import { shortDate, type Criteria } from '../../home/v3-departure-line/parts/format';
import { focusRing } from '../../home/v3-departure-line/parts/field';
import { emptyCriteria, SEARCH_ID, SearchCard } from '../../home/v3-departure-line/parts/search-card';
import { SiteHeader } from '../../home/v3-departure-line/parts/site-header';
import { commonMessages } from '../common/i18n';
import { scenarioFromHash, fareState, fill } from '../common/data';
import { destination, origin, routeData } from '../common/route';
import { Breadcrumbs, Chips, container, Faq, PriceStamp } from '../common/ui';
import { messages } from './i18n';
import { Board, MonthPicker } from './parts/board';
import { FactBar } from '../v2-route-dossier/parts/sections';

export default function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <Route scenario={scenarioFromHash()} />
    </MotionConfig>
  );
}

function Route({ scenario }: { scenario: ReturnType<typeof scenarioFromHash> }) {
  const t = useT(messages);
  const home = useT(homeMessages);
  const locale = useLocale();
  const c = commonMessages[locale];
  const data = useMemo(() => routeData(scenario), [scenario]);
  const [criteria, setCriteria] = useState<Criteria>(() => {
    const e = emptyCriteria();
    return { ...e, trip: 'oneWay', legs: [{ ...e.legs[0], from: origin(locale), to: destination(locale) }] };
  });
  const crumbs = [
    { label: t.breadcrumbs.home, href: '#' },
    { label: t.breadcrumbs.flights, href: '#' },
    { label: t.breadcrumbs.routes, href: '#' },
    { label: t.breadcrumbs.current },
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
        <section className={cn(container, 'grid items-start gap-8 pt-4 pb-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14 lg:pt-8 lg:pb-12')}>
          <div>
            <Breadcrumbs items={crumbs} label={home.header.nav} />
            <h1 className={cn('mt-3 max-w-2xl text-[1.875rem] font-bold text-balance text-(--brand-ink) sm:text-4xl lg:text-5xl', locale === 'ar' ? 'leading-[1.3]' : 'leading-[1.12] tracking-[-0.01em]')}>{t.h1}</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-(--ink) sm:text-lg">{t.intro}</p>
          </div>
          <div className="rounded-2xl border border-(--line) bg-(--surface-2) p-5 sm:p-6 lg:mt-10">
            <p className="mb-3 text-sm font-bold tracking-normal text-(--ink-muted)">{t.fareCard.title}</p>
            <PriceStamp fare={data.fare} />
            <a
              href={`#${SEARCH_ID}`}
              className={cn('mt-5 inline-flex min-h-11 items-center rounded-md bg-(--action) px-5 text-sm font-bold text-(--action-foreground) hover:bg-(--action-hover)', focusRing)}
            >
              {fareState(data.fare) === 'fresh' ? t.fareCard.cta : c.price.cta}
            </a>
          </div>
        </section>

        <div className={cn(container, 'pb-2')}>
          <SearchCard criteria={criteria} onChange={setCriteria} maintenance={false} t={home} />
        </div>

        <FactBar t={t} data={data} />

        <div className={cn(container, 'flex flex-col gap-14 py-12 lg:gap-20 lg:py-16')}>
          <Board t={t} data={data} />
          <MonthPicker t={t} data={data} />
          <section aria-labelledby="faq-title" className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
            <div className="lg:sticky lg:top-6 lg:self-start">
              <h2 id="faq-title" className="text-2xl font-bold text-(--brand-ink) md:text-3xl">
                {c.faqTitle}
              </h2>
              <p className="mt-2 max-w-sm text-base leading-relaxed text-(--ink-muted)">{t.faqLead}</p>
            </div>
            <Faq items={t.faq} idBase="fare-faq" />
          </section>
          <section aria-labelledby="related-title" className="rounded-2xl bg-(--surface-2) p-5 sm:p-8">
            <h2 id="related-title" className="text-xl font-bold text-(--brand-ink)">
              {c.related}
            </h2>
            <p className="mt-1 mb-4 text-base text-(--ink-muted)">{t.relatedLead}</p>
            <Chips items={t.related} label={c.related} />
          </section>
          <p className="text-sm text-(--ink-muted)">
            {fill(c.updated, { date: shortDate(t.reviewed, locale) })}
          </p>
        </div>
      </main>
    </div>
  );
}
