/**
 * v2-departure-board: an indexable page for ONE flight number, built like a reference page. A navy block holds the
 * breadcrumbs, the H1 and a departure-board row (times, codes, one gold hairline). Below, facts in reading order on
 * the left and one sticky booking card on the right (a card under the hero on phones).
 * Scenarios: `?scenario=partial|noprice|empty|loading|error` (see ../_shared/data.ts).
 */
import '../_shared/tokens.css';
import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { flightScenario, scenarioFromHash } from '../_shared/data';
import { fill } from '../_shared/strings';
import { LoadingBlock, StateBlock, SiteHeader } from '../_shared/ui';
import { messages } from './i18n';
import { Hero } from './parts/hero';
import { PriceCard } from './parts/price-card';
import { Baggage, Dates, Days, Details, FaqSection, OnTime, SimilarFlights } from './parts/sections';

export default function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <FlightPage />
    </MotionConfig>
  );
}

function FlightPage() {
  const t = useT(messages);
  const l = useLocale();
  const scenario = scenarioFromHash();
  const [tries, setTries] = useState(0);
  const f = flightScenario(scenario);
  const shell = (children: React.ReactNode) => (
    <div className="gv-flight min-h-dvh overflow-x-clip bg-(--background)" id="top">
      {children}
    </div>
  );
  if (scenario === 'loading') return shell(<><div className="bg-(--surface-brand)"><SiteHeader t={t.header} /></div><LoadingBlock label={t.state.loading} /></>);
  if (scenario === 'error' && tries === 0)
    return shell(<><div className="bg-(--surface-brand)"><SiteHeader t={t.header} /></div><StateBlock kind="error" t={t.state} onRetry={() => { location.hash = location.hash.replace(/scenario=error/, 'scenario=default'); setTries(1); }} /></>);
  if (!f) return shell(<><div className="bg-(--surface-brand)"><SiteHeader t={t.header} /></div><StateBlock kind="empty" t={t.state} /></>);

  const kind = f.stops === 0 ? t.nonstop : fill(t.stops, { n: f.stops });
  const crumbs = [
    { label: t.crumbFlights, href: '#flights' },
    { label: f.airline[l], href: '#airline' },
    { label: `${f.origin.code} – ${f.destination.code}`, href: '#route' },
    { label: f.number, href: '#flight' },
  ];
  const title = fill(t.title, { airline: f.airline[l], number: `⁦${f.number}⁩`, from: f.origin.city[l], to: f.destination.city[l] });
  const sub = fill(t.sub, { kind, from: f.origin.name[l], to: f.destination.name[l] });

  return shell(
    <>
      <a href="#details" className="sr-only z-50 rounded-md bg-(--card) px-4 py-2 font-semibold text-(--brand-ink) focus:not-sr-only focus:absolute focus:start-4 focus:top-4">{t.skip}</a>
      <Hero f={f} crumbs={crumbs} title={title} sub={sub} />
      <main className="mx-auto grid w-full max-w-[80rem] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-10 lg:px-8 lg:py-10">
        <div className="order-2 space-y-10 lg:order-1">
          <Details f={f} />
          <Days f={f} />
          <Dates f={f} />
          <Baggage f={f} />
          <OnTime f={f} />
          <SimilarFlights f={f} />
          <FaqSection f={f} />
        </div>
        <div className="order-1 lg:order-2">
          <PriceCard f={f} />
        </div>
      </main>
      <footer className="border-t border-(--line) px-4 py-6 text-center text-sm text-(--ink-muted)">{t.footer}</footer>
    </>,
  );
}
