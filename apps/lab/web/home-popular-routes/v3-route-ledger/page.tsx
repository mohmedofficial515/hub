/**
 * v3-route-ledger: the price variant. Desktop: a list of departure countries beside a two-column ledger of routes;
 * phones: the countries become a scrolling tab strip over a single column. Every row is one link to the route page
 * and always shows "from <price> · seen <date>" (never a price without its date) plus the airport codes.
 * Flat: hairlines only, no shadow, no gradient, no stripe on rows.
 */
import './tokens.css';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, MotionConfig } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { cityName, labLink, priceParts, routeHref, TABS, useRovingTabs } from '../routes-data';
import { messages } from './i18n';

export default function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="gv-home min-h-dvh overflow-x-clip">
        <RouteLedger />
      </div>
    </MotionConfig>
  );
}

const ring =
  'outline-none focus-visible:ring-2 focus-visible:ring-(--brand) focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)';

function RouteLedger() {
  const t = useT(messages);
  const locale = useLocale();
  const [active, setActive] = useState(TABS[0].id);
  const { refs, onKeyDown } = useRovingTabs(TABS.map((x) => x.id), active, setActive, 'both');
  const tab = TABS.find((x) => x.id === active)!;
  const Chevron = locale === 'ar' ? ChevronLeft : ChevronRight;

  return (
    <section aria-labelledby="routes-title" className="mx-auto w-full max-w-[80rem] px-4 py-14 sm:px-6 md:py-20 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-(--action-text)">{t.eyebrow}</p>
        <h2 id="routes-title" className="mt-2 text-3xl leading-tight font-bold text-balance text-(--brand-ink) md:text-4xl">
          {t.title}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-(--ink) md:text-lg">{t.lead}</p>
      </div>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 md:mt-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <div>
          <p className="mb-2 hidden text-sm font-semibold text-(--ink-muted) lg:block" aria-hidden>
            {t.from}
          </p>
          <div
            role="tablist"
            aria-label={t.tabsLabel}
            onKeyDown={onKeyDown}
            className="-mx-4 flex gap-1 overflow-x-auto border-b border-(--line) px-4 sm:mx-0 sm:px-0 lg:flex-col lg:overflow-visible lg:border-b-0"
          >
            {TABS.map((x) => {
              const on = x.id === active;
              return (
                <button
                  key={x.id}
                  ref={(el) => {
                    refs.current[x.id] = el;
                  }}
                  role="tab"
                  id={`tab-${x.id}`}
                  aria-selected={on}
                  aria-controls="routes-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(x.id)}
                  className={cn(
                    'flex min-h-12 shrink-0 items-center justify-between gap-4 rounded-xl px-4 text-start text-base whitespace-nowrap transition-colors',
                    ring,
                    on ? 'bg-(--brand-soft) font-bold text-(--brand-ink)' : 'font-medium text-(--ink) hover:bg-(--surface-2)',
                  )}
                >
                  {x.name[locale]}
                  <span className="tnum text-sm font-medium text-(--ink-muted)">{x.routes.length}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div id="routes-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="min-w-0">
          <motion.ul
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="grid gap-x-8 border-t border-(--line) md:grid-cols-2"
          >
            {tab.routes.map((r) => {
              const a = cityName(locale, r.from);
              const b = cityName(locale, r.to);
              const pr = priceParts(locale, r.price);
              return (
                <li key={r.from + r.to} className="border-b border-(--line)">
                  <a
                    href={routeHref(locale, r)}
                    onClick={labLink}
                    title={t.routeLabel(a, b)}
                    className={cn('group -mx-3 flex min-h-[4.5rem] items-center gap-4 rounded-xl px-3 py-3 hover:bg-(--surface-2)', ring)}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg leading-snug font-bold text-(--brand-ink)">
                        {a} <span aria-hidden className="text-(--action-text)">{locale === 'ar' ? '\u2190' : '\u2192'}</span> {b}
                      </span>
                      <span className="mt-0.5 block font-mono text-sm tracking-widest text-(--ink-muted)" dir="ltr" translate="no">
                        {r.from} - {r.to}
                      </span>
                    </span>
                    <span className="shrink-0 text-end">
                      <span className="block text-sm text-(--ink-muted)">
                        {pr.from} <bdi className="tnum text-base font-bold text-(--ink)">{pr.amount} {pr.cur}</bdi>
                      </span>
                      <span className="block text-sm text-(--ink-muted)">{pr.seen}</span>
                    </span>
                    <Chevron aria-hidden className="size-5 shrink-0 text-(--ink-subtle) group-hover:text-(--action-text)" />
                  </a>
                </li>
              );
            })}
          </motion.ul>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-(--ink-muted)">{t.priceNote}</p>
          <a href="#search" onClick={labLink} className={cn('mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg text-base font-semibold text-(--action-text) hover:underline', ring)}>
            {t.searchOther}
            <Chevron aria-hidden className="size-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
