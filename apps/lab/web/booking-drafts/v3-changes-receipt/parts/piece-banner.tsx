import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Bookmark, CalendarDays, PlaneLanding, PlaneTakeoff, Search, X } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { RUH_IST, day, money } from './data';
import { ResultsScene } from './results-scene';
import { SiteHeader } from './site';
import { CARD, TEXT_ACTION } from './ui';

export type BannerPlace = 'home' | 'results';

/**
 * Piece 7: the reminder. Home: a glass row under the search form, like Recent searches. Results: a card row above
 * the list that names the flight when the route is the same. Hiding it keeps the booking saved.
 */
export function BannerPiece({
  place,
  guest,
  onContinue,
  onViewAll,
  onSignIn,
}: {
  place: BannerPlace;
  guest: boolean;
  onContinue: () => void;
  onViewAll: () => void;
  onSignIn: () => void;
}) {
  const [hidden, setHidden] = useState(false);
  const props = { guest, hidden, onHide: () => setHidden(true), onUndo: () => setHidden(false), onContinue, onViewAll, onSignIn };
  if (place === 'results') return <ResultsScene top={<ReminderRow {...props} tone="card" />} />;
  return <HomeScene reminder={<ReminderRow {...props} tone="glass" />} />;
}

interface ReminderProps {
  tone: 'glass' | 'card';
  guest: boolean;
  hidden: boolean;
  onHide: () => void;
  onUndo: () => void;
  onContinue: () => void;
  onViewAll: () => void;
  onSignIn: () => void;
}

function ReminderRow({ tone, guest, hidden, onHide, onUndo, onContinue, onViewAll, onSignIn }: ReminderProps) {
  const t = useT(messages);
  const locale = useLocale();
  const reduce = useReducedMotion();
  const glass = tone === 'glass';
  const b = RUH_IST;
  const meta = t.banner.meta(day(b.date, locale), t.card.adults(b.adults), t.card.steps[b.stepReached]);
  const link = cn('cursor-pointer text-xs font-bold hover:underline', glass ? 'text-white' : 'text-secondary dark:text-action-ink');

  return (
    <section aria-labelledby={`reminder-${tone}`} className={glass ? 'mt-5' : undefined}>
      {glass && (
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 id={`reminder-${tone}`} className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-white/80">
            <Bookmark className="size-3.5" aria-hidden />
            {guest ? t.banner.headingDevice : t.banner.heading}
          </h3>
          {!guest && !hidden && (
            <button type="button" onClick={onViewAll} className={link}>
              {t.banner.viewAll(2)}
            </button>
          )}
        </div>
      )}
      <AnimatePresence mode="wait" initial={false}>
        {hidden ? (
          <motion.p
            key="hidden"
            role="status"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className={cn(
              'flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-dashed px-4 py-2.5 text-xs font-semibold',
              glass ? 'border-white/25 text-white/80' : 'border-border text-ink-muted',
            )}
          >
            {t.banner.hidden}
            <button type="button" onClick={onUndo} className={cn(link, 'min-h-8')}>
              {t.banner.undo}
            </button>
          </motion.p>
        ) : (
          <motion.div
            key="row"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.12 } }}
            className={cn(
              'flex items-start gap-3 rounded-2xl border p-3 sm:items-center sm:p-4',
              glass ? 'border-white/15 bg-white/10' : CARD,
            )}
          >
            {!glass && (
              <span className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary sm:flex">
                <Bookmark className="size-5" aria-hidden />
              </span>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p id={glass ? undefined : `reminder-${tone}`} className={cn('text-sm font-bold', glass ? 'text-white' : 'text-foreground')}>
                  {glass ? (
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      {b.from.city[locale]}
                      <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
                      {b.to.city[locale]}
                    </span>
                  ) : (
                    t.banner.sameRoute(`${b.airline[locale]} ${b.flight}`, b.depTime)
                  )}
                </p>
                <p className={cn('mt-0.5 text-xs font-medium', glass ? 'text-white/75' : 'text-ink-muted')}>{meta}</p>
                <p className={cn('mt-0.5 text-xs font-medium', glass ? 'text-white/75' : 'text-ink-muted')}>
                  {t.banner.price(money(b.seenTotal, locale))}
                </p>
              </div>
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center self-start rounded-md bg-secondary px-5 text-sm font-bold text-white shadow-sm transition hover:bg-secondary/85 focus-visible:ring-4 focus-visible:ring-secondary/40 focus-visible:outline-none sm:self-auto"
              >
                {t.banner.continue}
              </button>
            </div>
            <button
              type="button"
              onClick={onHide}
              aria-label={t.banner.hide}
              title={t.banner.hide}
              className={cn(
                '-m-1 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors',
                glass ? 'text-white/70 hover:bg-white/10 hover:text-white' : 'text-ink-subtle hover:bg-surface-3 hover:text-ink',
              )}
            >
              <X className="size-4" aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {!hidden && (
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          {guest ? (
            <button type="button" onClick={onSignIn} className={link}>
              {t.banner.signIn}
            </button>
          ) : (
            !glass && (
              <button type="button" onClick={onViewAll} className={link}>
                {t.banner.viewAll(2)}
              </button>
            )
          )}
        </div>
      )}
    </section>
  );
}

/** Home hero, simplified: navy surface (no photo, no gradient), hero line, glass search panel. */
function HomeScene({ reminder }: { reminder: ReactNode }) {
  const t = useT(messages);
  const fields = [
    { icon: PlaneTakeoff, label: t.banner.from, value: 'RUH' },
    { icon: PlaneLanding, label: t.banner.to, value: t.banner.to },
    { icon: CalendarDays, label: t.banner.when, value: '—' },
  ];
  return (
    <div className="min-h-[60rem] bg-surface-brand-deep pb-16 dark:bg-surface-inverse">
      <SiteHeader active={-1} />
      <div className="container mx-auto grid items-start gap-10 px-4 pt-10 lg:grid-cols-[1fr_440px] lg:pt-16">
        <div className="lg:pt-24">
          <h1 className="text-4xl font-bold tracking-tight text-on-brand sm:text-6xl">{t.banner.heroLine}</h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-on-brand-muted sm:text-lg">{t.banner.heroText}</p>
        </div>
        <div className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-md sm:p-7">
          <h2 className="text-xl font-bold text-white">{t.banner.homeTitle}</h2>
          <p className="mt-1 text-sm text-white/75">{t.banner.homeText}</p>
          <div className="mt-4 flex gap-2">
            {t.banner.tabs.map((label, index) => (
              <span
                key={label}
                className={cn(
                  'flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold',
                  index === 0 ? 'border-white bg-white text-brand-ink dark:text-[#1e2a5a]' : 'border-white/30 text-white',
                )}
              >
                <span className={cn('size-1.5 rounded-full', index === 0 ? 'bg-secondary' : 'bg-white/50')} />
                {label}
              </span>
            ))}
          </div>
          <div className="mt-4 space-y-3">
            {fields.map((field) => (
              <div key={field.label} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5">
                <span className="flex items-center gap-1.5 text-xs text-white/65">
                  <field.icon className="size-3.5 rtl:-scale-x-100" aria-hidden />
                  {field.label}
                </span>
                <span className="mt-0.5 block text-sm font-bold text-white">{field.value}</span>
              </div>
            ))}
          </div>
          <span className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-secondary text-base font-bold text-white">
            <Search className="size-4" aria-hidden />
            {t.banner.search}
          </span>
          {reminder}
        </div>
      </div>
    </div>
  );
}
