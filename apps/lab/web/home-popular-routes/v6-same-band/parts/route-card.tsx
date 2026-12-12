/**
 * The current DestinationCard (F:/Goteav/web/src/features/destinations/destination-card.tsx), same markup, classes
 * and motion. Only the content changes: the place name becomes the route ("Riyadh → Cairo") and the gold duration
 * pill becomes the gold price pill ("from 1,240 SAR"); the "soon" badge's spot holds the date the price was seen.
 * No fare: no pill, no date, nothing else moves. The name wraps instead of being truncated.
 */
import { MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { labLink } from '../../routes-data';
import { amountText, cityName, PHOTOS, routeHref, seenDate, type Locale, type Route } from './data';

type Strings = { to: string; from: string; seen: string };

function RouteName({ route, locale, t }: { route: Route; locale: Locale; t: Strings }) {
  return (
    <>
      {cityName(locale, route.from)}
      <span aria-hidden> {locale === 'ar' ? '←' : '→'} </span>
      <span className="sr-only"> {t.to} </span>
      {cityName(locale, route.to)}
    </>
  );
}

function Price({ route, t }: { route: Route; t: Strings }) {
  if (!route.fare) return null;
  return (
    <>
      {t.from}{' '}
      <bdi dir="ltr">
        {amountText(route.fare.amount)} {route.fare.cur}
      </bdi>
    </>
  );
}

export function RouteCard({ route, locale, t }: { route: Route; locale: Locale; t: Strings }) {
  const photo = PHOTOS[route.to];
  const fare = route.fare;
  const seen = fare ? `${t.seen} ${seenDate(locale, fare.seen)}` : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: [0.25, 1, 0.5, 1] }}
      className="group relative h-[320px] overflow-hidden rounded-3xl shadow-lg"
    >
      <a
        href={routeHref(locale, route)}
        onClick={labLink}
        className="block h-full w-full cursor-pointer rounded-3xl outline-none after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-3xl after:ring-white after:ring-inset focus-visible:after:ring-4"
      >
        {/* Background image, or a neutral dark placeholder while the city has no photo */}
        {photo ? (
          <img
            src={photo}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div aria-hidden className="absolute inset-0 bg-neutral-800 dark:bg-neutral-900" />
        )}

        {/* Normal state scrim (the hover panel replaces it on large screens) */}
        <div
          aria-hidden
          className="photo-scrim absolute inset-x-0 bottom-0 h-1/2 transition-opacity duration-300 lg:group-hover:opacity-0"
        />

        {/* Desktop-only resting state (2xl): pin + route */}
        <div className="absolute start-6 end-6 bottom-6 hidden transition-opacity duration-300 group-hover:opacity-0 2xl:block">
          <div className="flex items-center gap-2 text-white/90">
            <MapPin aria-hidden className="size-5 shrink-0" />
            <span className="text-xl font-bold ltr:uppercase">
              <RouteName route={route} locale={locale} t={t} />
            </span>
          </div>
        </div>

        {/* Phone and tablet glass panel (always visible below 2xl) */}
        <div className="absolute inset-x-3 bottom-3 flex flex-col rounded-2xl border border-white/20 bg-black/40 p-4 shadow-xl backdrop-blur-md sm:inset-x-4 sm:bottom-4 2xl:hidden dark:bg-black/60">
          {fare && (
            <div className="bg-highlight text-2xs text-highlight-foreground absolute top-0 -translate-y-1/2 rounded-full px-3 py-1 font-bold ltr:end-4 rtl:start-4">
              <Price route={route} t={t} />
            </div>
          )}

          <div className="mb-3 flex items-start justify-between gap-3 pt-1">
            <div className="flex min-w-0 items-start gap-1.5 text-white">
              <MapPin aria-hidden className="mt-1 size-4 shrink-0 sm:mt-1.5" />
              <span className="text-base font-bold sm:text-lg ltr:uppercase">
                <RouteName route={route} locale={locale} t={t} />
              </span>
            </div>
            {seen && <span className="mt-1 shrink-0 text-xs font-medium text-white/80 sm:mt-1.5">{seen}</span>}
          </div>
        </div>

        {/* Desktop-only hover overlay (lg+), as today */}
        <div
          aria-hidden
          className="dark:bg-primary/90 absolute inset-6 hidden flex-col justify-between rounded-lg bg-black/30 p-6 opacity-0 backdrop-blur-xs transition duration-300 group-hover:opacity-100 lg:flex"
        >
          <div className="flex translate-y-4 items-start justify-between gap-3 transition-transform delay-100 duration-500 group-hover:translate-y-0">
            {fare ? (
              <div className="bg-highlight text-highlight-foreground flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold">
                <Price route={route} t={t} />
              </div>
            ) : (
              <span />
            )}
            {seen && <span className="pt-1.5 text-xs font-medium text-white/80">{seen}</span>}
          </div>

          <div className="translate-y-4 transition-transform delay-300 duration-500 group-hover:translate-y-0">
            <div className="mb-4 flex items-center gap-2 text-white">
              <span className="text-2xl font-bold ltr:uppercase">
                <RouteName route={route} locale={locale} t={t} />
              </span>
              <MapPin className="size-6 shrink-0" />
            </div>
          </div>
        </div>
      </a>
    </motion.div>
  );
}
