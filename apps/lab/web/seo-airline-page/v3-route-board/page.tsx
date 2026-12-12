/**
 * v3-route-board: an airline landing page built around a departures board. Search first (one wide card over the
 * navy block), the airline's facts as a one-line ledger, then a sticky section bar and a full-width board of routes
 * that the traveller can filter by origin and sort. Scenarios: `?scenario=sparse|loading|error`.
 */
import './tokens.css';
import { useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { airlineScenario, city, fmtDate, OTHER_AIRLINES, seoScenarioFromHash, type AirlineScenario } from '@lab/mocks/seo';
import { Breadcrumbs, FaqList, Monogram, SearchForm, SiteHeader } from '@lab/ui/seo-chrome';
import { fill, messages } from './i18n';
import { Ledger } from './parts/ledger';
import { Board } from './parts/board';
import { SectionBar, useSpy } from './parts/section-bar';
import { Practical } from './parts/practical';

export default function Page() {
  const s = seoScenarioFromHash();
  const scenario: AirlineScenario = s === 'sparse' || s === 'loading' || s === 'error' ? s : 'default';
  return (
    <MotionConfig reducedMotion="user">
      <AirlinePage key={scenario} scenario={scenario} />
    </MotionConfig>
  );
}

function AirlinePage({ scenario }: { scenario: AirlineScenario }) {
  const t = useT(messages);
  const locale = useLocale();
  const { airline, prices: initial } = useMemo(() => airlineScenario(scenario), [scenario]);
  const [prices, setPrices] = useState(initial);
  const name = airline.name[locale];
  const first = airline.routes[0];
  const hasBaggage = !!airline.baggage || !!airline.checkIn;
  const sections = [
    { id: 'routes', label: t.nav.routes, show: true },
    { id: 'baggage', label: t.nav.baggage, show: hasBaggage },
    { id: 'faq', label: t.nav.faq, show: airline.faq.length > 0 },
    { id: 'others', label: t.nav.others, show: airline.routes.some((r) => r.others.length) },
  ].filter((s) => s.show);
  const active = useSpy(sections.map((s) => s.id));

  return (
    <div className="gv-seo min-h-dvh overflow-x-clip" id="top">
      <a href="#routes" className="sr-only z-50 rounded-md bg-(--card) px-4 py-2 font-semibold text-(--brand-ink) focus:not-sr-only focus:absolute focus:start-4 focus:top-4">
        {t.skip}
      </a>
      <div className="bg-(--surface-brand) text-(--on-brand)">
        <SiteHeader t={t.header} current="airlines" />
        <div className="mx-auto w-full max-w-[80rem] px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
          <Breadcrumbs onBrand label={t.breadcrumbs} items={[{ label: t.crumbs.home, href: '#top' }, { label: t.crumbs.airlines, href: '#airlines' }, { label: name }]} />
          <div className="mt-3 flex items-center gap-4">
            <Monogram code={airline.monogram} size="md" onBrand />
            <p className="text-sm text-(--on-brand-muted)">{fill(t.updated, { date: fmtDate(airline.updatedAt, locale) })}</p>
          </div>
          <h1 className="mt-3 max-w-3xl text-[1.75rem] leading-[1.3] font-bold text-balance sm:text-4xl lg:text-5xl lg:leading-[1.2]">{fill(t.title, { name })}</h1>
          <div className="mt-3 max-w-2xl space-y-2 text-base leading-relaxed text-(--on-brand-muted) sm:text-lg">
            {airline.intro.map((p, i) => (
              <p key={i} className="text-pretty">{p[locale]}</p>
            ))}
          </div>
        </div>
      </div>

      <main>
        <div className="relative z-10 mx-auto -mt-14 w-full max-w-[80rem] px-3 sm:-mt-16 sm:px-6 lg:px-8">
          <section aria-label={fill(t.searchTitle, { name })} className="rounded-[18px] border border-(--line) bg-(--card) p-4 sm:p-5">
            <SearchForm t={t.form} locale={locale} from={first?.from ?? 'RUH'} to={first?.to ?? 'CAI'} lockedAirline={name} idPrefix="top" />
          </section>
          <Ledger airline={airline} t={t.facts} />
        </div>

        {sections.length > 1 && <SectionBar label={t.nav.label} sections={sections} active={active} />}

        <div className="mx-auto flex w-full max-w-[80rem] flex-col gap-14 px-4 py-10 sm:px-6 lg:gap-16 lg:px-8 lg:py-14">
          <Board airline={airline} prices={prices} onRetry={() => setPrices('ready')} t={t.routes} b={t.board} />
          {hasBaggage && <Practical airline={airline} t={t.baggage} />}
          {airline.faq.length > 0 && (
            <section id="faq" aria-labelledby="faq-title" className="grid scroll-mt-28 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
              <div>
                <h2 id="faq-title" className="text-xl font-bold text-(--brand-ink) sm:text-2xl">{t.faq.title}</h2>
                <p className="mt-1 text-base text-(--ink-muted)">{t.faq.lead}</p>
              </div>
              <FaqList items={airline.faq.map((f) => ({ q: f.q[locale], a: f.a[locale] }))} />
            </section>
          )}
          {airline.routes.some((r) => r.others.length) && (
            <section id="others" aria-labelledby="others-title" className="scroll-mt-28">
              <h2 id="others-title" className="text-xl font-bold text-(--brand-ink) sm:text-2xl">{t.others.title}</h2>
              <p className="mt-1 mb-5 text-base text-(--ink-muted)">{t.others.hint}</p>
              <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                {airline.routes.filter((r) => r.others.length).map((r) => (
                  <li key={r.from + r.to}>
                    <p className="mb-2 text-sm font-semibold text-(--ink-muted)">{city(r.from, locale)} - {city(r.to, locale)}</p>
                    <ul className="flex flex-wrap gap-2">
                      {r.others.map((id) => (
                        <li key={id}>
                          <a href={`#${id}`} className="inline-flex min-h-11 items-center rounded-full border border-(--border-strong) bg-(--card) px-4 text-sm font-semibold text-(--ink) outline-none hover:bg-(--surface-3) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring)">
                            {OTHER_AIRLINES[id].name[locale]}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
