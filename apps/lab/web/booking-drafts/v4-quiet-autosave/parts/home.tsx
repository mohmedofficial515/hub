/**
 * Home hero with the glass search panel (home/pill-search-bar.tsx) and, under the form, the reminder of the newest
 * saved booking, styled like the RecentSearches glass rows next to it.
 */
import type { ReactNode } from 'react';
import { Bookmark, CalendarDays, History, MapPin, Plane, Search, Users, X } from 'lucide-react';
import { cn } from '@lab/utils';
import { DRAFT, cityRoute, day, fill, money, useText } from './data';
import { SiteHeader } from './site';

function GlassField({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-md">
      <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-white/70">
        <Icon className="size-3.5" aria-hidden />
        {label}
      </span>
      <span className="mt-1 block text-sm font-medium text-white">{value}</span>
    </div>
  );
}

export interface BannerProps {
  variant: 'one' | 'many' | 'guest';
  onContinue?: () => void;
  onHide: () => void;
}

/** The reminder: route, date, travellers, where they stopped, the last price (not held); Continue and hide. */
export function HomeBanner({ variant, onHide }: BannerProps) {
  const { t, lang } = useText();
  const route = cityRoute(DRAFT.from, DRAFT.to, lang);
  return (
    <section aria-labelledby="unfinished-title" className="mt-5 w-full px-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 id="unfinished-title" className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-white/80">
          <Bookmark className="size-3.5" aria-hidden />
          {t.home.bannerTitle}
        </h3>
        {variant === 'many' && <span className="text-xs font-bold text-white hover:underline">{fill(t.home.viewAll, { n: 2 })}</span>}
        {variant === 'guest' && <span className="text-xs font-medium text-white/60">{t.home.deviceOnly}</span>}
      </div>
      <div className="flex items-stretch gap-1 rounded-2xl border border-white/25 bg-white/15">
        <div className="min-w-0 grow basis-0 px-3 py-2.5 text-start">
          <span className="block text-sm font-bold text-white">
            <span className="sr-only">{t.home.unfinished}: </span>
            {route}
          </span>
          <span className="mt-0.5 block text-xs font-medium text-white/75">
            {fill(t.home.line, { date: day(DRAFT.departs, lang), step: t.co.nav[DRAFT.stepReached].label })}
          </span>
          <span className="mt-0.5 block text-xs font-medium text-white/75">
            {fill(t.home.price, { price: money(DRAFT.seenTotal, lang) })}
          </span>
          {variant === 'guest' && (
            <span className="mt-1 block text-xs font-medium text-white/75">
              {t.home.guestLine} <span className="font-bold text-white underline underline-offset-2">{t.home.signIn}</span>
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center">
          <button type="button" className="bg-action hover:bg-action-hover h-11 cursor-pointer rounded-md px-4 text-sm font-bold text-white outline-none focus-visible:ring-4 focus-visible:ring-white/40">
            {t.home.continue}
          </button>
        </div>
        <button
          type="button"
          onClick={onHide}
          aria-label={t.home.hide}
          title={t.home.hide}
          className="flex w-11 shrink-0 cursor-pointer items-center justify-center rounded-e-2xl text-white/70 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </section>
  );
}

function RecentRows() {
  const { t, lang } = useText();
  const rows = [
    { route: cityRoute('RUH', 'DXB', lang), line: `${day('2027-02-12', lang)} · ${t.acc.pax1}`, price: money(640, lang) },
    { route: cityRoute('JED', 'CAI', lang), line: `${day('2027-01-15', lang)} · ${t.acc.pax1}`, price: money(1050, lang) },
  ];
  return (
    <section className="mt-4 w-full px-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-white/80">
          <History className="size-3.5" aria-hidden />
          {t.home.recentTitle}
        </h3>
        <span className="text-xs font-bold text-white">{t.home.seeAll}</span>
      </div>
      <ul className="flex flex-col gap-1.5">
        {rows.map((row) => (
          <li key={row.route} className="flex items-stretch gap-1 rounded-2xl border border-white/15 bg-white/10">
            <span className="min-w-0 grow basis-0 px-3 py-2 text-start">
              <span className="block text-sm font-bold text-white">{row.route}</span>
              <span className="mt-0.5 block text-xs font-medium text-white/70">{row.line}</span>
              <bdi dir="ltr" className="mt-1 block text-xs font-bold text-white">{row.price}</bdi>
            </span>
            <span className="flex w-9 shrink-0 items-center justify-center text-white/60">
              <X className="size-4" aria-hidden />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HomeHero({ banner, signedIn = true }: { banner: ReactNode; signedIn?: boolean }) {
  const { t, lang } = useText();
  return (
    <div className="bg-background min-h-screen">
      <div className="bg-surface-brand-deep pb-16">
        <SiteHeader signedIn={signedIn} active={-1} />
        <div className="container mx-auto flex flex-col-reverse gap-10 px-4 pt-8 lg:flex-row lg:items-center lg:pt-14">
          <div className="flex-1 text-white">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">{t.home.title}</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/85">{t.home.text}</p>
          </div>
          <div className="relative z-20 w-full shrink-0 lg:w-[420px] 2xl:w-[460px]">
            <div className="relative flex flex-col overflow-hidden rounded-3xl border border-white/20 bg-black/10 p-6 backdrop-blur-2xl lg:p-8">
              <h2 className="mb-3 text-lg font-bold tracking-wide text-white">{t.home.whereTitle}</h2>
              <p className="text-sm leading-relaxed font-medium text-white/80">{t.home.whereText}</p>
              <div className="mb-2 flex justify-center gap-3 py-4 pb-1">
                {t.home.tabs.map((tab, index) => (
                  <span
                    key={tab}
                    className={cn(
                      'flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold',
                      index === 0 ? 'text-foreground bg-white shadow-md dark:bg-secondary dark:text-white' : 'border border-white/40 text-white',
                    )}
                  >
                    <span className={cn('h-1.5 w-1.5 rounded-full', index === 0 ? 'bg-secondary dark:bg-white' : 'border border-white/60')} />
                    {tab}
                  </span>
                ))}
              </div>
              <div className="flex flex-col gap-3 px-3">
                <GlassField icon={Plane} label={`${t.home.from} · ${t.home.to}`} value={cityRoute('RUH', 'IST', lang)} />
                <GlassField icon={CalendarDays} label={t.home.dates} value={day('2027-01-20', lang)} />
                <GlassField icon={Users} label={t.home.travellers} value={t.acc.pax2} />
                <span className="bg-action mt-1 flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-bold text-white shadow-md">
                  <Search className="size-4" aria-hidden />
                  {t.home.search}
                </span>
              </div>
              {banner}
              <RecentRows />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
