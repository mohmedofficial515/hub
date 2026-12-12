/**
 * The navy block: breadcrumbs, the H1 (airline + number + route) and the "departure board" row. The board is the
 * signature: departure and arrival read like an airport screen (big local times, IATA codes), joined by one gold
 * hairline that draws once. Everything it shows is text, so a crawler and a screen reader get the same page.
 */
import { motion, useReducedMotion } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import type { FlightData } from '../../_shared/data';
import { fill } from '../../_shared/strings';
import { Breadcrumbs, duration, Ltr, Monogram, SiteHeader } from '../../_shared/ui';
import { messages, type Messages } from '../i18n';

function End({ f, side, t }: { f: FlightData; side: 'from' | 'to'; t: Messages }) {
  const l = useLocale();
  const a = side === 'from' ? f.origin : f.destination;
  const time = side === 'from' ? f.dep : f.arr;
  return (
    <div className={cn('min-w-0', side === 'to' && 'text-end')}>
      <p className="text-sm font-semibold text-(--on-brand-muted)">{side === 'from' ? t.departs : t.arrives}</p>
      <p className="mt-1 text-4xl leading-none font-bold sm:text-6xl">
        <Ltr>{time}</Ltr>
        {side === 'to' && f.arrDayOffset > 0 && (
          <sup className="ms-1 align-super text-sm font-semibold text-(--highlight)">{fill(t.dayOffset, { n: f.arrDayOffset })}</sup>
        )}
      </p>
      <p className="mt-2 text-lg font-bold sm:text-xl">
        <Ltr className="text-(--highlight)">{a.code}</Ltr> <span className="font-semibold">{a.city[l]}</span>
      </p>
      <p className="text-sm text-(--on-brand-muted)">
        {a.name[l]}
        {' · '}
        {a.terminal ? fill(t.terminalN, { n: a.terminal }) : <span>{t.terminal}: {t.notPublished}</span>}
      </p>
    </div>
  );
}

export function Hero({ f, crumbs, title, sub }: { f: FlightData; crumbs: { label: string; href: string }[]; title: string; sub: string }) {
  const t = useT(messages);
  const l = useLocale();
  const reduce = useReducedMotion();
  return (
    <div className="bg-(--surface-brand) text-(--on-brand)">
      <SiteHeader t={t.header} />
      <div className="mx-auto w-full max-w-[80rem] px-4 pt-1 pb-8 sm:px-6 sm:pb-12 lg:px-8">
        <Breadcrumbs items={crumbs} label={t.crumbsAria} onBrand />
        <div className="mt-2 flex items-center gap-3">
          <Monogram code={f.airlineCode} onBrand />
          <p className="font-semibold text-(--on-brand-muted)">{f.airline[l]}</p>
        </div>
        <h1 className="mt-3 max-w-3xl text-2xl leading-tight font-bold sm:text-4xl">{title}</h1>
        <p className="mt-1 text-sm text-(--on-brand-muted)">{sub}</p>

        <div
          role="group"
          aria-label={fill(t.routeAria, { from: f.origin.city[l], to: f.destination.city[l] })}
          className="mt-8 grid grid-cols-[1fr_auto_1fr] items-start gap-x-3 sm:gap-x-8"
        >
          <End f={f} side="from" t={t} />
          <div className="flex w-20 flex-col items-center pt-9 sm:w-56 sm:pt-12 lg:w-72">
            <div className="relative h-px w-full bg-(--line-on-brand)" aria-hidden>
              <motion.span
                className="absolute inset-0 origin-[left_center] bg-(--highlight) rtl:origin-[right_center]"
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
              />
              <span className="absolute start-0 top-1/2 size-2 -translate-y-1/2 rounded-full bg-(--highlight)" />
              <span className="absolute end-0 top-1/2 size-2 -translate-y-1/2 rounded-full bg-(--highlight)" />
            </div>
            <p className="mt-2 text-center text-sm font-semibold">{duration(f.durationMin, t)}</p>
            <p className="text-center text-xs text-(--on-brand-muted)">{f.stops === 0 ? t.nonstop : fill(t.stops, { n: f.stops })}</p>
          </div>
          <End f={f} side="to" t={t} />
        </div>
        <p className="mt-6 text-xs text-(--on-brand-muted)">{t.local}</p>
      </div>
    </div>
  );
}
