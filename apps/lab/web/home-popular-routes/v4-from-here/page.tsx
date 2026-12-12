/**
 * v4-from-here: the bold version. A navy band (the site's brand surface, same in both themes) where the chosen
 * departure country is set as a large headline, a thin gold arc redraws on every change (the home's route-arc motif),
 * and the routes are grouped by destination country so a traveller scans "To Egypt / To Turkey" instead of one list.
 * Chips are the same plain links as the other versions; prices are an optional switch and always carry their date.
 * Motion: headline slides in, arc draws, chips stagger; with reduced motion everything is simply shown.
 */
import './tokens.css';
import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { cityName, COUNTRY, labLink, PriceSwitch, priceParts, routeHref, TABS, useRovingTabs, type Route } from '../routes-data';
import { messages } from './i18n';

export default function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="gv-home min-h-dvh overflow-x-clip">
        <FromHere />
      </div>
    </MotionConfig>
  );
}

const ring =
  'outline-none focus-visible:ring-2 focus-visible:ring-(--highlight) focus-visible:ring-offset-2 focus-visible:ring-offset-(--surface-brand)';

function FromHere() {
  const t = useT(messages);
  const locale = useLocale();
  const reduce = useReducedMotion();
  const [active, setActive] = useState(TABS[0].id);
  const [prices, setPrices] = useState(false);
  const { refs, onKeyDown } = useRovingTabs(TABS.map((x) => x.id), active, setActive);
  const tab = TABS.find((x) => x.id === active)!;

  const groups = useMemo(() => {
    const map = new Map<string, { id: string; name: string; routes: Route[] }>();
    for (const r of tab.routes) {
      const c = COUNTRY[r.to];
      const g = map.get(c.id) ?? { id: c.id, name: c.name[locale], routes: [] };
      g.routes.push(r);
      map.set(c.id, g);
    }
    return [...map.values()];
  }, [tab, locale]);

  return (
    <section aria-labelledby="routes-title" className="px-3 py-6 sm:px-6 md:py-10 lg:px-8">
      <div className="mx-auto w-full max-w-[80rem] overflow-hidden rounded-[28px] bg-(--surface-brand) px-5 py-10 text-(--on-brand) sm:px-8 md:px-12 md:py-14">
        <p className="text-sm font-semibold text-(--highlight)">{t.eyebrow}</p>
        <h2 id="routes-title" className="mt-2 text-3xl leading-tight font-bold text-balance md:text-4xl">
          {t.title}
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-(--on-brand-muted) md:text-lg">{t.lead}</p>

        <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label={t.tabsLabel}
            onKeyDown={onKeyDown}
            className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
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
                    'min-h-11 shrink-0 rounded-full border px-5 text-base font-semibold whitespace-nowrap transition-colors',
                    ring,
                    on
                      ? 'border-(--on-brand) bg-(--on-brand) text-(--navy-800)'
                      : 'border-(--line-on-brand) text-(--on-brand) hover:bg-white/10',
                  )}
                >
                  {x.name[locale]}
                </button>
              );
            })}
          </div>
          <PriceSwitch on={prices} setOn={setPrices} label={t.priceSwitch} tone="brand" />
        </div>

        <div id="routes-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="mt-10 md:mt-12">
          {/* the headline: where you are leaving from, with its arc */}
          <div className="flex items-end gap-6">
            <div className="shrink-0">
              <p className="text-base font-medium text-(--on-brand-muted)">{t.leavingFrom}</p>
              <div className="relative mt-1 h-[1.3em] min-w-[3.5ch] overflow-hidden text-5xl leading-none font-bold md:text-7xl">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={active}
                    initial={reduce ? false : { y: '60%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={reduce ? undefined : { y: '-60%', opacity: 0 }}
                    transition={{ duration: 0.28 }}
                    className="absolute inset-x-0 top-0 block whitespace-nowrap"
                  >
                    {tab.name[locale]}
                  </motion.span>
                </AnimatePresence>
                <span aria-hidden className="invisible block whitespace-nowrap">{tab.name[locale]}</span>
              </div>
            </div>
            {/* the route arc of the home: leaves the origin and lands on the destinations below */}
            <svg aria-hidden viewBox="0 0 400 80" preserveAspectRatio="none" className="mb-3 hidden h-16 min-w-0 flex-1 md:block rtl:-scale-x-100">
              <motion.path
                key={active}
                d="M2 76 C 120 4, 280 4, 392 70"
                fill="none"
                stroke="var(--highlight)"
                strokeWidth="2"
                strokeDasharray="2 7"
                strokeLinecap="round"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
              <circle cx="394" cy="70" r="4" fill="var(--highlight)" />
            </svg>
          </div>

          <div className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
            {groups.map((g) => (
              <div key={active + g.id}>
                <h3 className="text-lg font-bold">{t.to(g.name)}</h3>
                <motion.ul
                  initial="hide"
                  animate="show"
                  variants={{ show: { transition: { staggerChildren: 0.04 } } }}
                  className="mt-3 flex flex-wrap gap-2.5"
                >
                  {g.routes.map((r) => {
                    const a = cityName(locale, r.from);
                    const b = cityName(locale, r.to);
                    const pr = priceParts(locale, r.price);
                    return (
                      <motion.li
                        key={r.from + r.to}
                        variants={{ hide: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.25 } } }}
                      >
                        <a
                          href={routeHref(locale, r)}
                          onClick={labLink}
                          title={t.routeLabel(a, b)}
                          className={cn(
                            'flex min-h-12 flex-col justify-center rounded-2xl border border-(--line-on-brand) px-5 py-2.5 transition-colors hover:bg-white/10',
                            ring,
                          )}
                        >
                          <span className="flex items-center gap-2.5 text-lg font-bold">
                            {a}
                            <ArrowRight aria-hidden className="size-4 shrink-0 text-(--highlight) rtl:-scale-x-100" strokeWidth={2.25} />
                            {b}
                          </span>
                          {prices && (
                            <span className="mt-0.5 text-sm text-(--on-brand-muted)">
                              {pr.from} <bdi className="tnum font-semibold text-(--on-brand)">{pr.amount} {pr.cur}</bdi> · {pr.seen}
                            </span>
                          )}
                        </a>
                      </motion.li>
                    );
                  })}
                </motion.ul>
              </div>
            ))}
          </div>

          {prices && <p className="mt-6 max-w-2xl text-sm leading-relaxed text-(--on-brand-muted)">{t.priceNote}</p>}
          <a
            href="#search"
            onClick={labLink}
            className={cn(
              'mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl bg-(--action) px-6 text-base font-bold text-(--action-foreground) hover:bg-(--action-hover)',
              ring,
            )}
          >
            {t.searchOther}
            <ArrowRight aria-hidden className="size-4 rtl:-scale-x-100" strokeWidth={2.25} />
          </a>
        </div>
      </div>
    </section>
  );
}
