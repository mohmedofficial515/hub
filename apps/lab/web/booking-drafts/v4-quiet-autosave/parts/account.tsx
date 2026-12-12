/**
 * Account › My bookings (account/transactions-settings.tsx) with the new "Unfinished bookings" section above the
 * card with the tabs (owner decision: a section, not a tab). Saved-booking cards reuse TripPass: header with the
 * airline and a status pill, the route across, a footer strip with the day and the travellers, the price and actions.
 */
import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, CalendarClock, CalendarDays, Clock, FileText, History, Plane, Search, Trash2, Users, XCircle } from 'lucide-react';
import { cn } from '@lab/utils';
import { ACCOUNT_DRAFTS, AIRLINE, cityRoute, day, fill, money, useText, type CardState } from './data';
import { Amount, Notice, Pill } from './ui';
import { HeroBand } from './site';

type Draft = (typeof ACCOUNT_DRAFTS)[number];

export function AccountFrame({ children }: { children: ReactNode }) {
  const { t } = useText();
  return (
    <div className="bg-background text-foreground min-h-screen pb-28">
      <HeroBand title={t.acc.welcome} signedIn active={-1} className="h-[210px] sm:h-[220px]">
        <p className="mt-1 text-sm font-medium text-white/80">{t.acc.sub}</p>
      </HeroBand>
      <div className="container mx-auto grid gap-6 px-4 pt-6 sm:px-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:px-8">
        <aside className="border-border bg-card min-w-0 rounded-2xl border p-5">
          <div className="flex items-center gap-3">
            <span className="bg-secondary/10 text-secondary flex size-12 items-center justify-center rounded-full text-base font-bold">{t.acc.name.slice(0, 1)}</span>
            <span className="text-brand-ink text-base font-bold">{t.acc.name}</span>
          </div>
          <ul className="mt-5 hidden space-y-1 lg:block">
            {t.acc.menu.map((item, index) => (
              <li
                key={item}
                className={cn('rounded-xl px-3 py-2.5 text-sm font-bold', index === 0 ? 'bg-secondary/10 text-secondary dark:text-secondary' : 'text-ink')}
              >
                {item}
              </li>
            ))}
          </ul>
        </aside>
        <div className="min-w-0 space-y-6">{children}</div>
      </div>
    </div>
  );
}

const STATE_PILL: Record<CardState, 'success' | 'warning' | 'neutral'> = {
  valid: 'success',
  changed: 'warning',
  gone: 'neutral',
  expiring: 'warning',
};

function DraftCard({ draft, added, onDelete }: { draft: Draft; added?: boolean; onDelete: () => void }) {
  const { t, lang } = useText();
  const gone = draft.state === 'gone';
  const pax = draft.pax === 1 ? t.acc.pax1 : draft.pax === 2 ? t.acc.pax2 : t.acc.pax3;
  const route = cityRoute(draft.from, draft.to, lang);
  const pill =
    added ? t.acc.added
    : draft.state === 'valid' ? t.acc.ready
    : draft.state === 'changed' ? fill(t.acc.priceUp, { diff: money((draft.now ?? 0) - draft.seen, lang) })
    : draft.state === 'gone' ? t.acc.gone
    : t.acc.expiring;

  return (
    <article aria-label={route} className="border-border/70 bg-background overflow-hidden rounded-3xl border">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 sm:px-6">
        <span className="flex min-w-0 items-center gap-2.5">
          <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg shadow-sm', gone ? 'bg-surface-3 text-ink-muted' : 'bg-brand text-brand-foreground')}>
            <Plane className="size-4 rtl:-scale-x-100" aria-hidden />
          </span>
          <span className="truncate text-sm font-bold text-ink">
            {AIRLINE[draft.carrier][lang]} · <bdi dir="ltr">{draft.flight}</bdi>
          </span>
        </span>
        <Pill tone={added ? 'success' : STATE_PILL[draft.state]}>{pill}</Pill>
      </div>

      <div className="px-5 pt-5 pb-3 sm:px-6">
        <div className={cn('flex items-center gap-4', gone && 'opacity-60')}>
          <div className="shrink-0">
            <span className="text-brand-ink block text-3xl leading-none font-bold tracking-tight">{draft.from}</span>
            <span className="text-ink-muted mt-1.5 block text-sm font-semibold tabular-nums">{draft.dep}</span>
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
            <span className="text-ink-muted text-xs font-bold tabular-nums">{draft.duration[lang]}</span>
          </div>
          <div className="shrink-0 text-end">
            <span className="text-brand-ink block text-3xl leading-none font-bold tracking-tight">{draft.to}</span>
            <span className="text-ink-muted mt-1.5 block text-sm font-semibold tabular-nums">{draft.arr}</span>
          </div>
        </div>
        <p className="text-ink mt-4 text-xs font-semibold">
          {gone ? t.acc.goneText : draft.state === 'expiring' ? fill(t.acc.expiringText, { date: day(draft.date, lang, false) }) : fill(t.acc.stopped, { step: t.co.nav[draft.step].label })}
        </p>
        <p className="text-ink-muted mt-1 text-xs font-medium">{fill(t.acc.saved, { ago: draft.ago[lang], date: day(draft.kept, lang, false) })}</p>
      </div>

      <div className="border-border bg-surface-2/70 flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3 sm:px-6">
        <div className="text-ink-muted flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold">
          <span className="flex items-center gap-1.5">
            <CalendarClock className="text-secondary size-4" aria-hidden />
            {day(draft.date, lang)}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="size-4" aria-hidden />
            {pax}
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
          {!gone && (
            <span className="flex flex-col items-end leading-tight">
              {draft.state === 'changed' && draft.now ? (
                <span className="flex items-baseline gap-2">
                  <s className="text-ink-muted text-xs font-semibold"><Amount>{money(draft.seen, lang)}</Amount></s>
                  <Amount className="text-brand-ink text-xl font-bold tracking-tight">{money(draft.now, lang)}</Amount>
                </span>
              ) : (
                <Amount className="text-brand-ink text-xl font-bold tracking-tight">{money(draft.seen, lang)}</Amount>
              )}
              <span className="text-ink-muted text-2xs font-semibold">{draft.state === 'changed' ? t.acc.today : t.acc.lastSeen}</span>
            </span>
          )}
          <span className="flex items-center gap-1">
            <button
              type="button"
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md px-4 text-sm font-bold shadow-sm transition outline-none focus-visible:ring-4 focus-visible:ring-secondary/40',
                gone ? 'border-border bg-card text-ink hover:bg-surface-2 border' : 'bg-secondary text-white hover:-translate-y-0.5',
              )}
            >
              {gone && <Search className="size-4" aria-hidden />}
              {gone ? t.acc.searchSame : t.acc.continue}
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={fill(t.acc.delete, { route })}
              title={fill(t.acc.delete, { route })}
              className="text-ink-muted hover:bg-danger-soft hover:text-danger-ink flex size-11 cursor-pointer items-center justify-center rounded-md outline-none focus-visible:ring-4 focus-visible:ring-secondary/40"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </span>
        </div>
      </div>
    </article>
  );
}

/** The section above the tabs. Empty: one line, so the place is learnt before it is needed. */
export function UnfinishedSection({
  drafts,
  imported,
  onDelete,
}: {
  drafts: Draft[];
  imported?: boolean;
  onDelete: (id: string) => void;
}) {
  const { t } = useText();
  const still = useReducedMotion();
  return (
    <section aria-labelledby="unfinished-heading" className="border-border bg-card rounded-2xl border p-5 md:rounded-3xl md:p-8">
      <div className="border-border mb-6 flex items-center gap-3 border-b pb-5">
        <span className="bg-secondary/10 text-secondary flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-xs">
          <Bookmark className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="unfinished-heading" className="text-brand-ink text-lg font-bold tracking-tight md:text-2xl">
              {t.acc.title}
            </h2>
            <span className="bg-brand/5 text-brand-ink rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums">{fill(t.acc.countOf, { n: drafts.length })}</span>
          </div>
          <p className="text-ink-muted text-xs font-medium">{t.acc.subtitle}</p>
        </div>
      </div>
      {imported && (
        <Notice className="mb-4" role="status">
          {t.acc.imported}
        </Notice>
      )}
      {drafts.length === 0 ? (
        <p className="border-border text-ink-muted rounded-2xl border border-dashed px-5 py-4 text-sm font-medium">{t.acc.empty}</p>
      ) : (
        <ul className="space-y-4">
          <AnimatePresence initial={false}>
            {drafts.map((draft) => (
              <motion.li
                key={draft.id}
                layout={!still}
                exit={still ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, height: 0, marginTop: 0, transition: { duration: 0.2 } }}
                className="overflow-hidden"
              >
                <DraftCard draft={draft} added={imported} onDelete={() => onDelete(draft.id)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}

/** The existing card with the tabs, one confirmed trip, to show the section's place. */
export function MyBookingsCard() {
  const { t, lang } = useText();
  const icons = [CalendarClock, Clock, History, XCircle];
  return (
    <section className="border-border bg-card rounded-2xl border p-5 md:rounded-3xl md:p-8">
      <div className="border-border mb-6 flex flex-col gap-5 border-b pb-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <span className="bg-secondary/10 text-secondary flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-xs">
              <FileText className="size-5" aria-hidden />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-brand-ink text-lg font-bold tracking-tight md:text-2xl">{t.acc.bookingsTitle}</h2>
                <span className="bg-brand/5 text-brand-ink rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums">3</span>
              </div>
              <p className="text-ink-muted text-xs font-medium">{t.acc.bookingsSub}</p>
            </div>
          </div>
          <div className="border-border bg-surface-2/70 text-ink-subtle flex w-full items-center gap-2 rounded-md border px-3.5 py-2 text-sm lg:max-w-xs">
            <Search className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{t.acc.search}</span>
          </div>
        </div>
        <div role="tablist" className="no-scrollbar border-border/90 bg-surface-3/90 flex w-full overflow-x-auto rounded-md border p-1.5 shadow-xs">
          {t.acc.tabs.map((tab, index) => {
            const Icon = icons[index];
            const active = index === 0;
            return (
              <span
                key={tab}
                role="tab"
                aria-selected={active}
                className={cn('relative flex min-w-[110px] flex-1 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-bold', active ? 'text-foreground bg-white shadow-xs ring-1 ring-border/80 dark:bg-slate-700' : 'text-ink')}
              >
                <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-highlight' : 'text-ink-muted')} aria-hidden />
                {tab}
                <span className={cn('flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-2xs font-bold', active ? 'bg-warning-soft text-warning-ink' : 'bg-border/80 text-ink-muted')}>
                  {index === 0 ? 1 : index === 2 ? 2 : 0}
                </span>
                {active && <span className="bg-highlight absolute inset-x-0 bottom-1 mx-auto h-[3px] w-9 rounded-full" aria-hidden />}
              </span>
            );
          })}
        </div>
      </div>
      <div className="border-border/70 bg-background overflow-hidden rounded-3xl border">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 sm:px-6">
          <span className="flex items-center gap-2.5">
            <span className="bg-brand text-brand-foreground flex h-9 w-9 items-center justify-center rounded-lg shadow-sm">
              <Plane className="size-4 rtl:-scale-x-100" aria-hidden />
            </span>
            <span className="text-sm font-bold text-ink">{AIRLINE.SV[lang]} · <bdi dir="ltr">SV 1021</bdi></span>
          </span>
          <Pill tone="success">{t.acc.confirmed}</Pill>
        </div>
        <div className="flex items-center gap-4 px-5 py-5 sm:px-6">
          <span className="text-brand-ink text-3xl font-bold">JED</span>
          <span className="border-border mx-1 flex-1 border-t-2 border-dashed" />
          <span className="text-brand-ink text-3xl font-bold">RUH</span>
        </div>
        <div className="border-border bg-surface-2/70 flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3 sm:px-6">
          <span className="text-ink-muted flex items-center gap-1.5 text-xs font-semibold">
            <CalendarDays className="text-secondary size-4" aria-hidden />
            {day('2026-12-12', lang)}
            <span className="bg-secondary/10 text-secondary rounded-full px-2 py-0.5 font-bold">{t.acc.inDays}</span>
          </span>
          <span className="flex items-center gap-3">
            <Amount className="text-brand-ink text-xl font-bold">{money(640, lang)}</Amount>
            <span className="bg-secondary rounded-md px-4 py-2 text-sm font-bold text-white shadow-sm">{t.acc.details}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
