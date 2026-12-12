import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bookmark,
  CalendarClock,
  Clock,
  FileText,
  History,
  Plane,
  Search,
  Settings,
  Users,
  Wallet,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { CAI_JED, RUH_IST, day, money, type SavedBooking } from './data';
import { SavedBookingCard, type CardPrice } from './saved-booking-card';
import { HeroBand } from './site';
import { CARD, Money, StatusPill, TEXT_ACTION, type PillTone } from './ui';

export type CardState = 'valid' | 'price' | 'gone' | 'expiring';

/** Piece 6: "Unfinished bookings" as a section above the My trips tabs (not a tab), with the same card. */
export function AccountPiece({ cardState, onContinue, onSearchAgain }: { cardState: CardState; onContinue: () => void; onSearchAgain: () => void }) {
  const t = useT(messages);
  const reduce = useReducedMotion();
  const [deleted, setDeleted] = useState<string[]>([]);
  const menuIcons: LucideIcon[] = [FileText, Wallet, Users, History, Settings];
  const items: Array<{ booking: SavedBooking; state: CardState }> = [
    { booking: cardState === 'expiring' ? { ...RUH_IST, savedAt: '2026-11-02', expiresAt: '2026-12-02' } : RUH_IST, state: cardState },
    { booking: CAI_JED, state: 'valid' },
  ];
  const left = items.filter((item) => !deleted.includes(item.booking.id)).length;

  return (
    <div className="min-h-[60rem] bg-background pb-12 text-foreground">
      <HeroBand title={t.account.greeting} className="pb-24" />
      <div className="relative z-10 container mx-auto -mt-16 grid gap-6 px-4 lg:grid-cols-[240px_1fr]">
        <nav className={cn(CARD, 'hidden h-fit p-2 lg:block')}>
          {t.account.menu.map((label, index) => {
            const Icon = menuIcons[index];
            return (
              <span
                key={label}
                aria-current={index === 0 ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold',
                  index === 0 ? 'bg-secondary/10 text-secondary dark:text-action-ink' : 'text-ink',
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </span>
            );
          })}
        </nav>

        <div className="min-w-0 space-y-6">
          {/* Unfinished bookings: above the tabs, hidden when empty. */}
          <section aria-labelledby="unfinished-title" className={cn(CARD, 'p-5 md:rounded-3xl md:p-8')}>
            <div className="mb-5 flex items-start gap-3 border-b border-border pb-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary/10 text-secondary shadow-xs">
                <Bookmark className="size-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 id="unfinished-title" className="text-lg font-bold tracking-tight text-brand-ink md:text-2xl">
                    {t.account.title}
                  </h2>
                  <span className="rounded-full bg-brand/5 px-2.5 py-0.5 text-xs font-bold text-brand-ink tabular-nums">{t.account.of(left)}</span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-ink-muted">{t.account.sub}</p>
              </div>
            </div>
            <ul className="space-y-4">
              {items.map(({ booking, state }) => (
                <li key={booking.id}>
                  <AnimatePresence mode="wait" initial={false}>
                    {deleted.includes(booking.id) ? (
                      <motion.div
                        key="undo"
                        initial={reduce ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-border px-4 py-2"
                        role="status"
                      >
                        <span className="text-sm font-semibold text-ink-muted">{t.account.deleted}</span>
                        <button type="button" onClick={() => setDeleted((ids) => ids.filter((id) => id !== booking.id))} className={TEXT_ACTION}>
                          {t.account.undo}
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div key="card" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.12 } }}>
                        <DraftCard
                          booking={booking}
                          state={state}
                          onContinue={onContinue}
                          onSearchAgain={onSearchAgain}
                          onDelete={() => setDeleted((ids) => [...ids, booking.id])}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              ))}
            </ul>
          </section>

          <MyTrips />
        </div>
      </div>
    </div>
  );
}

function DraftCard({
  booking,
  state,
  onContinue,
  onSearchAgain,
  onDelete,
}: {
  booking: SavedBooking;
  state: CardState;
  onContinue: () => void;
  onSearchAgain: () => void;
  onDelete: () => void;
}) {
  const t = useT(messages);
  const locale = useLocale();
  const status: Record<CardState, [PillTone, string]> = {
    valid: ['success', t.card.status.ready],
    price: ['warning', t.card.status.priceUp(money(70, locale))],
    gone: ['danger', t.card.status.gone],
    expiring: ['warning', t.card.status.expiring],
  };
  const price: CardPrice = state === 'price' ? { kind: 'changed', after: 1310 } : state === 'gone' ? { kind: 'none' } : { kind: 'seen' };
  const ago = booking.id === CAI_JED.id ? t.card.ago.yesterday : state === 'expiring' ? t.card.ago.monthAgo : t.card.ago.fourDays;
  const until = day(booking.expiresAt, locale, false);
  const route = `${booking.from.code} – ${booking.to.code}`;
  const [tone, label] = status[state];

  return (
    <SavedBookingCard
      booking={booking}
      muted={state === 'gone'}
      price={price}
      status={<StatusPill tone={tone}>{label}</StatusPill>}
      savedLine={`${t.card.saved(ago)} · ${state === 'expiring' ? t.card.removedOn(until) : t.card.keptUntil(until)}`}
      actions={
        <span className="flex items-center gap-1">
          <button
            type="button"
            onClick={onDelete}
            aria-label={t.card.deleteAria(route)}
            className={cn(TEXT_ACTION, 'text-ink-muted hover:bg-surface-3 hover:text-danger-ink dark:text-ink-muted')}
          >
            {t.card.delete}
          </button>
          {state === 'gone' ? (
            <button
              type="button"
              onClick={onSearchAgain}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-secondary/40 px-4 text-sm font-bold text-secondary transition hover:bg-secondary/5 focus-visible:ring-4 focus-visible:ring-secondary/30 focus-visible:outline-none dark:text-action-ink"
            >
              {t.card.searchAgain}
            </button>
          ) : (
            <button
              type="button"
              onClick={onContinue}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-secondary px-4 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-secondary/30 focus-visible:outline-none"
            >
              {t.card.continue}
            </button>
          )}
        </span>
      }
    />
  );
}

/** The existing My trips card (transactions-settings.tsx), unchanged, under the new section. */
function MyTrips() {
  const t = useT(messages);
  const locale = useLocale();
  const tabIcons: LucideIcon[] = [CalendarClock, Clock, History, XCircle];
  return (
    <section className={cn(CARD, 'p-5 md:rounded-3xl md:p-8')}>
      <div className="mb-6 flex flex-col gap-5 border-b border-border pb-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary/10 text-secondary shadow-xs">
              <FileText className="size-5" aria-hidden />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-brand-ink md:text-2xl">{t.account.tripsTitle}</h2>
                <span className="rounded-full bg-brand/5 px-2.5 py-0.5 text-xs font-bold text-brand-ink tabular-nums">4</span>
              </div>
              <p className="text-xs font-medium text-ink-muted">{t.account.tripsSub}</p>
            </div>
          </div>
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-ink-subtle" aria-hidden />
            <span className="block w-full rounded-md border border-border bg-surface-2/70 py-2 ps-10 pe-3 text-sm font-medium text-ink-subtle">
              {t.account.searchTrips}
            </span>
          </div>
        </div>
        <div role="tablist" className="no-scrollbar flex w-full overflow-x-auto rounded-md border border-border/90 bg-surface-3/90 p-1.5 shadow-xs">
          {t.account.tabs.map((label, index) => {
            const Icon = tabIcons[index];
            const active = index === 0;
            return (
              <span
                key={label}
                role="tab"
                aria-selected={active}
                className={cn(
                  'relative flex min-w-[110px] flex-1 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-bold',
                  active ? 'bg-white text-foreground shadow-xs ring-1 ring-border/80 dark:bg-slate-700' : 'text-ink',
                )}
              >
                <Icon className={cn('size-4 shrink-0', active ? 'text-highlight' : 'text-ink-muted')} aria-hidden />
                <span className="truncate">{label}</span>
                {active && <span aria-hidden className="absolute inset-x-0 bottom-1 mx-auto h-[3px] w-9 rounded-full bg-highlight" />}
              </span>
            );
          })}
        </div>
      </div>
      <div className="overflow-hidden rounded-3xl border border-border/70 bg-background">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 sm:px-6">
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground shadow-sm">
              <Plane className="size-4 rtl:-scale-x-100" aria-hidden />
            </span>
            <span className="truncate text-sm font-bold text-ink">{t.account.tripLabel}</span>
          </span>
          <StatusPill tone="success">{t.account.confirmed}</StatusPill>
        </div>
        <div className="flex items-center gap-4 px-5 py-5 sm:px-6">
          <span className="text-3xl leading-none font-bold tracking-tight text-brand-ink">JED</span>
          <span className="flex flex-1 items-center">
            <span className="h-2 w-2 shrink-0 rounded-full border-2 border-secondary/50" />
            <span className="mx-1 w-full border-t-2 border-dashed border-border" />
            <span className="h-2 w-2 shrink-0 rounded-full bg-secondary" />
          </span>
          <span className="text-3xl leading-none font-bold tracking-tight text-brand-ink">RUH</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-2/70 px-5 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-ink-muted">
            <span className="flex items-center gap-1.5">
              <CalendarClock className="size-4 text-secondary" aria-hidden />
              {t.account.tripDate}
            </span>
            <span className="rounded-full bg-secondary/10 px-2 py-0.5 font-bold text-secondary">{t.account.inDays}</span>
            <span className="flex items-center gap-1.5">
              <Users className="size-4" aria-hidden />
              {t.account.passengers}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Money className="text-xl font-bold tracking-tight text-brand-ink">{money(460, locale)}</Money>
            <span className="rounded-md bg-secondary px-4 py-2 text-sm font-bold text-white shadow-sm">{t.account.details}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
