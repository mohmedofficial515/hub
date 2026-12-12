/**
 * v6-same-band: the current home "Destinations" section (F:/Goteav/web/src/features/home/destinations.tsx) kept as it
 * is — same band, scrim, headline, gold-barred subtitle, teal button, 2x2 grid of the same cards, same motion — with
 * flight content: four origin-country tabs in the text column and route cards with a "from" price. All four panels
 * are in the DOM; inactive ones are `hidden`.
 */
import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion, MotionConfig, type Variants } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { labLink, useRovingTabs } from '../routes-data';
import { TABS } from './parts/data';
import { RouteCard } from './parts/route-card';
import { messages } from './i18n';
import band from '../v5-destination-routes/assets/band.jpg';

export default function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh overflow-x-clip bg-background">
        <PopularFlights />
      </div>
    </MotionConfig>
  );
}

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.2 } },
};

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', bounce: 0.4, duration: 0.8 } },
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  show: { opacity: 1, scale: 1, transition: { type: 'spring', bounce: 0.4, duration: 0.8 } },
};

const focusRing =
  'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

function PopularFlights() {
  const t = useT(messages);
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const [active, setActive] = useState(TABS[0].id);
  const { refs, onKeyDown } = useRovingTabs(
    TABS.map((x) => x.id),
    active,
    setActive,
  );

  return (
    <section
      aria-labelledby="routes-title"
      className="relative flex w-full items-center overflow-hidden py-16 sm:py-20 lg:py-28"
    >
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <img src={band} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="photo-scrim-full absolute inset-0 flex items-center justify-center" />
      </div>

      <div className="relative z-10 container mx-auto w-full px-2 2xl:px-8">
        <div className="flex w-full flex-col items-center justify-between gap-10 lg:gap-8 xl:flex-row">
          {/* Text side */}
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="flex w-full flex-col items-center lg:items-start xl:w-5/12"
          >
            <motion.h2
              id="routes-title"
              variants={fadeInUp}
              className="mb-4 text-4xl leading-tight font-bold text-white italic drop-shadow-lg sm:text-5xl xl:mb-6 xl:text-7xl"
            >
              {t.title}
            </motion.h2>

            <motion.div variants={fadeInUp} className="mb-2 xl:mb-6">
              <p className="border-highlight text-base leading-relaxed font-medium text-white drop-shadow-md sm:text-lg lg:max-w-md ltr:border-s-4 ltr:ps-4 rtl:border-s-4 rtl:ps-4">
                {t.subtitle}
              </p>
            </motion.div>

            {/* Tabs and the button share one row where there is room (tablet), so the tabs add no height there */}
            <motion.div
              variants={fadeInUp}
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 lg:justify-start xl:flex-col xl:items-start xl:gap-y-6"
            >
              <div
                role="tablist"
                aria-label={t.tabsLabel}
                onKeyDown={onKeyDown}
                className="flex flex-wrap justify-center gap-1.5 sm:gap-2 lg:justify-start"
              >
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
                        'min-h-11 rounded-full border px-3 text-sm sm:px-4 font-bold whitespace-nowrap transition-colors duration-300',
                        focusRing,
                        on
                          ? 'border-white bg-white text-black'
                          : 'border-white/20 bg-black/60 text-white backdrop-blur-md hover:bg-black/70',
                      )}
                    >
                      {x.name[locale]}
                    </button>
                  );
                })}
              </div>

              <a
                href="#flights"
                onClick={labLink}
                className={cn(
                  'bg-action hover:bg-action-hover inline-flex items-center justify-center gap-3 rounded-md px-8 py-2 text-lg font-bold text-white transition-colors duration-300 active:scale-95',
                  focusRing,
                )}
              >
                {t.viewAll}
                {isRtl ? <ArrowLeft aria-hidden className="h-5 w-5" /> : <ArrowRight aria-hidden className="h-5 w-5" />}
              </a>
            </motion.div>
          </motion.div>

          {/* Cards side: one 2x2 grid per tab, inactive ones hidden */}
          <div className="w-full xl:w-7/12">
            {TABS.map((x) => (
              <motion.div
                key={x.id}
                role="tabpanel"
                id={`panel-${x.id}`}
                aria-labelledby={`tab-${x.id}`}
                hidden={x.id !== active}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-100px' }}
                variants={staggerContainer}
                className="grid w-full gap-3 sm:gap-4 md:grid-cols-2 md:gap-6"
              >
                {x.routes.map((r) => (
                  <motion.div
                    key={r.from + r.to}
                    variants={scaleIn}
                    whileHover={{ scale: 1.02, y: -5 }}
                    className="grid w-full"
                  >
                    <RouteCard route={r} locale={locale} t={t} />
                  </motion.div>
                ))}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
