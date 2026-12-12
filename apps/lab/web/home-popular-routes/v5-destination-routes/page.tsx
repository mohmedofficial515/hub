/**
 * v5-destination-routes: the home "Destinations" band, rebuilt to sell real flight routes. Same bones as today
 * (full-width photo band under one flat scrim, big italic headline, one sentence, teal button on one side, rounded-3xl
 * photo cards on the other), but the cards are routes ("Riyadh -> Cairo") grouped by departure country in tabs.
 * All four panels are in the DOM (inactive ones `hidden`), so every route link is in the page HTML.
 */
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, MotionConfig } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { labLink, useRovingTabs } from '../routes-data';
import { TABS } from './parts/data';
import { focusRing, RouteCard, RouteChip } from './parts/route-card';
import { messages } from './i18n';
import band from './assets/band.jpg';

export default function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh overflow-x-clip bg-background">
        <DestinationRoutes />
      </div>
    </MotionConfig>
  );
}

const list = { show: { transition: { staggerChildren: 0.07 } } };

function DestinationRoutes() {
  const t = useT(messages);
  const locale = useLocale();
  const [active, setActive] = useState(TABS[0].id);
  const { refs, onKeyDown } = useRovingTabs(TABS.map((x) => x.id), active, setActive);
  const anyFare = TABS.some((x) => x.routes.some((r) => r.fare));

  return (
    <section aria-labelledby="routes-title" className="relative flex w-full items-center overflow-hidden py-16 sm:py-20 lg:py-28">
      <div className="absolute inset-0 z-0">
        <img src={band} alt="" className="size-full object-cover" />
        <div className="photo-scrim-full absolute inset-0" />
      </div>

      <div className="relative z-10 container mx-auto w-full px-4 2xl:px-8">
        <div className="flex w-full flex-col justify-between gap-10 xl:flex-row xl:gap-12">
          {/* Text side: same as today, without the gold bar */}
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-100px' }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.15 } } }}
            className="flex w-full flex-col items-start xl:w-4/12 xl:pt-6"
          >
            <motion.h2
              variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}
              id="routes-title"
              className="mb-4 text-4xl leading-tight font-bold text-white italic drop-shadow-lg sm:text-5xl xl:mb-6 xl:text-6xl"
            >
              {t.title}
            </motion.h2>
            <motion.p
              variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}
              className="mb-6 text-base leading-relaxed font-medium text-white drop-shadow-md sm:text-lg lg:max-w-md"
            >
              {t.subtitle}
            </motion.p>
            <motion.div variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}>
              <a
                href="#flights"
                onClick={labLink}
                className={cn(
                  'inline-flex min-h-11 items-center justify-center gap-3 rounded-md bg-action px-8 py-2 text-lg font-bold text-white transition-colors duration-300 hover:bg-action-hover active:scale-95',
                  focusRing,
                )}
              >
                {t.viewAll}
                <ArrowRight aria-hidden className="size-5 rtl:-scale-x-100" />
              </a>
            </motion.div>
          </motion.div>

          {/* Routes side */}
          <div className="w-full xl:w-8/12">
            <p className="mb-3 text-sm font-semibold text-white drop-shadow-md">{t.flyingFrom}</p>
            <div role="tablist" aria-label={t.tabsLabel} onKeyDown={onKeyDown} className="flex flex-wrap gap-2">
              {TABS.map((x) => {
                const on = x.id === active;
                return (
                  <button
                    key={x.id}
                    ref={(el) => {
                      refs.current[x.id] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`tab-${x.id}`}
                    aria-selected={on}
                    aria-controls={`panel-${x.id}`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setActive(x.id)}
                    className={cn(
                      'min-h-11 rounded-full border px-5 text-base font-semibold transition-colors',
                      focusRing,
                      on
                        ? 'border-white bg-white text-(--navy-800)'
                        : 'border-white/30 bg-[rgb(var(--scrim)/0.7)] text-white backdrop-blur-sm hover:bg-[rgb(var(--scrim)/0.9)]',
                    )}
                  >
                    {x.name[locale]}
                  </button>
                );
              })}
            </div>

            {TABS.map((x) => {
              const on = x.id === active;
              return (
                <div key={x.id} role="tabpanel" id={`panel-${x.id}`} aria-labelledby={`tab-${x.id}`} hidden={!on} className="mt-5">
                  <motion.ul
                    initial="hide"
                    animate={on ? 'show' : 'hide'}
                    variants={list}
                    className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:gap-5"
                  >
                    {x.routes.map((r) => (
                      <RouteCard key={r.from + r.to} route={r} locale={locale} t={t} />
                    ))}
                  </motion.ul>

                  {x.more.length > 0 && (
                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <p className="text-sm font-semibold text-white drop-shadow-md">{t.moreLabel}</p>
                      <ul className="flex flex-wrap gap-2">
                        {x.more.map((r) => (
                          <RouteChip key={r.from + r.to} route={r} locale={locale} t={t} />
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}

            {anyFare && <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white drop-shadow-md">{t.fareNote}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
