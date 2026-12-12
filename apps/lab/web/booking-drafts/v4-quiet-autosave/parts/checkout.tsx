/**
 * The booking wizard as it looks on develop (reservation/index.tsx), simplified: the steps (StepNavigation), the step
 * column with StepCards and the WizardFooter, the itinerary summary pane (ItinerarySummary) and the phone total bar
 * (MobileTotalBar). New in this concept: the save status beside the steps, and change marks in place.
 */
import { useId, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Armchair,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  Loader2,
  Plane,
  ReceiptText,
  RefreshCw,
  Trash2,
  User,
  UsersRound,
} from 'lucide-react';
import { cn } from '@lab/utils';
import { AIRLINE, BRAND, DRAFT, PASSENGERS, cityRoute, day, fill, money, resumeOf, useText, type ChangeScenario } from './data';
import { Mark } from './marks';
import { BACK_BUTTON, NEXT_BUTTON, StepCard, TEXT_BUTTON, Amount } from './ui';
import { HeroBand } from './site';

const STEP_ICONS = [User, Armchair, CheckCircle2, CreditCard];

/* ───────────────────────── Save status ───────────────────────── */

export type SaveMode = 'idle' | 'saving' | 'saved' | 'error';

export interface SaveState {
  mode: SaveMode;
  guest?: boolean;
  limit?: boolean;
  open?: boolean;
  /** "just now" or a date. */
  when?: string;
  onSave?: () => void;
  onToggle?: () => void;
  onDelete?: () => void;
}

const CHIP =
  'inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-start text-sm font-bold transition-colors outline-none focus-visible:ring-4 focus-visible:ring-secondary/40 disabled:cursor-default';

/**
 * Saving as a status. Idle: a quiet text control. After the first save: "Saved · when", which opens a small card
 * with the rules (until when, autosave, not held) and the way to the list or to delete. One live region speaks.
 */
export function SaveStatus({ state, align }: { state: SaveState; align: 'start' | 'end' }) {
  const { t, lang } = useText();
  const still = useReducedMotion();
  const popId = useId();
  const { mode, guest, limit, open } = state;
  const when = state.when ?? t.save.justNow;
  const savedLabel = fill(guest ? t.save.savedGuest : t.save.saved, { when });
  const announce = mode === 'saving' ? t.save.saving : mode === 'saved' ? savedLabel : mode === 'error' ? t.save.error : '';

  let chip: ReactNode;
  if (mode === 'idle') {
    chip = (
      <button type="button" onClick={state.onSave} className={cn(CHIP, 'border-border bg-card text-secondary dark:text-secondary hover:bg-secondary/5')}>
        <Bookmark className="size-4 shrink-0" aria-hidden />
        {guest ? t.save.idleGuest : t.save.idle}
      </button>
    );
  } else if (mode === 'saving') {
    chip = (
      <button type="button" disabled className={cn(CHIP, 'border-border bg-card text-ink-muted')}>
        <Loader2 className="size-4 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden />
        {t.save.saving}
      </button>
    );
  } else if (mode === 'error') {
    chip = (
      <button type="button" onClick={state.onSave} className={cn(CHIP, 'border-danger/30 bg-card text-danger-ink hover:bg-danger-soft')}>
        <RefreshCw className="size-4 shrink-0" aria-hidden />
        {t.save.error}
      </button>
    );
  } else {
    chip = (
      <button
        type="button"
        onClick={state.onToggle}
        aria-expanded={!!open}
        aria-controls={popId}
        className={cn(CHIP, 'border-border bg-card text-ink hover:bg-surface-2')}
      >
        <span className="bg-success-soft text-success-ink flex size-5 shrink-0 items-center justify-center rounded-full">
          <Check className="size-3.5" strokeWidth={3} aria-hidden />
        </span>
        <motion.span key={when} initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="min-w-0">
          {savedLabel}
        </motion.span>
        <ChevronDown className={cn('size-4 shrink-0 text-ink-muted transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
    );
  }

  return (
    <div className={cn('relative flex flex-col gap-1', align === 'end' ? 'items-end' : 'items-start')}>
      {chip}
      {mode === 'idle' && (
        <p className={cn('text-ink-muted px-1 text-xs font-medium', align === 'end' && 'text-end')}>
          {limit ? <span className="text-warning-ink font-semibold">{fill(t.save.limit, { route: cityRoute('CAI', 'JED', lang) })}</span> : t.save.noHold}
        </p>
      )}
      <span role="status" className="sr-only">
        {announce}
      </span>
      <AnimatePresence>
        {mode === 'saved' && open && (
          <motion.div
            id={popId}
            initial={still ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={still ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -4, transition: { duration: 0.12 } }}
            className={cn(
              'bg-popover text-popover-foreground border-border absolute top-full z-30 mt-2 w-[min(18rem,calc(100vw-2.5rem))] rounded-2xl border p-4 text-start shadow-xl',
              align === 'end' ? 'end-0' : 'start-0',
            )}
          >
            <p className="text-brand-ink text-sm font-bold">{fill(t.save.popTitle, { date: day(DRAFT.keptUntil, lang, false) })}</p>
            <p className="text-ink-muted mt-1.5 text-xs leading-relaxed font-medium">{guest ? t.save.popGuest : t.save.popText}</p>
            <div className="border-border mt-2 flex flex-col items-start border-t pt-1">
              {guest ? (
                <button type="button" className={TEXT_BUTTON}>
                  {t.save.signIn}
                </button>
              ) : (
                <button type="button" className={TEXT_BUTTON}>
                  {t.save.open}
                </button>
              )}
              <button type="button" onClick={state.onDelete} className={cn(TEXT_BUTTON, 'text-danger-ink')}>
                <Trash2 className="size-4" aria-hidden />
                {t.save.delete}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────────────────────── Steps ───────────────────────── */

/** StepNavigation: a vertical list on wide screens, a row of icons below; the save status sits right beside it. */
export function StepNav({ active, status }: { active: number; status: ReactNode }) {
  const { t, lang } = useText();
  return (
    <aside className="w-full shrink-0 pt-2 xl:w-[280px]">
      <div className="sticky top-[calc(var(--sb-h,0px)+1.5rem)] hidden xl:block">
        <div className="relative z-0 flex flex-col gap-12">
          <div className="bg-surface-3 absolute start-[26px] top-7 bottom-7 -z-10 w-[3px] rounded-full" />
          <div
            className="bg-action absolute start-[26px] top-7 -z-10 w-[3px] rounded-full"
            style={{ height: `calc((100% - 3.5rem) * ${(active - 1) / 3})` }}
          />
          {t.co.nav.map((item, index) => {
            const id = index + 1;
            const Icon = STEP_ICONS[index];
            const isActive = id === active;
            const isPast = id < active;
            return (
              <div key={item.label} aria-current={isActive ? 'step' : undefined} className="relative flex w-full items-center gap-6 text-start">
                <div
                  className={cn(
                    'flex h-14 w-14 shrink-0 rotate-45 items-center justify-center rounded-2xl border-[3px]',
                    isActive
                      ? 'border-secondary text-secondary bg-card scale-110 border ring-4 ring-blue-50 dark:ring-blue-900/30'
                      : isPast
                        ? 'bg-action text-action-foreground border-transparent'
                        : 'text-secondary border-border bg-card',
                  )}
                >
                  <div className="-rotate-45">{isPast ? <Check size={20} /> : <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />}</div>
                </div>
                <div className="flex-1">
                  <span className={cn('mb-1 block text-xs font-bold', isActive || isPast ? 'text-secondary' : 'text-ink-muted')}>
                    {t.co.step} {id}
                  </span>
                  <span className={cn('block text-sm leading-tight font-bold', isActive ? 'text-brand-ink' : isPast ? 'text-ink' : 'text-ink-muted')}>
                    {item.label}
                  </span>
                  <span className="text-ink-muted mt-1 block text-xs font-medium">{item.desc}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="border-border mt-10 border-t pt-6">{status}</div>
      </div>

      <div className="xl:hidden">
        <div className="no-scrollbar relative flex items-center justify-between overflow-x-auto overflow-y-hidden pt-2">
          <div className="bg-surface-3 absolute start-[10%] end-[10%] top-[28px] -z-10 h-[3px] rounded-full" />
          <div className="bg-action absolute start-[10%] top-[28px] -z-10 h-[3px] rounded-full" style={{ width: `${((active - 1) / 3) * 80}%` }} />
          {t.co.nav.map((item, index) => {
            const id = index + 1;
            const Icon = STEP_ICONS[index];
            const isActive = id === active;
            const isPast = id < active;
            return (
              <div key={item.label} aria-current={isActive ? 'step' : undefined} className="relative flex min-h-11 shrink-0 flex-col items-center px-2 sm:px-4">
                <div
                  className={cn(
                    'flex h-12 w-12 rotate-45 items-center justify-center rounded-2xl border-[3px]',
                    isActive
                      ? 'border-secondary text-secondary ring-secondary/10 dark:ring-secondary/30 bg-card scale-110 border ring-4'
                      : isPast
                        ? 'bg-action text-action-foreground border-transparent'
                        : 'text-secondary border-border bg-card',
                  )}
                >
                  <div className="-rotate-45">{isPast ? <Check size={18} /> : <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />}</div>
                </div>
                <span className={cn('mt-6 block text-xs font-bold whitespace-nowrap', isActive ? 'text-brand-ink' : isPast ? 'text-ink' : 'text-ink-muted')}>
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
        {/* Phones and tablets: one line of the trip, the save status at its end. */}
        <div className="border-border bg-card mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-2xl border px-4 py-2">
          <p className="text-brand-ink min-w-0 py-2 text-sm font-bold">
            {cityRoute(DRAFT.from, DRAFT.to, lang)} <span className="text-ink-muted font-semibold">· {day(DRAFT.departs, lang)} · {t.acc.pax2}</span>
          </p>
          {status}
        </div>
      </div>
    </aside>
  );
}

/** reservation/index.tsx: hero, steps, step column, summary pane, phone total bar. */
export function CheckoutFrame({
  active,
  status,
  children,
  summary,
  mobileBar,
}: {
  active: number;
  status: ReactNode;
  children: ReactNode;
  summary: ReactNode;
  mobileBar: ReactNode;
}) {
  const { t } = useText();
  return (
    <div className="bg-background text-foreground min-h-screen overflow-clip pb-40 lg:pb-20">
      <HeroBand title={t.co.heroTitle} crumbs={t.co.crumbs} signedIn />
      <div className="container mx-auto flex flex-col gap-8 px-4 pt-8 lg:gap-12 xl:flex-row">
        <StepNav active={active} status={status} />
        <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-row">
          <div className="min-w-0 flex-1">{children}</div>
          <div className="hidden lg:block">{summary}</div>
          {mobileBar}
        </div>
      </div>
    </div>
  );
}

/** WizardFooter: Back on one side, the step's action on the other; an optional line above them. */
export function WizardFooter({ next, back = true, above }: { next: ReactNode; back?: boolean; above?: ReactNode }) {
  const { t } = useText();
  return (
    <div className="border-border mt-10 border-t pt-8">
      {above}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className={cn(BACK_BUTTON, !back && 'pointer-events-none opacity-0')}>
          {t.co.back}
        </button>
        {next}
      </div>
    </div>
  );
}

export function NextButton({ label, describedBy }: { label: string; describedBy?: string }) {
  return (
    <button type="button" id="checkout-next" aria-describedby={describedBy} className={NEXT_BUTTON}>
      {label}
    </button>
  );
}

/* ───────────────────────── Step 1: passengers ───────────────────────── */

function Field({ label, value, onEdit, dir }: { label: string; value: string; onEdit?: () => void; dir?: 'ltr' }) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-brand-ink px-0.5 text-sm font-semibold">
        {label}
      </label>
      <div className="border-border bg-background text-ink focus-within:border-action focus-within:ring-action/15 hover:border-ink-muted flex h-12 w-full items-center rounded-xl border px-3.5 text-sm font-medium shadow-xs transition focus-within:ring-4">
        <input id={id} dir={dir} defaultValue={value} onChange={onEdit} className="min-w-0 flex-1 bg-transparent text-start outline-none" />
      </div>
    </div>
  );
}

export function PassengersStep({ onEdit, footer }: { onEdit?: () => void; footer: ReactNode }) {
  const { t, lang } = useText();
  return (
    <div className="space-y-8">
      {PASSENGERS.map((p, index) => (
        <StepCard key={p.passport} icon={User} title={fill(t.co.passenger, { n: index + 1 })}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.co.first} value={p.first[lang]} onEdit={onEdit} />
            <Field label={t.co.last} value={p.last[lang]} onEdit={onEdit} />
            <Field label={t.co.dob} value={p.dob} dir="ltr" onEdit={onEdit} />
            <Field label={t.co.passport} value={p.passport} dir="ltr" onEdit={onEdit} />
          </div>
        </StepCard>
      ))}
      {footer}
    </div>
  );
}

/* ───────────────────────── Step 3: review ───────────────────────── */

function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
      <span className="text-ink-muted">{label}</span>
      <span className="text-foreground text-end font-medium">{children}</span>
    </div>
  );
}

/**
 * The review step drawn from the saved booking. With `scenario`, values the airline changed are marked in place;
 * ids make them stops of "Show where".
 */
export function ReviewStep({
  scenario = 'same',
  marked = false,
  top,
  footer,
}: {
  scenario?: ChangeScenario;
  marked?: boolean;
  top?: ReactNode;
  footer: ReactNode;
}) {
  const { t, lang } = useText();
  const r = resumeOf(scenario);
  const m = marked;
  const timeChanged = m && r.depTime !== DRAFT.depTime;
  const brandChanged = m && r.brand !== DRAFT.brand;
  const priceChanged = m && r.total !== DRAFT.seenTotal;
  const extras = (r.seatKept ? DRAFT.seatPrice : 0) + DRAFT.bagPrice;
  const priceNote = r.total < DRAFT.seenTotal ? t.ch.lower : undefined;
  const pax = PASSENGERS[0];

  return (
    <div className="space-y-8">
      {top}
      <StepCard icon={Plane} title={t.co.flightTitle} aside={<span dir="ltr" className="bg-secondary/10 text-secondary w-fit rounded-full px-3 py-1 text-xs font-bold">{DRAFT.from} → {DRAFT.to}</span>}>
        <p className="text-ink-muted text-xs font-semibold">
          {t.co.outbound} · {day(DRAFT.departs, lang)}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-brand-ink text-2xl font-semibold tracking-tight">
            {timeChanged ? (
              <Mark id="m-time" was={DRAFT.depTime}>
                <Amount>{r.depTime}</Amount>
              </Mark>
            ) : (
              <Amount>{r.depTime}</Amount>
            )}
            <span className="text-ink-muted ms-2 text-sm font-semibold" dir="ltr">{DRAFT.from}</span>
          </span>
          <span className="border-border-strong w-10 border-t border-dashed" aria-hidden />
          <span className="text-brand-ink text-2xl font-semibold tracking-tight">
            {timeChanged ? (
              <Mark was={DRAFT.arrTime}>
                <Amount>{r.arrTime}</Amount>
              </Mark>
            ) : (
              <Amount>{r.arrTime}</Amount>
            )}
            <span className="text-ink-muted ms-2 text-sm font-semibold" dir="ltr">{DRAFT.to}</span>
          </span>
        </div>
        <p className="text-ink-muted mt-2 text-xs">
          {AIRLINE[DRAFT.carrier][lang]} • <bdi dir="ltr">{DRAFT.flight}</bdi> • {t.co.direct} • {DRAFT.duration[lang]}
        </p>
        <div className="border-border mt-5 space-y-3 border-t pt-4">
          <Row label={t.co.fareType}>
            {brandChanged ? (
              <Mark id="m-brand" was={BRAND[DRAFT.brand][lang]}>
                {BRAND[r.brand][lang]}
              </Mark>
            ) : (
              BRAND[r.brand][lang]
            )}
          </Row>
          <Row label={t.co.baggage}>
            {brandChanged ? (
              <Mark id="m-bag" was={t.co.baggageNone}>
                {t.co.baggage23}
              </Mark>
            ) : r.brand === 'classic' ? (
              t.co.baggage23
            ) : (
              t.co.baggageNone
            )}
          </Row>
        </div>
      </StepCard>

      <StepCard icon={UsersRound} title={t.co.travellersTitle}>
        <ul className="space-y-2 text-sm font-semibold text-ink">
          {PASSENGERS.map((p) => (
            <li key={p.passport}>
              {p.first[lang]} {p.last[lang]}
            </li>
          ))}
        </ul>
      </StepCard>

      <StepCard icon={Armchair} title={t.co.extrasTitle}>
        <div className="space-y-3">
          <Row
            label={
              m && !r.seatKept ? (
                <Mark id="m-seat" note={fill(t.ch.removed, { amount: money(DRAFT.seatPrice, lang) })}>
                  <s>{fill(t.co.seat, { seat: DRAFT.seat, name: pax.first[lang] })}</s>
                </Mark>
              ) : (
                fill(t.co.seat, { seat: DRAFT.seat, name: pax.first[lang] })
              )
            }
          >
            {r.seatKept ? <Amount>{money(DRAFT.seatPrice, lang)}</Amount> : <s className="text-ink-muted"><Amount>{money(DRAFT.seatPrice, lang)}</Amount></s>}
          </Row>
          <Row label={t.co.bag}>
            <Amount>{money(DRAFT.bagPrice, lang)}</Amount>
          </Row>
        </div>
      </StepCard>

      <StepCard icon={ReceiptText} title={t.co.priceTitle}>
        <div className="space-y-3">
          <Row label={t.co.fare}><Amount>{money(r.fare, lang)}</Amount></Row>
          <Row label={t.co.taxes}><Amount>{money(DRAFT.taxes, lang)}</Amount></Row>
          <Row label={t.co.extras}><Amount>{money(extras, lang)}</Amount></Row>
          <div className="bg-secondary/5 -mx-2 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md px-4 py-4">
            <p className="text-brand-ink text-sm font-bold">{t.co.total}</p>
            <p className="text-brand-ink text-2xl leading-none font-bold">
              {priceChanged ? (
                <Mark id="m-price" was={money(DRAFT.seenTotal, lang)} note={priceNote} className="justify-end">
                  <Amount>{money(r.total, lang)}</Amount>
                </Mark>
              ) : (
                <Amount>{money(r.total, lang)}</Amount>
              )}
            </p>
          </div>
        </div>
        <label className="text-ink mt-5 flex items-start gap-3 text-sm font-medium">
          <span className="bg-secondary mt-0.5 flex size-5 shrink-0 items-center justify-center rounded text-white" aria-hidden>
            <Check className="size-3.5" strokeWidth={3} />
          </span>
          {t.co.terms}
        </label>
      </StepCard>
      {footer}
    </div>
  );
}

/** PriceLockBar (review/payment, while the airline holds the price). */
export function PriceLockBar() {
  const { t } = useText();
  return (
    <div role="timer" className="border-border bg-card/90 mb-2 rounded-2xl border text-sm shadow-xs">
      <div className="flex items-center gap-3.5 px-4 py-3">
        <span className="text-secondary relative flex h-12 w-12 shrink-0 items-center justify-center">
          <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="24" cy="24" r="21" fill="none" strokeWidth="3.5" className="stroke-border" />
            <circle cx="24" cy="24" r="21" fill="none" strokeWidth="3.5" strokeLinecap="round" stroke="currentColor" strokeDasharray="132" strokeDashoffset="40" />
          </svg>
          <Clock className="size-4.5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-foreground font-semibold">
            {fill(t.co.holdHeld, { time: '' }).trim()}{' '}
            <span dir="ltr" className="bg-secondary/10 text-secondary mx-1 inline-block rounded-lg px-2 py-0.5 text-sm font-bold tabular-nums">
              12:30
            </span>
          </p>
          <p className="text-ink-muted mt-0.5 text-xs">{t.co.holdHint}</p>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Summary pane + phone bar ───────────────────────── */

export function SummaryPane({ scenario = 'same', marked = false, checking = false }: { scenario?: ChangeScenario; marked?: boolean; checking?: boolean }) {
  const { t, lang } = useText();
  const r = resumeOf(scenario);
  const extras = (r.seatKept ? DRAFT.seatPrice : 0) + DRAFT.bagPrice;
  const timeChanged = marked && r.depTime !== DRAFT.depTime;
  const priceChanged = marked && r.total !== DRAFT.seenTotal;
  const rows: Array<[string, number]> = [
    [t.co.fare, r.fare],
    [t.co.taxes, DRAFT.taxes],
    [t.co.extras, extras],
  ];
  return (
    <aside className="sticky top-[calc(var(--sb-h,0px)+1.5rem)] w-full shrink-0 lg:w-[380px]">
      <div className="border-border bg-card overflow-hidden rounded-2xl border">
        <div className="border-border bg-surface-2 flex items-center justify-between gap-3 border-b px-6 py-5">
          <div>
            <h4 className="text-brand-ink text-lg font-bold">{t.co.summaryTitle}</h4>
            <p className="text-ink-muted mt-1 text-xs">{t.co.summaryMeta}</p>
          </div>
          <span dir="ltr" className="bg-secondary/10 text-secondary shrink-0 rounded-full px-3 py-1 text-xs font-bold">
            {DRAFT.from} → {DRAFT.to}
          </span>
        </div>
        <div className="border-border border-b p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="bg-secondary/10 text-secondary rounded-md px-2 py-1 text-xs font-bold">{t.co.outbound}</span>
            <span className="text-ink-muted text-xs font-bold">{AIRLINE[DRAFT.carrier][lang]}</span>
          </div>
          <div className="mt-6 mb-2 flex items-center justify-between">
            {[
              [r.depTime, DRAFT.depTime, DRAFT.from],
              [r.arrTime, DRAFT.arrTime, DRAFT.to],
            ].map(([now, before, code], index) => (
              <div key={code} className={cn('w-[96px] text-center', index === 1 && 'order-3')}>
                <p className="text-ink-muted mb-2 truncate text-xs font-medium">{day(DRAFT.departs, lang)}</p>
                <p className="text-brand-ink mb-3 text-3xl leading-none font-medium tracking-tight dark:text-white">
                  {timeChanged ? (
                    <Mark was={before} block>
                      <Amount>{now}</Amount>
                    </Mark>
                  ) : (
                    <Amount>{now}</Amount>
                  )}
                </p>
                <span className="border-border/60 bg-surface-3/80 text-ink inline-block rounded-lg border px-3 py-1.5 text-xs font-semibold shadow-sm">{code}</span>
              </div>
            ))}
            <div className="order-2 flex flex-1 flex-col items-center px-2">
              <span className="bg-info-soft text-ink-muted mb-3 rounded-full px-3 py-1 text-xs font-bold">{DRAFT.duration[lang]}</span>
              <span className="relative flex w-full items-center justify-center">
                <span className="border-border-strong absolute w-[80%] border-t-[1.5px] border-dashed" />
                <span className="border-border bg-card relative flex h-8 w-8 items-center justify-center rounded-full border rtl:-scale-x-100">
                  <Plane size={14} className="text-ink-subtle rotate-45" />
                </span>
              </span>
              <span className="text-ink-muted mt-2 text-xs font-medium">{t.co.direct}</span>
            </div>
          </div>
          <p className="text-ink-muted mt-3 text-center text-xs">
            {AIRLINE[DRAFT.carrier][lang]} • <bdi dir="ltr">{DRAFT.flight}</bdi> • {BRAND[r.brand][lang]}
          </p>
        </div>
        <div className="space-y-3 px-6 py-6">
          {rows.map(([label, amount]) => (
            <div key={label} className="flex items-center justify-between gap-4 text-sm">
              <span className="text-ink-muted">{label}</span>
              <span className="text-foreground font-medium">{checking ? <span className="bg-surface-3 inline-block h-4 w-16 animate-pulse rounded motion-reduce:animate-none" /> : <Amount>{money(amount, lang)}</Amount>}</span>
            </div>
          ))}
          <div className="bg-secondary/5 -mx-2 mt-4 flex items-center justify-between gap-2 rounded-md px-4 py-4">
            <p className="text-brand-ink text-sm font-bold">{checking ? t.check.lastSeen : t.co.total}</p>
            <p className="text-brand-ink text-2xl leading-none font-bold">
              {priceChanged ? (
                <Mark was={money(DRAFT.seenTotal, lang)} block>
                  <Amount>{money(r.total, lang)}</Amount>
                </Mark>
              ) : (
                <Amount>{money(checking ? DRAFT.seenTotal : r.total, lang)}</Amount>
              )}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

/** MobileTotalBar: the total above the bottom of the screen; the old total struck beside a changed one. */
export function MobileTotalBar({ scenario = 'same', marked = false, checking = false }: { scenario?: ChangeScenario; marked?: boolean; checking?: boolean }) {
  const { t, lang } = useText();
  const r = resumeOf(scenario);
  const changed = marked && r.total !== DRAFT.seenTotal;
  return (
    <div className="fixed inset-x-0 bottom-3 z-30 px-3 lg:hidden">
      <div className="border-border bg-card mx-auto flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-start shadow-lg">
        <span className="min-w-0">
          <span className="text-ink-muted block text-xs font-semibold">{checking ? t.check.lastSeen : t.co.total}</span>
          <span className="flex flex-wrap items-baseline gap-x-2">
            <Amount className="text-brand-ink block text-lg leading-tight font-bold">{money(checking ? DRAFT.seenTotal : r.total, lang)}</Amount>
            {changed && (
              <span className="text-ink-muted text-xs font-semibold">
                ({fill(t.ch.was, { value: money(DRAFT.seenTotal, lang) })})
              </span>
            )}
          </span>
        </span>
        <span className="bg-secondary/10 text-secondary flex shrink-0 items-center gap-2 rounded-full py-1.5 ps-3 pe-1.5 text-sm font-bold">
          <ReceiptText className="size-4" aria-hidden />
          {t.co.priceDetails}
          <span className="bg-secondary flex h-6 w-6 items-center justify-center rounded-full text-white shadow-sm">
            <ChevronUp className="size-3.5" aria-hidden />
          </span>
        </span>
      </div>
    </div>
  );
}
