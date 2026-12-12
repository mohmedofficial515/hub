/**
 * Pieces 8 and 9: the owner's pages under the account (`/account/group-pays`, `/account/group-pays/[id]`) inside
 * AccountShell (hero, profile card, side menu with the new "Group pay" entry under payment info), and the
 * "price changed" window of WINDOW mode "Book now".
 */
import { useState, type ReactNode } from 'react';
import {
  Award,
  Bell,
  CalendarClock,
  Camera,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  CreditCard,
  Gift,
  Hourglass,
  Info,
  Link2,
  Lock,
  PartyPopper,
  Plane,
  RotateCcw,
  Search,
  Shield,
  Timer,
  TriangleAlert,
  UserRound,
  Users,
} from 'lucide-react';
import { cn } from '@lab/utils';
import { CONTRIBUTIONS, OWNER_LIST, POT, PRICE, dateTime, fill, money, shortDate, useText, type PotStatus } from './data';
import { ACTION, Amount, CTA, CopyButton, DANGER, DialogStage, IconBox, Initial, Notice, Pill, ProgressBar, Rich, TEXT_DANGER, type PILL_STYLE } from './ui';
import { HeroBand } from './site';

const STATUS_TONE: Record<PotStatus, keyof typeof PILL_STYLE> = {
  OPEN: 'success',
  FUNDED: 'info',
  BOOKING: 'info',
  BOOKED: 'success',
  EXPIRED: 'neutral',
  CANCELLED: 'neutral',
  FROZEN: 'warning',
  SETTLING: 'warning',
  SETTLED: 'neutral',
};

export function AccountFrame({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  const { t, lang } = useText();
  const Chevron = lang === 'ar' ? ChevronLeft : ChevronRight;
  const manage = [UserRound, Shield, Bell];
  const pay = [Award, Users];
  return (
    <div className="bg-background text-foreground min-h-screen pb-24">
      <HeroBand center title={title} sub={sub} signedIn active={5} className="h-[300px]" />
      <div className="relative z-10 container mx-auto -mt-16 grid gap-6 px-4 sm:-mt-20 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
        <aside className="border-border bg-card min-w-0 overflow-hidden rounded-3xl border">
          <div className="flex flex-col items-center px-5 pt-6 pb-5 text-center">
            <span className="relative">
              <span className="bg-brand text-brand-foreground flex size-20 items-center justify-center rounded-full text-3xl font-bold">{t.site.account.slice(0, 1)}</span>
              <span className="bg-card text-ink border-border absolute -end-1 bottom-0 flex size-7 items-center justify-center rounded-full border">
                <Camera className="size-3.5" aria-hidden />
              </span>
            </span>
            <p className="text-brand-ink mt-3 text-lg font-bold">{t.site.account}</p>
            <p className="text-ink-muted text-xs" dir="ltr">
              ahmed@example.com
            </p>
          </div>
          <nav aria-label={t.owner.menuTitle} className="border-border hidden border-t px-3 py-4 lg:block">
            <p className="text-ink-muted px-3 pb-1 text-xs font-bold">{t.owner.menuTitle}</p>
            {t.owner.menu.map((item, index) => {
              const Icon = manage[index];
              return (
                <span key={item} className="text-ink flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold">
                  <span className="bg-surface-2 text-ink-muted flex size-8 items-center justify-center rounded-lg">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="flex-1">{item}</span>
                  <Chevron className="text-ink-subtle size-4" aria-hidden />
                </span>
              );
            })}
            <p className="text-ink-muted px-3 pt-3 pb-1 text-xs font-bold">{t.owner.menuPay}</p>
            {t.owner.menuPayItems.map((item, index) => {
              const Icon = pay[index];
              const active = index === 1;
              return (
                <span
                  key={item}
                  aria-current={active ? 'page' : undefined}
                  className={cn('flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold', active ? 'bg-action-soft text-action-ink' : 'text-ink')}
                >
                  <span className={cn('flex size-8 items-center justify-center rounded-lg', active ? 'bg-card text-action-ink' : 'bg-surface-2 text-ink-muted')}>
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="flex-1">{item}</span>
                  {active && <span className="bg-highlight-soft text-highlight-ink rounded-full px-2 py-0.5 text-[11px] font-bold">{t.common.newBadge}</span>}
                  <Chevron className="text-ink-subtle size-4" aria-hidden />
                </span>
              );
            })}
          </nav>
        </aside>
        <div className="min-w-0 space-y-6">{children}</div>
      </div>
    </div>
  );
}

/* ───────────────────────── List ───────────────────────── */

export function OwnerList({ empty, onOpen }: { empty: boolean; onOpen: () => void }) {
  const { t, lang } = useText();
  if (empty) {
    return (
      <section className="border-border bg-card rounded-3xl border px-6 py-10 text-center">
        <span className="bg-action-soft text-action-ink mx-auto flex size-16 items-center justify-center rounded-2xl">
          <Users className="size-8" aria-hidden />
        </span>
        <h2 className="text-brand-ink mt-4 text-xl font-bold">{t.owner.emptyTitle}</h2>
        <p className="text-ink-muted mx-auto mt-1.5 max-w-md text-sm leading-relaxed">{t.owner.emptyText}</p>
        <button type="button" className={cn(CTA, 'mt-5 min-h-11 text-sm')}>
          <Search className="size-4" aria-hidden />
          {t.owner.search}
        </button>
      </section>
    );
  }
  return (
    <section aria-labelledby="gp-list" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="gp-list" className="text-brand-ink text-xl font-bold">
          {t.owner.listTitle}
        </h2>
        <p className="text-ink-muted text-xs">{t.owner.listLimit}</p>
      </div>
      {OWNER_LIST.map((pot) => {
        const open = pot.status === 'OPEN';
        return (
          <article key={pot.id} aria-labelledby={`gp-${pot.id}`} className="border-border bg-card rounded-3xl border p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3.5">
                <IconBox icon={pot.status === 'BOOKED' ? Plane : Users} tone={open ? 'action' : 'neutral'} />
                <div className="min-w-0">
                  <h3 id={`gp-${pot.id}`} className="text-brand-ink truncate text-base font-bold">
                    {t.owner.listTrips[pot.key]}
                  </h3>
                  <p className="text-ink-muted text-xs">{t.owner.listMeta[pot.key]}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="border-border text-ink-muted inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold">
                  {pot.mode === 'HOLD' ? <Lock className="size-3" aria-hidden /> : <Timer className="size-3" aria-hidden />}
                  {pot.mode === 'HOLD' ? t.owner.modeHold : t.owner.modeWindow}
                </span>
                <Pill tone={STATUS_TONE[pot.status]}>{t.owner.status[pot.status]}</Pill>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm">
                <Amount className="text-brand-ink text-xl font-bold">{money(pot.collected, lang)}</Amount>{' '}
                <span className="text-ink-muted">
                  <Rich text={t.common.of} vars={{ amount: <Amount>{money(pot.target, lang)}</Amount> }} />
                </span>
              </p>
              <p className="text-ink-muted text-xs">
                {fill(t.common.contributors, { n: pot.contributors })} · {pot.percent}%
              </p>
            </div>
            <ProgressBar percent={pot.percent} label={t.common.collected} className="mt-2 h-2.5" />
            <div className="border-border mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3">
              <p className="text-ink-muted flex items-center gap-1.5 text-xs font-semibold">
                <CalendarClock className="text-action-ink size-4" aria-hidden />
                {pot.status === 'BOOKED'
                  ? fill(t.owner.bookedLine, { ref: pot.ref ?? '' })
                  : open
                    ? fill(t.owner.endsLine, { date: dateTime(pot.date, lang) })
                    : fill(t.owner.endedLine, { date: shortDate(pot.date, lang) })}
              </p>
              <button type="button" onClick={onOpen} className={ACTION}>
                {t.owner.open}
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}

/* ───────────────────────── Detail ───────────────────────── */

export type DetailState = 'detail' | 'detailFunded' | 'detailCancelled';

function CancelDialog({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
  const { t } = useText();
  return (
    <DialogStage labelledBy="gp-cancel-title" describedBy="gp-cancel-text" onClose={onClose}>
      <div className="flex flex-col items-center text-center">
        <span className="bg-warning-soft text-warning-ink flex size-14 items-center justify-center rounded-2xl ring-8 ring-warning/10">
          <TriangleAlert className="size-7" aria-hidden />
        </span>
        <h2 id="gp-cancel-title" className="text-brand-ink mt-4 text-xl font-bold">
          {t.owner.cancelTitle}
        </h2>
        <p id="gp-cancel-text" className="text-ink-muted mt-2 text-sm leading-relaxed">
          {t.owner.cancelText}
        </p>
      </div>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
        <button type="button" onClick={onConfirm} className={cn(DANGER, 'min-h-12')}>
          <CircleX className="size-4" aria-hidden />
          {t.owner.cancelYes}
        </button>
        <button type="button" onClick={onClose} autoFocus className={cn(CTA, 'min-h-12 text-sm')}>
          {t.owner.keep}
        </button>
      </div>
    </DialogStage>
  );
}

export function OwnerDetail({
  state,
  gifts,
  onBookNow,
  onCancelled,
  onToast,
}: {
  state: DetailState;
  gifts: boolean;
  onBookNow: () => void;
  onCancelled: () => void;
  onToast: (title: string, text?: string) => void;
}) {
  const { t, lang } = useText();
  const [confirm, setConfirm] = useState(false);
  const [reminded, setReminded] = useState(false);
  const [requested, setRequested] = useState(false);
  const funded = state === 'detailFunded';
  const cancelled = state === 'detailCancelled';
  const status: PotStatus = funded ? 'FUNDED' : cancelled ? 'CANCELLED' : 'OPEN';
  const collected = funded ? POT.target : POT.collected;
  const percent = funded ? 100 : POT.percent;
  const rows = funded
    ? [{ id: 'c0', name: { ar: 'نورة', en: 'Noura' }, message: null, amount: 540, onCancel: 'REFUND' as const, time: '13:10' }, ...CONTRIBUTIONS]
    : CONTRIBUTIONS;

  return (
    <>
      <section aria-labelledby="gp-d-title" className="border-border bg-card rounded-3xl border p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <IconBox icon={Users} tone={cancelled ? 'neutral' : 'action'} />
            <div className="min-w-0">
              <h2 id="gp-d-title" className="text-brand-ink text-lg font-bold sm:text-xl">
                {t.trip.title}
              </h2>
              <p className="text-ink-muted text-xs">{fill(t.trip.meta, { route: 'RUH ⇄ IST' })}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {funded && (
              <span className="border-border text-ink-muted inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold">
                <Timer className="size-3" aria-hidden />
                {t.owner.modeWindow}
              </span>
            )}
            <Pill tone={STATUS_TONE[status]}>{t.owner.status[status]}</Pill>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-ink-muted text-sm font-semibold">{t.common.collected}</p>
            <p className="flex flex-wrap items-baseline gap-x-2">
              <Amount className="text-brand-ink text-4xl font-extrabold tracking-tight">{money(collected, lang)}</Amount>
              <span className="text-ink-muted text-sm">
                <Rich text={t.common.of} vars={{ amount: <Amount>{money(POT.target, lang)}</Amount> }} />
              </span>
            </p>
          </div>
          {!cancelled && (
            <div className="text-end">
              <span className="bg-action-soft text-action-ink inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold">
                {funded ? <Clock className="size-4" aria-hidden /> : <Hourglass className="size-4" aria-hidden />}
                {funded ? t.owner.collectedIn : fill(t.common.leftHm, { h: 41, m: 12 })}
              </span>
              <p className="text-ink-muted mt-1 text-xs">
                {funded ? fill(t.owner.deadlineWindow, { date: dateTime('2026-12-09T09:00:00Z', lang) }) : fill(t.owner.deadlineHold, { date: dateTime(POT.deadline, lang) })}
              </p>
            </div>
          )}
        </div>
        <ProgressBar percent={percent} label={t.common.collected} className={cn('mt-4', cancelled && 'opacity-50')} />
        <p className="text-ink-muted mt-2 text-xs">
          <span className="text-action-ink font-bold">{percent}%</span> · {t.common.remaining}{' '}
          <Amount className="text-ink font-bold">{money(funded ? 0 : POT.remaining, lang)}</Amount> · {fill(t.common.contributors, { n: rows.length })}
        </p>

        {!cancelled && (
          <div className="border-border mt-5 flex flex-wrap items-center gap-2 rounded-xl border p-1.5 ps-3.5 sm:max-w-md">
            <Link2 className="text-ink-muted size-4 shrink-0" aria-hidden />
            <span className="text-brand-ink min-w-0 flex-1 truncate text-sm font-bold" dir="ltr">
              {POT.shortUrl}
            </span>
            <CopyButton text={POT.shortUrl} onCopied={() => onToast(t.owner.copiedToast)} />
          </div>
        )}

        {funded ? (
          <div className="mt-5">
            <Notice tone="success" icon={PartyPopper}>
              <Rich text={t.owner.fundedText} vars={{ amount: <Amount className="font-bold">{money(POT.target, lang)}</Amount> }} />
            </Notice>
            <button type="button" onClick={onBookNow} className={cn(CTA, 'mt-4 w-full sm:w-auto')}>
              <Plane className="size-4 rtl:-scale-x-100" aria-hidden />
              {t.owner.bookNow}
            </button>
          </div>
        ) : cancelled ? (
          <div className="mt-5 space-y-4">
            <Notice>{t.owner.cancelledNotice}</Notice>
            {gifts && (
              <div className="border-border rounded-2xl border p-4">
                {requested ? (
                  <p role="status" className="text-success-ink flex items-center gap-2 text-sm font-bold">
                    <CircleCheck className="size-4" aria-hidden />
                    {t.owner.requested}
                  </p>
                ) : (
                  <>
                    <p className="text-ink text-sm leading-relaxed">{t.owner.requestText}</p>
                    <button type="button" onClick={() => setRequested(true)} className={cn(ACTION, 'mt-3')}>
                      <Gift className="text-highlight-ink size-4" aria-hidden />
                      {t.owner.requestGifts}
                    </button>
                  </>
                )}
                <p className="text-ink-muted mt-2 text-xs">{fill(t.owner.giftCounts, { p: requested ? 2 : 0, a: 0, d: 0 })}</p>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button type="button" className={cn(CTA, 'min-h-11 text-sm')}>
                <CreditCard className="size-4" aria-hidden />
                <Rich text={t.owner.payRest} vars={{ amount: <Amount>{money(POT.remaining, lang)}</Amount> }} />
              </button>
              <button
                type="button"
                disabled={reminded}
                onClick={() => {
                  setReminded(true);
                  onToast(t.owner.remindToast, t.owner.remindToastText);
                }}
                className={ACTION}
              >
                <Bell className="size-4" aria-hidden />
                {reminded ? t.owner.remindWait : t.owner.remind}
              </button>
              <button type="button" onClick={() => setConfirm(true)} className={cn(TEXT_DANGER, 'ms-auto px-2')}>
                <CircleX className="size-4" aria-hidden />
                {t.owner.cancel}
              </button>
            </div>
            <Notice className="mt-4" icon={Info}>
              {gifts ? t.owner.giftNote : t.owner.noGiftNote}
            </Notice>
          </>
        )}
      </section>

      <section aria-labelledby="gp-d-people" className="border-border bg-card rounded-3xl border p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="gp-d-people" className="text-brand-ink flex items-center gap-2 text-lg font-bold">
            {t.owner.contributors}
            <span className="bg-surface-3 text-ink rounded-full px-2 py-0.5 text-xs font-bold">{rows.length}</span>
          </h2>
          <span className="text-ink-muted text-xs">{t.owner.decides}</span>
        </div>
        <table className="mt-4 w-full text-sm">
          <thead className="sr-only md:not-sr-only">
            <tr className="bg-surface-2 text-ink-muted text-xs">
              {t.owner.cols.map((col, index) => (
                <th key={col} scope="col" className={cn('px-3 py-2.5 text-start font-semibold first:rounded-s-lg last:rounded-e-lg', index === 2 && !gifts && 'hidden')}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {rows.map((row, index) => {
              const name = row.name ? row.name[lang] : t.owner.anon;
              return (
                <tr key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 py-3 md:table-row md:py-0">
                  <td className="md:px-3 md:py-3">
                    <span className="flex items-center gap-3">
                      <Initial name={row.name ? name : null} tone={row.name ? (index % 2 ? 'gold' : 'action') : 'neutral'} />
                      <span className="min-w-0">
                        <span className="text-ink block font-bold">{name}</span>
                        <span className="text-ink-muted block truncate text-xs">{row.message ? row.message[lang] : !row.name ? t.owner.anonSub : ''}</span>
                      </span>
                    </span>
                  </td>
                  <td className="self-center text-end md:px-3 md:py-3 md:text-start">
                    <Amount className="text-ink font-bold">{money(row.amount, lang)}</Amount>
                  </td>
                  <td className={cn('ps-[52px] md:px-3 md:py-3', !gifts && 'hidden')}>
                    {row.onCancel === 'GIFT' ? (
                      <span className="border-highlight/50 bg-highlight-soft text-highlight-ink inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold">
                        <Gift className="size-3.5" aria-hidden />
                        {t.owner.giftChip}
                      </span>
                    ) : (
                      <span className="border-border text-ink inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold">
                        <RotateCcw className="size-3.5" aria-hidden />
                        {t.owner.refundChip}
                      </span>
                    )}
                  </td>
                  <td className={cn('text-ink-muted self-center text-end text-xs md:px-3 md:py-3 md:text-start md:text-sm', !gifts && 'col-start-2')}>
                    {fill(t.owner.todayAt, { time: row.time })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {confirm && (
        <CancelDialog
          onClose={() => setConfirm(false)}
          onConfirm={() => {
            setConfirm(false);
            onCancelled();
          }}
        />
      )}
    </>
  );
}

/* ───────────────────────── Piece 9: price changed ───────────────────────── */

export function PriceDialog({ direction, onClose }: { direction: 'up' | 'down'; onClose: () => void }) {
  const { t, lang } = useText();
  const up = direction === 'up';
  const now = up ? PRICE.up : PRICE.down;
  const diff = Math.abs(now - PRICE.old);
  const oldText = <Amount>{money(PRICE.old, lang)}</Amount>;
  const newText = <Amount>{money(now, lang)}</Amount>;
  return (
    <DialogStage labelledBy="gp-price-title" describedBy="gp-price-text" onClose={onClose}>
      <div className="flex flex-col items-center text-center">
        <span className="bg-success-soft text-success-ink ring-success/10 flex size-16 items-center justify-center rounded-full ring-8">
          <PartyPopper className="size-8" aria-hidden />
        </span>
        <h2 id="gp-price-title" className="text-brand-ink mt-4 text-2xl font-bold">
          {t.price.title}
        </h2>
        <p id="gp-price-text" className="text-ink-muted mt-1 text-sm">
          <Rich text={t.price.text} vars={{ amount: <Amount className="text-ink font-bold">{money(PRICE.old, lang)}</Amount> }} />
        </p>
      </div>

      <div className="mt-5">
        <Notice tone={up ? 'warning' : 'success'} role="status">
          <p className={cn('font-bold', up ? 'text-warning-ink' : 'text-success-ink')}>
            <Rich text={up ? t.price.upTitle : t.price.downTitle} vars={{ old: oldText, new: newText }} />
          </p>
          <p className="mt-1">{up ? t.price.upText : t.price.downText}</p>
        </Notice>
      </div>

      <dl className="border-border divide-border mt-4 divide-y rounded-2xl border text-sm">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <dt className="text-ink-muted">{t.price.then}</dt>
          <dd>
            <Amount className="text-ink-muted line-through">{money(PRICE.old, lang)}</Amount>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <dt className="text-ink">{t.price.now}</dt>
          <dd>
            <Amount className="text-ink font-bold">{money(now, lang)}</Amount>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <dt className="text-ink">{t.price.collected}</dt>
          <dd>
            <Amount className="text-ink">− {money(PRICE.old, lang)}</Amount>
          </dd>
        </div>
        <div className="bg-surface-2 flex items-center justify-between gap-3 rounded-b-2xl px-4 py-3.5">
          <dt className="text-brand-ink font-bold">{up ? t.price.diff : t.price.back}</dt>
          <dd>
            <Amount className={cn('text-lg font-bold', up ? 'text-brand-ink' : 'text-success-ink')}>{money(diff, lang)}</Amount>
          </dd>
        </div>
      </dl>

      <p className="text-ink-muted mt-3 flex items-center justify-center gap-1.5 text-xs">
        <Clock className="size-3.5" aria-hidden />
        {t.price.heldFor}{' '}
        <span className="text-action-ink font-bold tabular-nums" dir="ltr">
          14:52
        </span>
      </p>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse">
        <button type="button" className={cn(CTA, 'flex-1')}>
          <Lock className="size-4" aria-hidden />
          {up ? <Rich text={t.price.pay} vars={{ amount: <Amount>{money(diff, lang)}</Amount> }} /> : t.price.book}
        </button>
        <button type="button" className={cn(DANGER, 'min-h-12')}>
          <RotateCcw className="size-4" aria-hidden />
          {t.price.cancel}
        </button>
      </div>
      <p className="text-ink-muted mt-3 text-center text-xs leading-relaxed">{t.price.foot}</p>
    </DialogStage>
  );
}
