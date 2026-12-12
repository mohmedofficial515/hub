/**
 * v3-date-first: the same flight-number page, organised around the ONE decision that changes the price: the date.
 * A short navy block, a ticket card over its edge (flight left, price + CTA on the stub), sticky section chips, and
 * the date strip as the first section. Picking a date rewrites the stub. Schedule is a timeline, not a board.
 * Scenarios: `?scenario=partial|noprice|empty|loading|error` (see ../_shared/data.ts).
 */
import '../_shared/tokens.css';
import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { flightScenario, scenarioFromHash, type DatePrice } from '../_shared/data';
import { fill } from '../_shared/strings';
import { Breadcrumbs, LoadingBlock, SiteHeader, StateBlock } from '../_shared/ui';
import { messages } from './i18n';
import { DatePicker } from './parts/date-picker';
import { Details, FaqSection, Schedule, Similar } from './parts/sections';
import { Tabs } from './parts/tabs';
import { Ticket } from './parts/ticket';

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
  const f = flightScenario(scenario);
  const [iso, setIso] = useState<string | null>(null);
  const [retried, setRetried] = useState(false);
  const shell = (children: React.ReactNode) => (
    <div className="gv-flight min-h-dvh overflow-x-clip bg-(--background)" id="top">{children}</div>
  );
  const head = <div className="bg-(--surface-brand)"><SiteHeader t={t.header} /></div>;
  if (scenario === 'loading') return shell(<>{head}<LoadingBlock label={t.state.loading} /></>);
  if (scenario === 'error' && !retried) return shell(<>{head}<StateBlock kind="error" t={t.state} onRetry={() => setRetried(true)} /></>);
  if (!f) return shell(<>{head}<StateBlock kind="empty" t={t.state} /></>);

  const operating = f.dates.filter((d) => d.operates);
  const pick: DatePrice | null = operating.find((d) => d.iso === iso) ?? operating[0] ?? null;
  const crumbs = [
    { label: t.crumbFlights, href: '#flights' },
    { label: f.airline[l], href: '#airline' },
    { label: `${f.origin.code} – ${f.destination.code}`, href: '#route' },
    { label: f.number, href: '#flight' },
  ];
  const kind = f.stops === 0 ? t.nonstop : fill(t.stops, { n: f.stops });
  const title = fill(t.title, { airline: f.airline[l], number: `\u2066${f.number}\u2069`, from: f.origin.city[l], to: f.destination.city[l] });
  const ids = ['dates', 'schedule', 'details', ...(f.similar.length ? ['similar'] : []), 'faq'];

  return shell(
    <>
      <a href="#dates" className="sr-only z-50 rounded-md bg-(--card) px-4 py-2 font-semibold text-(--brand-ink) focus:not-sr-only focus:absolute focus:start-4 focus:top-4">{t.skip}</a>
      <div className="bg-(--surface-brand) pb-16 text-(--on-brand) sm:pb-20">
        <SiteHeader t={t.header} />
        <div className="mx-auto w-full max-w-[80rem] px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={crumbs} label={t.crumbsAria} onBrand />
          <h1 className="mt-2 max-w-3xl text-2xl leading-tight font-bold sm:text-4xl">{title}</h1>
          <p className="mt-1 text-sm text-(--on-brand-muted)">{fill(t.sub, { kind, from: f.origin.name[l], to: f.destination.name[l] })}</p>
        </div>
      </div>
      <div className="relative z-10 mx-auto -mt-12 w-full max-w-[80rem] px-4 sm:-mt-14 sm:px-6 lg:px-8">
        <Ticket f={f} pick={pick} />
      </div>
      <div className="mt-6">
        <Tabs ids={ids} />
      </div>
      <main className="mx-auto w-full max-w-[56rem] space-y-12 px-4 py-8 sm:px-6 lg:py-10">
        <DatePicker f={f} value={pick?.iso ?? null} onChange={(d) => setIso(d.iso)} />
        <Schedule f={f} />
        <Details f={f} />
        <Similar f={f} />
        <FaqSection f={f} />
      </main>
      <footer className="border-t border-(--line) px-4 py-6 text-center text-sm text-(--ink-muted)">{t.footer}</footer>
    </>,
  );
}
