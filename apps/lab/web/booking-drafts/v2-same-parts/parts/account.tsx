/**
 * Piece 6. "My bookings" (account/transactions-settings.tsx) with a new section above the tabs, placed and drawn
 * like `ClaimOffer` (the section that already sits there for guest bookings). Its cards keep `TripPass`'s shape:
 * airline and state pill on top, the route across, a footer strip with the day and travellers on one side and the
 * amount and the action on the other. The tabs and the trips list below are unchanged.
 */
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bookmark,
  CalendarClock,
  CircleUserRound,
  Clock,
  Copy,
  FileText,
  History,
  Plane,
  Search,
  Users,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { sar } from './data';
import { Notice } from './ui';
import { PHOTOS, Photo, SitePage } from './site';

export type CardState = 'valid' | 'price' | 'gone' | 'expiring';

/** transactions-settings.tsx BADGE_STYLE, reused by meaning. */
const BADGE: Record<CardState | 'confirmed', string> = {
  valid: 'bg-success-soft text-success-ink border-success/80',
  confirmed: 'bg-success-soft text-success-ink border-success/80',
  price: 'bg-warning-soft text-warning-ink border-warning/80',
  expiring: 'bg-warning-soft text-warning-ink border-warning/80',
  gone: 'bg-surface-3 text-ink border-border/80',
};

const DOT: Record<CardState | 'confirmed', string> = {
  valid: 'bg-success',
  confirmed: 'bg-success',
  price: 'bg-highlight',
  expiring: 'bg-highlight',
  gone: 'bg-slate-400',
};

interface Saved {
  id: string;
  airline: string;
  from: string;
  to: string;
  departs: string;
  arrives: string;
  length: string;
  date: string;
  pax: string;
  step: string;
  ago: string;
  until: string;
  seen: number;
  now?: number;
  state: CardState;
}

function Pill({ state, label }: { state: CardState | 'confirmed'; label: string }) {
  return (
    <span className={cn('text-2xs inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-bold whitespace-nowrap', BADGE[state])}>
      <span className={cn('h-2 w-2 rounded-full', DOT[state])} />
      {label}
    </span>
  );
}

function Route({ item, dim }: { item: Pick<Saved, 'from' | 'to' | 'departs' | 'arrives' | 'length'>; dim?: boolean }) {
  return (
    <div className={cn('flex items-center gap-4', dim && 'opacity-60')}>
      <div className="shrink-0">
        <span className="text-brand-ink block text-3xl leading-none font-bold tracking-tight">{item.from}</span>
        <span className="text-ink-muted mt-1.5 block text-sm font-semibold tabular-nums">{item.departs}</span>
      </div>
      <div className="flex min-w-12 flex-1 flex-col items-center gap-2">
        <span className="relative flex h-8 w-full items-center">
          <span className="border-secondary/50 h-2 w-2 shrink-0 rounded-full border-2" />
          <span className="border-border mx-1 w-full border-t-2 border-dashed" />
          <span className="bg-secondary h-2 w-2 shrink-0 rounded-full" />
          <span className="text-secondary bg-secondary/10 absolute inset-x-0 mx-auto flex h-8 w-8 items-center justify-center rounded-full">
            <Plane className="size-4 rtl:-scale-x-100" aria-hidden />
          </span>
        </span>
        <span className="text-ink-muted text-xs font-bold tabular-nums" dir="ltr">
          {item.length}
        </span>
      </div>
      <div className="shrink-0 text-end">
        <span className="text-brand-ink block text-3xl leading-none font-bold tracking-tight">{item.to}</span>
        <span className="text-ink-muted mt-1.5 block text-sm font-semibold tabular-nums">{item.arrives}</span>
      </div>
    </div>
  );
}

function SavedCard({ item, onDelete, onContinue }: { item: Saved; onDelete: () => void; onContinue: () => void }) {
  const t = useT(messages).account;
  const locale = useLocale();
  const gone = item.state === 'gone';
  const priceNow = item.state === 'price' && item.now;
  return (
    <article className="border-border/70 bg-background overflow-hidden rounded-3xl border">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 sm:px-6">
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="bg-brand text-brand-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-lg shadow-sm">
            <Plane className="size-4 rtl:-scale-x-100" aria-hidden />
          </span>
          <span className="text-ink truncate text-sm font-bold">{item.airline}</span>
        </span>
        <Pill state={item.state} label={t.badges[item.state]} />
      </div>

      <div className="px-5 py-5 sm:px-6">
        <Route item={item} dim={gone} />
        {gone && <p className="text-ink-muted mt-4 text-xs font-medium">{t.goneNote}</p>}
        {item.state === 'expiring' && <p className="text-warning-ink mt-4 text-xs font-semibold">{t.expiringNote}</p>}
      </div>

      <div className="border-border bg-surface-2/70 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t px-5 py-3 sm:px-6">
        <div className="text-ink-muted flex min-w-0 flex-col gap-1.5 text-xs font-semibold">
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="flex items-center gap-1.5">
              <CalendarClock className="text-secondary size-4" aria-hidden />
              {item.date}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="size-4" aria-hidden />
              {item.pax}
            </span>
            <span>{t.stoppedAt(item.step)}</span>
          </span>
          <span className="text-ink-subtle font-medium">{t.savedAgo(item.ago, item.until)}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {!gone && (
            <span className="text-end">
              <span className="text-ink-muted block text-2xs font-semibold">{priceNow ? t.priceNow : t.lastSeen}</span>
              <span className="flex items-baseline justify-end gap-2">
                {priceNow && (
                  <s className="text-ink-muted text-xs font-semibold" dir="ltr">
                    {sar(item.seen, locale)}
                  </s>
                )}
                <bdi dir="ltr" className="text-brand-ink text-xl font-bold tracking-tight tabular-nums">
                  {sar(priceNow ? item.now! : item.seen, locale)}
                </bdi>
              </span>
              {!priceNow && <span className="text-ink-muted block text-2xs font-semibold">{t.notHeld}</span>}
            </span>
          )}
          <button
            type="button"
            onClick={onDelete}
            className="text-ink-muted hover:bg-surface-3 hover:text-danger-ink min-h-11 cursor-pointer rounded-md px-3 text-sm font-bold transition-colors"
          >
            {t.delete}
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="bg-action hover:bg-action-hover min-h-11 cursor-pointer rounded-md px-4 text-sm font-bold text-white shadow-sm transition-colors"
          >
            {gone ? t.searchAgain : t.continue}
          </button>
        </div>
      </div>
    </article>
  );
}

function useSaved(state: CardState): Saved[] {
  const t = useT(messages);
  const d = t.data;
  return [
    {
      id: 'drf_7Q2KX',
      airline: `${d.airline} · ${d.brandLight}`,
      from: 'RUH',
      to: 'IST',
      departs: state === 'price' ? '16:20' : '15:45',
      arrives: state === 'price' ? '20:30' : '19:55',
      length: t.checkout.duration,
      date: d.date1,
      pax: d.passengers,
      step: d.stepExtras,
      ago: d.ago1,
      until: state === 'expiring' ? d.tomorrow : d.until1,
      seen: 2480,
      now: 2610,
      state,
    },
    {
      id: 'drf_3MZ8P',
      airline: `${d.airline2} · ${t.results.economy}`,
      from: 'JED',
      to: 'CAI',
      departs: '09:20',
      arrives: '11:35',
      length: '2h 15m',
      date: d.date2,
      pax: d.onePassenger,
      step: d.stepPassengers,
      ago: d.ago2,
      until: d.until2,
      seen: 1140,
      state: 'valid',
    },
  ];
}

const TAB_ICONS: LucideIcon[] = [CalendarClock, Clock, History, XCircle];

export function AccountPage({
  state,
  guest,
  onToast,
}: {
  state: CardState;
  guest: boolean;
  onToast: (message: string, undo?: () => void) => void;
}) {
  const t = useT(messages);
  const a = t.account;
  const locale = useLocale();
  const still = useReducedMotion();
  const all = useSaved(state);
  const [deleted, setDeleted] = useState<string[]>([]);
  const items = all.filter((item) => !deleted.includes(item.id));

  return (
    <SitePage>
      <section className="relative h-[220px] w-full overflow-hidden sm:h-[240px]">
        <Photo src={PHOTOS.account} />
        <div aria-hidden className="photo-scrim-full absolute inset-0" />
      </section>
      <div className="relative z-10 container mx-auto -mt-16 px-4">
        <div className="flex flex-col gap-6 lg:flex-row">
          <aside className="border-border bg-card hidden h-fit w-[260px] shrink-0 rounded-2xl border p-4 lg:block">
            <div className="border-border mb-3 flex items-center gap-3 border-b pb-4">
              <CircleUserRound className="text-secondary size-10" aria-hidden />
              <div>
                <p className="text-brand-ink text-sm font-bold">{a.hello}</p>
                <p className="text-ink-muted text-xs">{a.menuTitle}</p>
              </div>
            </div>
            <ul className="space-y-1">
              {a.menu.map((label, index) => (
                <li key={label}>
                  <span
                    className={cn(
                      'flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold',
                      index === 1 ? 'bg-secondary/10 text-secondary font-bold' : 'text-ink',
                    )}
                  >
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </aside>

          <section className="min-w-0 flex-1 space-y-6">
            {guest && (
              <Notice>
                <p className="text-brand-ink text-sm font-bold">{a.guestTitle}</p>
                <p className="mt-1">{a.guestText}</p>
              </Notice>
            )}

            {/* New: the section above the tabs, drawn like ClaimOffer. Hidden when there is nothing saved. */}
            <AnimatePresence initial={false}>
              {items.length > 0 && (
                <motion.section
                  key="unfinished"
                  exit={still ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  aria-labelledby="unfinished-title"
                  className="border-border bg-card rounded-2xl border p-5 text-start md:p-6"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="bg-secondary/10 text-secondary flex h-11 w-11 shrink-0 items-center justify-center rounded-lg">
                      <Bookmark className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <h2 id="unfinished-title" className="text-brand-ink flex items-center gap-2 text-base font-bold">
                        {a.sectionTitle}
                        <span className="bg-brand/5 text-brand-ink rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums">{items.length}</span>
                      </h2>
                      <p className="text-ink-muted mt-1 text-sm leading-relaxed">{a.sectionText}</p>
                      {guest && <p className="text-success-ink mt-2 text-sm font-semibold">{a.movedFromDevice}</p>}
                    </div>
                  </div>
                  <ul className="mt-5 space-y-4">
                    <AnimatePresence initial={false}>
                      {items.map((item) => (
                        <motion.li
                          key={item.id}
                          layout={!still}
                          initial={false}
                          exit={still ? { opacity: 0 } : { opacity: 0, height: 0, marginTop: 0 }}
                          transition={{ duration: still ? 0 : 0.25 }}
                          className="overflow-hidden"
                        >
                          <SavedCard
                            item={item}
                            onContinue={() => onToast(t.board.outcome.continued)}
                            onDelete={() => {
                              setDeleted((list) => [...list, item.id]);
                              onToast(a.deleted, () => setDeleted((list) => list.filter((id) => id !== item.id)));
                            }}
                          />
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </motion.section>
              )}
            </AnimatePresence>

            {/* Unchanged: My bookings with its four tabs. */}
            <div className="border-border bg-card overflow-hidden rounded-2xl border p-5 md:rounded-3xl md:p-8">
              <div className="border-border mb-6 flex flex-col gap-5 border-b pb-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="bg-secondary/10 text-secondary flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-xs">
                      <FileText className="size-5" aria-hidden />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-brand-ink text-lg font-bold tracking-tight md:text-2xl">{a.tripsTitle}</h2>
                        <span className="bg-brand/5 text-brand-ink rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums">3</span>
                      </div>
                      <p className="text-ink-muted text-xs font-medium">{a.tripsSubtitle}</p>
                    </div>
                  </div>
                  <div className="relative w-full lg:max-w-xs">
                    <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center px-3.5">
                      <Search className="text-ink-subtle size-4" aria-hidden />
                    </div>
                    <span className="border-border bg-surface-2/70 text-ink-subtle block w-full truncate rounded-md border py-2 ps-10 pe-9 text-sm font-medium">
                      {a.search}
                    </span>
                  </div>
                </div>
                <div role="tablist" className="no-scrollbar border-border/90 bg-surface-3/90 flex w-full overflow-x-auto rounded-md border p-1.5 shadow-xs">
                  {a.tabs.map((label, index) => {
                    const active = index === 0;
                    const Icon = TAB_ICONS[index];
                    return (
                      <span
                        key={label}
                        role="tab"
                        aria-selected={active}
                        className={cn(
                          'relative flex min-w-[110px] flex-1 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-bold',
                          active ? 'text-foreground ring-border/80 bg-white shadow-xs ring-1 dark:bg-slate-700' : 'text-ink',
                        )}
                      >
                        {active && <span className="bg-highlight absolute inset-x-0 bottom-1 mx-auto h-[3px] w-9 rounded-full" />}
                        <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-highlight' : 'text-ink-muted')} aria-hidden />
                        <span className="truncate">{label}</span>
                        <span
                          className={cn(
                            'text-2xs flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 leading-none font-bold tabular-nums',
                            active ? 'bg-warning-soft text-warning-ink' : 'bg-border/80 text-ink-muted',
                          )}
                        >
                          {[1, 0, 2, 0][index]}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="group border-border/70 bg-background block overflow-hidden rounded-3xl border">
                <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 sm:px-6">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="bg-brand text-brand-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-lg shadow-sm">
                      <Plane className="size-4 rtl:-scale-x-100" aria-hidden />
                    </span>
                    <span className="text-ink truncate text-sm font-bold">{t.data.airline3}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="bg-surface-3 text-ink-muted text-2xs flex items-center gap-1 rounded-full px-2.5 py-1 font-mono font-bold tracking-wide">
                      <bdi dir="ltr">GTV-8K2Q</bdi>
                      <Copy className="size-3" aria-hidden />
                    </span>
                    <Pill state="confirmed" label={a.confirmed} />
                  </span>
                </div>
                <div className="px-5 py-5 sm:px-6">
                  <Route item={{ from: 'RUH', to: 'DXB', departs: '07:10', arrives: '09:55', length: '1h 45m' }} />
                </div>
                <div className="border-border bg-surface-2/70 flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3 sm:px-6">
                  <div className="text-ink-muted flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold">
                    <span className="flex items-center gap-1.5">
                      <CalendarClock className="text-secondary size-4" aria-hidden />
                      {t.data.date3}
                    </span>
                    <span className="bg-secondary/10 text-secondary rounded-full px-2 py-0.5 font-bold">{a.inDays}</span>
                    <span className="flex items-center gap-1.5">
                      <Users className="size-4" aria-hidden />
                      {t.data.onePassenger}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <bdi dir="ltr" className="text-brand-ink text-xl font-bold tracking-tight tabular-nums">
                      {sar(1260, locale)}
                    </bdi>
                    <span className="bg-secondary flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-bold text-white shadow-sm">{a.details}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </SitePage>
  );
}
