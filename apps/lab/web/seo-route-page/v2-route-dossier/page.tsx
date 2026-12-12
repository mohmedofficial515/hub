/**
 * v2-route-dossier: the route page as a dossier. A navy block carries breadcrumbs, H1, the dated "from" price and the
 * gold route arc (the home page's signature, here fixed on one real route); the pre-filled search card overlaps its
 * lower edge, a fact bar summarises the route, then a main column (airlines, best time, FAQ) with a sticky rail of
 * nearby routes and help. Scenarios: `?scenario=stale|nodata` (see ../common/data.ts).
 */
import '../../home/v3-departure-line/tokens.css';
import { useMemo, useState } from 'react';
import { motion, MotionConfig, useReducedMotion } from 'framer-motion';
import { Phone } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages as homeMessages } from '../../home/v3-departure-line/i18n';
import { shortDate, type Criteria } from '../../home/v3-departure-line/parts/format';
import { focusRing } from '../../home/v3-departure-line/parts/field';
import { RouteArc, RouteLine } from '../../home/v3-departure-line/parts/route-arc';
import { emptyCriteria, SEARCH_ID, SearchCard } from '../../home/v3-departure-line/parts/search-card';
import { SiteHeader } from '../../home/v3-departure-line/parts/site-header';
import { commonMessages } from '../common/i18n';
import { fill, scenarioFromHash } from '../common/data';
import { destination, origin, routeData } from '../common/route';
import { Breadcrumbs, Chips, container, Faq, PriceStamp } from '../common/ui';
import { messages } from './i18n';
import { Airlines, FactBar, WhenToGo } from './parts/sections';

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
  const reduce = useReducedMotion();
  const data = useMemo(() => routeData(scenario), [scenario]);
  const from = origin(locale);
  const to = destination(locale);
  // The form opens with both airports set; the traveller only adds dates.
  const [criteria, setCriteria] = useState<Criteria>(() => {
    const e = emptyCriteria();
    return { ...e, legs: [{ ...e.legs[0], from, to }] };
  });
  const leg = criteria.legs[0];
  const stops = [{ airport: leg.from }, { airport: leg.to }];
  const dates = [leg.date, criteria.trip === 'roundTrip' ? criteria.returnDate : null].filter(Boolean) as string[];
  const summary = dates.length ? dates.map((d) => shortDate(d, locale)).join(' – ') : null;
  const routeText = leg.from && leg.to ? `${leg.from.city} - ${leg.to.city}` : null;
  const enter = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.32, delay, ease: [0.2, 0.8, 0.2, 1] as const } };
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
        <div className="mx-auto grid w-full max-w-[80rem] items-start gap-6 px-4 pt-2 pb-16 sm:px-6 sm:pb-24 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:pb-36">
          <motion.div {...enter(0)}>
            <Breadcrumbs items={crumbs} label={home.header.nav} onBrand />
            <h1 className={cn('mt-3 max-w-xl text-[1.875rem] font-bold text-balance sm:text-4xl lg:text-5xl', locale === 'ar' ? 'leading-[1.3]' : 'leading-[1.12] tracking-[-0.01em]')}>
              {t.h1}
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-(--on-brand-muted) sm:text-lg">{t.intro}</p>
          </motion.div>
          <motion.div {...enter(0.08)} className="flex flex-col gap-6 lg:pt-8">
            <PriceStamp fare={data.fare} tone="brand" />
            <div className="hidden sm:block">
              <RouteArc stops={stops} summary={summary} emptyHint={t.hero.arcAria} ariaLabel={t.hero.arcAria} routeText={routeText} ends={{ from: t.hero.from, to: t.hero.to }} compact />
            </div>
            <div className="sm:hidden">
              <RouteLine stops={stops} summary={summary} emptyHint={t.hero.routeEmptyShort} ariaLabel={t.hero.arcAria} routeText={routeText} ends={{ from: t.hero.from, to: t.hero.to }} />
            </div>
          </motion.div>
        </div>
      </div>

      <main>
        <div className="relative z-10 mx-auto -mt-10 w-full max-w-[80rem] px-3 sm:-mt-16 sm:px-6 lg:-mt-24 lg:px-8">
          <SearchCard criteria={criteria} onChange={setCriteria} maintenance={false} t={home} />
        </div>
        <FactBar t={t} data={data} />
        <div className={cn(container, 'grid gap-10 py-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-12 lg:py-14')}>
          <div className="flex min-w-0 flex-col gap-12 lg:gap-16">
            <Airlines t={t} data={data} />
            <WhenToGo t={t} data={data} />
            <section aria-labelledby="faq-title">
              <h2 id="faq-title" className="mb-5 text-2xl font-bold text-(--brand-ink) md:text-3xl">
                {c.faqTitle}
              </h2>
              <Faq items={t.faq} idBase="route-faq" />
            </section>
          </div>
          <aside className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start" aria-label={t.asideRelated}>
            <section aria-labelledby="related-title" className="rounded-2xl border border-(--line) bg-(--card) p-5">
              <h2 id="related-title" className="mb-3 text-lg font-bold text-(--brand-ink)">
                {t.asideRelated}
              </h2>
              <Chips items={t.related} label={t.asideRelated} />
            </section>
            <section aria-labelledby="help-title" className="rounded-2xl bg-(--surface-2) p-5">
              <h2 id="help-title" className="text-lg font-bold text-(--brand-ink)">
                {t.help.title}
              </h2>
              <p className="mt-1 text-base leading-relaxed text-(--ink-muted)">{t.help.body}</p>
              <a href="#help" className={cn('mt-4 inline-flex min-h-11 items-center gap-2 rounded-md border border-(--border-strong) px-4 text-sm font-bold text-(--brand-ink) hover:bg-(--card)', focusRing)}>
                <Phone className="size-4" aria-hidden />
                {t.help.cta}
              </a>
            </section>
            <p className="px-1 text-sm text-(--ink-muted)">
              {t.reviewedLabel}: <time dateTime={t.reviewed} className="tnum">{shortDate(t.reviewed, locale)}</time>
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
