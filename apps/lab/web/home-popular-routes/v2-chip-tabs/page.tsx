/**
 * v2-chip-tabs: "Popular flights" as four country tabs over a wrap of route chips. Every chip is a plain link to the
 * route's own page; the visible text is the whole content, nothing is hidden. The "lowest fare seen" line is an
 * optional switch (off by default) and always carries the date it was seen. Flat: hairlines, no shadow, no gradient.
 */
import './tokens.css';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, MotionConfig } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { cityName, labLink, PriceSwitch, priceParts, routeHref, TABS, useRovingTabs } from '../routes-data';
import { messages } from './i18n';

export default function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="gv-home min-h-dvh overflow-x-clip">
        <PopularRoutes />
      </div>
    </MotionConfig>
  );
}

const ring =
  'outline-none focus-visible:ring-2 focus-visible:ring-(--brand) focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)';

function PopularRoutes() {
  const t = useT(messages);
  const locale = useLocale();
  const [active, setActive] = useState(TABS[0].id);
  const [prices, setPrices] = useState(false);
  const { refs, onKeyDown } = useRovingTabs(TABS.map((x) => x.id), active, setActive);
  const tab = TABS.find((x) => x.id === active)!;

  return (
    <section aria-labelledby="routes-title" className="mx-auto w-full max-w-[80rem] px-4 py-14 sm:px-6 md:py-20 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-(--action-text)">{t.eyebrow}</p>
        <h2 id="routes-title" className="mt-2 text-3xl leading-tight font-bold text-balance text-(--brand-ink) md:text-4xl">
          {t.title}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-(--ink) md:text-lg">{t.lead}</p>
      </div>

      <div className="mt-8 flex flex-col gap-4 md:mt-10 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label={t.tabsLabel}
          onKeyDown={onKeyDown}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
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
                  'flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-5 text-base font-semibold whitespace-nowrap transition-colors',
                  ring,
                  on
                    ? 'border-(--brand) bg-(--brand) text-(--brand-foreground)'
                    : 'border-(--border-strong) bg-transparent text-(--ink) hover:bg-(--brand-soft)',
                )}
              >
                {x.name[locale]}
                <span className={cn('tnum text-sm font-medium', on ? 'opacity-80' : 'text-(--ink-muted)')}>{x.routes.length}</span>
              </button>
            );
          })}
        </div>
        <PriceSwitch on={prices} setOn={setPrices} label={t.priceSwitch} />
      </div>

      <div id="routes-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="mt-6">
        <motion.ul
          key={active}
          initial="hide"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.035 } } }}
          className="flex flex-wrap gap-3"
        >
          {tab.routes.map((r) => {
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
                    'group flex min-h-12 flex-col justify-center rounded-2xl border border-(--line) bg-(--card) px-5 py-2.5 transition-colors hover:border-(--border-strong) hover:bg-(--brand-soft)',
                    ring,
                  )}
                >
                  <span className="flex items-center gap-2.5 text-lg font-bold text-(--brand-ink)">
                    {a}
                    <ArrowRight aria-hidden className="size-4 shrink-0 text-(--action-text) rtl:-scale-x-100" strokeWidth={2.25} />
                    {b}
                  </span>
                  {prices && (
                    <span className="mt-0.5 text-sm text-(--ink-muted)">
                      {pr.from} <bdi className="tnum font-semibold text-(--ink)">{pr.amount} {pr.cur}</bdi> · {pr.seen}
                    </span>
                  )}
                </a>
              </motion.li>
            );
          })}
        </motion.ul>
        {prices && <p className="mt-5 max-w-2xl text-sm leading-relaxed text-(--ink-muted)">{t.priceNote}</p>}
        <a href="#search" onClick={labLink} className={cn('mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg text-base font-semibold text-(--action-text) hover:underline', ring)}>
          {t.searchOther}
          <ArrowRight aria-hidden className="size-4 rtl:-scale-x-100" strokeWidth={2.25} />
        </a>
      </div>
    </section>
  );
}
