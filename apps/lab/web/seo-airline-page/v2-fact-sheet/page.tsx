/**
 * v2-fact-sheet: an airline landing page laid out like a reference sheet. The answer to "what is this airline and
 * what does it cost" sits in the first screen: a navy block with the name and intro, and beside the long page a
 * sticky rail holding the search form and the facts panel. Scenarios: `?scenario=sparse|loading|error`.
 */
import './tokens.css';
import { useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { airlineScenario, fmtDate, OTHER_AIRLINES, seoScenarioFromHash, type AirlineScenario } from '@lab/mocks/seo';
import { Breadcrumbs, FaqList, Monogram, SearchForm, SectionHead, SiteHeader } from '@lab/ui/seo-chrome';
import { fill, messages } from './i18n';
import { Facts } from './parts/facts';
import { Routes } from './parts/routes';
import { BaggageBlock } from './parts/baggage';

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
  const otherIds = [...new Set(airline.routes.flatMap((r) => r.others))];
  const hasBaggage = !!airline.baggage || !!airline.checkIn;

  return (
    <div className="gv-seo min-h-dvh overflow-x-clip" id="top">
      <a href="#content" className="sr-only z-50 rounded-md bg-(--card) px-4 py-2 font-semibold text-(--brand-ink) focus:not-sr-only focus:absolute focus:start-4 focus:top-4">
        {t.skip}
      </a>
      <div className="bg-(--surface-brand) text-(--on-brand)">
        <SiteHeader t={t.header} current="airlines" />
        <div className="mx-auto w-full max-w-[80rem] px-4 pb-10 sm:px-6 lg:px-8 lg:pb-14">
          <Breadcrumbs onBrand label={t.breadcrumbs} items={[{ label: t.crumbs.home, href: '#top' }, { label: t.crumbs.airlines, href: '#airlines' }, { label: name }]} />
          <div className="mt-3 flex items-start gap-4 sm:gap-5">
            <Monogram code={airline.monogram} size="lg" onBrand />
            <div className="min-w-0 max-w-3xl">
              <h1 className="text-[1.75rem] leading-[1.3] font-bold text-balance sm:text-4xl lg:text-[2.75rem] lg:leading-[1.2]">{fill(t.title, { name })}</h1>
              <div className="mt-3 space-y-2 text-base leading-relaxed text-(--on-brand-muted) sm:text-lg">
                {airline.intro.map((p, i) => (
                  <p key={i} className="text-pretty">{p[locale]}</p>
                ))}
              </div>
              <p className="mt-3 text-sm text-(--on-brand-muted)">{fill(t.updated, { date: fmtDate(airline.updatedAt, locale) })}</p>
            </div>
          </div>
        </div>
      </div>

      <main id="content" className="mx-auto w-full max-w-[80rem] px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
          {/* rail first in the DOM: on phones the form and the facts come before the long page */}
          <aside className="space-y-4 lg:col-start-2 lg:row-start-1 lg:sticky lg:top-4 lg:self-start">
            <section aria-labelledby="search-title" className="rounded-[18px] border border-(--line) bg-(--card) p-4 sm:p-5">
              <h2 id="search-title" className="mb-3 text-lg font-bold text-(--brand-ink)">{fill(t.searchTitle, { name })}</h2>
              <SearchForm t={t.form} locale={locale} from={first?.from ?? 'RUH'} to={first?.to ?? 'CAI'} layout="stack" lockedAirline={name} idPrefix="rail" />
            </section>
            <Facts airline={airline} t={t.facts} />
          </aside>

          <div className="flex min-w-0 flex-col gap-12 lg:col-start-1 lg:row-start-1">
            <Routes airline={airline} prices={prices} onRetry={() => setPrices('ready')} t={t.routes} />
            {hasBaggage && (
              <section aria-labelledby="baggage-title">
                <SectionHead id="baggage-title" title={t.baggage.title} />
                <BaggageBlock airline={airline} t={t.baggage} />
              </section>
            )}
            {airline.faq.length > 0 && (
              <section aria-labelledby="faq-title">
                <SectionHead id="faq-title" title={t.faq.title} />
                <FaqList openFirst items={airline.faq.map((f) => ({ q: f.q[locale], a: f.a[locale] }))} />
              </section>
            )}
            {otherIds.length > 0 && (
              <section aria-labelledby="others-title">
                <SectionHead id="others-title" title={t.others.title} hint={t.others.hint} />
                <ul className="flex flex-wrap gap-2">
                  {otherIds.map((id) => (
                    <li key={id}>
                      <a href={`#${id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-(--border-strong) bg-(--card) py-1 ps-1.5 pe-4 text-sm font-semibold text-(--ink) hover:bg-(--surface-3) outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring)">
                        <Monogram code={OTHER_AIRLINES[id].iata} size="sm" />
                        {OTHER_AIRLINES[id].name[locale]}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
