/**
 * One route card: the destination's own photo (or a tonal placeholder with its airport code), the route in text
 * ("Riyadh -> Cairo"), the airport codes as small real text and, only when there is a fresh fare, its price with the
 * currency code and the date it was seen. The whole card is one visible link. The price line is the last line of a
 * panel pinned to the bottom, so its presence or absence moves nothing else.
 */
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@lab/utils';
import { labLink } from '../../routes-data';
import { amountText, cityName, PHOTOS, routeHref, seenDate, type Locale, type Route } from './data';

type Strings = { to: string; from: string; seen: string };

export const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-(--surface-brand)';

export function RouteCard({ route, locale, t }: { route: Route; locale: Locale; t: Strings }) {
  const a = cityName(locale, route.from);
  const b = cityName(locale, route.to);
  const photo = PHOTOS[route.to];
  const fare = route.fare;

  return (
    <motion.li
      variants={{ hide: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.25, 1, 0.5, 1] } } }}
      whileHover={{ y: -5 }}
      className="grid"
    >
      <a
        href={routeHref(locale, route)}
        onClick={labLink}
        className={cn(
          'group relative block h-56 overflow-hidden rounded-3xl bg-(--surface-brand) sm:h-[17.5rem] xl:h-80',
          focusRing,
        )}
      >
        {photo ? (
          <img
            src={photo}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          // Tonal placeholder: no photo of this city is available yet. The big code is decoration; the code is real text below.
          <div aria-hidden className="absolute inset-0 grid place-items-center bg-(--navy-700) dark:bg-(--navy-800)">
            <span dir="ltr" className="-mt-10 text-8xl leading-none font-black tracking-widest text-white/15 select-none">
              {route.to}
            </span>
          </div>
        )}

        <div aria-hidden className="photo-scrim absolute inset-x-0 bottom-0 h-3/4" />

        <span
          dir="ltr"
          aria-hidden
          className="absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[rgb(var(--scrim)/0.7)] px-3 py-1 text-xs font-bold tracking-wider text-white backdrop-blur-sm"
        >
          {route.from}
          <ArrowRight className="size-3" strokeWidth={2.5} />
          {route.to}
        </span>

        <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl border border-white/20 bg-[rgb(var(--scrim)/0.78)] p-4 backdrop-blur-md sm:inset-x-4 sm:bottom-4">
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2 text-lg leading-tight font-bold text-white sm:text-xl">
              <span>{a}</span>
              <ArrowRight aria-hidden className="size-4 shrink-0 text-(--highlight) rtl:-scale-x-100" strokeWidth={2.5} />
              <span className="sr-only">{t.to}</span>
              <span>{b}</span>
            </p>
            {fare && (
              <p className="mt-1 text-sm text-white/90">
                {t.from}{' '}
                <bdi dir="ltr" className="font-bold text-white">
                  {amountText(fare.amount)} {fare.cur}
                </bdi>
                <span aria-hidden> · </span>
                <span className="sr-only">, </span>
                {t.seen} {seenDate(locale, fare.seen)}
              </p>
            )}
          </div>
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-full border border-white/30 text-white transition-colors group-hover:border-transparent group-hover:bg-action"
          >
            <ArrowRight className="size-4 rtl:-scale-x-100" strokeWidth={2.25} />
          </span>
        </div>
      </a>
    </motion.li>
  );
}

/** A second-level route: a short chip under the cards. */
export function RouteChip({ route, locale, t }: { route: Route; locale: Locale; t: Pick<Strings, 'to'> }) {
  return (
    <li>
      <a
        href={routeHref(locale, route)}
        onClick={labLink}
        className={cn(
          'inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-[rgb(var(--scrim)/0.7)] px-4 text-base font-semibold text-white backdrop-blur-sm transition-colors hover:bg-[rgb(var(--scrim)/0.9)]',
          focusRing,
        )}
      >
        {cityName(locale, route.from)}
        <ArrowRight aria-hidden className="size-4 shrink-0 text-(--highlight) rtl:-scale-x-100" strokeWidth={2.5} />
        <span className="sr-only">{t.to}</span>
        {cityName(locale, route.to)}
      </a>
    </li>
  );
}
