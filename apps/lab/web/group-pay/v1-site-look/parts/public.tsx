/**
 * Pieces 4 and 5: the public page `/[locale]/pots/[token]` (short link `/g/<code>`), no session. Built like
 * SharedTripPage (Panel, gone state with Link2Off) with the pot's progress, countdown and recent contributions.
 * The layout follows its own width (container queries), so the same page is the desktop piece and, inside a 390 px
 * frame, the phone piece with the sticky contribute bar.
 */
import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeftRight,
  CalendarDays,
  CircleCheck,
  CircleHelp,
  CircleSlash,
  EyeOff,
  Flag,
  HandHeart,
  Hourglass,
  Link2Off,
  Lock,
  Plane,
  Quote,
  ShieldCheck,
  Timer,
  Users,
} from 'lucide-react';
import { Skeleton } from '@web/components/ui/skeleton';
import { cn } from '@lab/utils';
import { LEFT_AT_OPEN_MS, POT, RECENT, dateTime, fill, money, shortDate, useCountdown, useText } from './data';
import { Amount, CTA, DialogStage, FOCUS, IconBox, Initial, Pill, ProgressBar, Rich, SandboxNote } from './ui';
import { Field, SURFACE } from './form';
import { HeroBand } from './site';

export type PublicState = 'open' | 'openWindow' | 'funded' | 'expired' | 'cancelled' | 'stopped' | 'loading';

const CARD = 'border-border bg-card rounded-3xl border';

function Countdown({ compact }: { compact?: boolean }) {
  const { t, lang } = useText();
  const left = useCountdown(LEFT_AT_OPEN_MS);
  if (compact) {
    return (
      <p role="timer" className="bg-surface-2 text-ink flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-3 text-sm font-semibold">
        <span className="flex items-center gap-2">
          <Hourglass className="text-action-ink size-4" aria-hidden />
          {fill(t.common.leftHm, { h: left.h, m: left.m })}
        </span>
        <span className="text-ink-muted text-xs">{fill(t.pub.until, { date: shortDate(POT.deadline, lang) })}</span>
      </p>
    );
  }
  const tiles: Array<[number, string]> = [
    [left.h, t.common.hours],
    [left.m, t.common.minutes],
    [left.s, t.common.seconds],
  ];
  return (
    <div className="bg-surface-2 rounded-2xl p-4">
      <p className="text-ink flex items-center gap-2 text-sm font-bold">
        <Hourglass className="text-action-ink size-4" aria-hidden />
        {t.pub.endsIn}
      </p>
      <div role="timer" aria-label={fill(t.pub.endsLine, { h: left.h, m: left.m, date: dateTime(POT.deadline, lang) })} className="mt-3 grid grid-cols-3 gap-2">
        {tiles.map(([value, label]) => (
          <div key={label} className="border-border bg-card rounded-xl border py-3 text-center">
            <span className="text-brand-ink block text-2xl leading-none font-bold tabular-nums" dir="ltr">
              {left.pad(value)}
            </span>
            <span className="text-ink-muted mt-1.5 block text-xs font-medium">{label}</span>
          </div>
        ))}
      </div>
      <p className="text-ink-muted mt-3 text-center text-xs">{fill(t.pub.endsLine, { h: left.h, m: left.m, date: dateTime(POT.deadline, lang) })}</p>
    </div>
  );
}

function HowItWorks() {
  const { t } = useText();
  const [open, setOpen] = useState(false);
  const still = useReducedMotion();
  return (
    <div>
      <button type="button" aria-expanded={open} aria-controls="gp-how" onClick={() => setOpen(!open)} className={cn('text-ink-muted hover:text-ink inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md text-sm font-semibold', FOCUS)}>
        <CircleHelp className="size-4" aria-hidden />
        {t.pub.how}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ol
            id="gp-how"
            initial={still ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={still ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            {t.pub.howSteps.map((step, index) => (
              <li key={step} className="text-ink flex items-start gap-3 py-1.5 text-sm leading-relaxed">
                <span className="bg-action-soft text-action-ink flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold">{index + 1}</span>
                {step}
              </li>
            ))}
          </motion.ol>
        )}
      </AnimatePresence>
    </div>
  );
}

function ReportDialog({ onClose }: { onClose: () => void }) {
  const { t } = useText();
  const [reason, setReason] = useState<'FRAUD' | 'SPAM' | 'OTHER'>('FRAUD');
  const [sent, setSent] = useState(false);
  return (
    <DialogStage labelledBy="gp-report-title" describedBy="gp-report-text" onClose={onClose}>
      <div className="flex items-start gap-3.5 pe-12">
        <IconBox icon={Flag} tone="danger" />
        <div>
          <h2 id="gp-report-title" className="text-brand-ink text-lg font-bold">
            {t.pub.reportTitle}
          </h2>
          <p id="gp-report-text" className="text-ink-muted mt-1 text-sm">
            {t.pub.reportText}
          </p>
        </div>
      </div>
      {sent ? (
        <p role="status" className="border-success/30 bg-success-soft text-success-ink mt-6 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold">
          <CircleCheck className="size-4" aria-hidden />
          {t.pub.reported}
        </p>
      ) : (
        <form
          className="mt-6 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            setSent(true);
          }}
        >
          <div role="radiogroup" aria-labelledby="gp-report-title" className="grid gap-2">
            {(['FRAUD', 'SPAM', 'OTHER'] as const).map((key) => (
              <label
                key={key}
                className={cn(
                  'flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 text-sm font-semibold has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-secondary/40',
                  reason === key ? 'border-action bg-action-soft/40 text-brand-ink' : 'border-border text-ink',
                )}
              >
                <input type="radio" name="reason" className="sr-only" checked={reason === key} onChange={() => setReason(key)} />
                <span aria-hidden className={cn('flex size-5 items-center justify-center rounded-full border-2', reason === key ? 'border-action' : 'border-border-strong')}>
                  {reason === key && <span className="bg-action size-2.5 rounded-full" />}
                </span>
                {t.pub.reasons[key]}
              </label>
            ))}
          </div>
          <Field label={t.pub.details}>
            {({ id }) => (
              <div className={cn(SURFACE, 'h-auto min-h-[80px] items-start py-3')}>
                <textarea id={id} rows={2} maxLength={500} className="min-w-0 flex-1 resize-none bg-transparent outline-none" />
              </div>
            )}
          </Field>
          <TurnstileBox />
          <button type="submit" className={cn(CTA, 'w-full')}>
            {t.pub.sendReport}
          </button>
        </form>
      )}
    </DialogStage>
  );
}

/** Cloudflare Turnstile placeholder: the real widget is an iframe the lab cannot load. */
export function TurnstileBox({ checked: controlled, onChange }: { checked?: boolean; onChange?: (next: boolean) => void }) {
  const { t } = useText();
  const [own, setOwn] = useState(false);
  const checked = controlled ?? own;
  const setChecked = onChange ?? setOwn;
  return (
    <div className="border-border bg-surface-2 flex h-16 w-full max-w-[300px] items-center justify-between gap-3 rounded-md border px-3">
      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
        <span
          aria-hidden
          className={cn(
            'peer-focus-visible:ring-secondary/40 flex size-7 items-center justify-center rounded-full border-2 peer-focus-visible:ring-4',
            checked ? 'border-success bg-success text-white' : 'border-border-strong bg-card',
          )}
        >
          {checked && <CircleCheck className="size-4" />}
        </span>
        <span className="text-ink">{t.contrib.robot}</span>
      </label>
      <span className="text-end leading-tight" dir="ltr">
        <span className="text-highlight-ink block text-[11px] font-bold">Turnstile</span>
        <span className="text-ink-muted block text-[10px]">{t.contrib.turnstilePrivacy}</span>
      </span>
    </div>
  );
}

function ProgressCard({ state, onContribute, onReport }: { state: PublicState; onContribute: () => void; onReport: () => void }) {
  const { t, lang } = useText();
  const funded = state === 'funded';
  const ended = state === 'expired' || state === 'cancelled';
  const collected = funded ? POT.target : POT.collected;
  const percent = funded ? 100 : POT.percent;
  const name = POT.ownerFirstName[lang];
  return (
    <section aria-labelledby="gp-progress" className={cn(CARD, 'p-5 sm:p-6')}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p id="gp-progress" className="text-ink-muted text-sm font-semibold">
            {t.common.collected}
          </p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <Amount className="text-brand-ink text-4xl font-extrabold tracking-tight">{money(collected, lang)}</Amount>
            <span className="text-ink-muted text-sm">
              <Rich text={t.common.of} vars={{ amount: <Amount>{money(POT.target, lang)}</Amount> }} />
            </span>
          </p>
        </div>
        {funded ? (
          <Pill tone="success">{t.pub.fundedPill}</Pill>
        ) : (
          <span className="bg-action-soft text-action-ink rounded-full px-2.5 py-1 text-xs font-bold tabular-nums">{fill(t.common.percent, { n: percent })}</span>
        )}
      </div>
      <ProgressBar percent={percent} label={t.common.collected} className={cn('mt-4', ended && 'opacity-50')} />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-ink-muted">
          {t.common.remaining} <Amount className="text-ink font-bold">{money(funded ? 0 : POT.remaining, lang)}</Amount>
        </span>
        <span className="text-ink-muted">{fill(t.common.contributors, { n: funded ? 6 : POT.contributorsCount })}</span>
      </div>

      <div className="mt-5">
        {funded ? (
          <div className="border-success/30 bg-success-soft/60 rounded-2xl border p-4 text-center">
            <CircleCheck className="text-success-ink mx-auto size-7" aria-hidden />
            <p className="text-brand-ink mt-2 font-bold">{t.pub.fundedTitle}</p>
            <p className="text-ink mt-1 text-sm">{fill(t.pub.fundedText, { name })}</p>
          </div>
        ) : ended ? (
          <div className="bg-surface-2 rounded-2xl p-4">
            <p className="text-brand-ink flex items-center gap-2 font-bold">
              {state === 'expired' ? <Hourglass className="text-ink-muted size-5" aria-hidden /> : <CircleSlash className="text-ink-muted size-5" aria-hidden />}
              {state === 'expired' ? t.pub.expiredTitle : fill(t.pub.cancelledTitle, { name })}
            </p>
            <p className="text-ink mt-1.5 text-sm leading-relaxed">{state === 'expired' ? t.pub.expiredText : t.pub.cancelledText}</p>
          </div>
        ) : (
          <>
            <div className="hidden @4xl:block">
              <Countdown />
            </div>
            <div className="@4xl:hidden">
              <Countdown compact />
            </div>
          </>
        )}
      </div>

      <div className="mt-5 hidden @4xl:block">
        {funded || ended ? (
          <button type="button" disabled className={cn(CTA, 'w-full')}>
            <Lock className="size-4" aria-hidden />
            {t.pub.closedButton}
          </button>
        ) : (
          <>
            <button type="button" onClick={onContribute} className={cn(CTA, 'w-full')}>
              <HandHeart className="size-5" aria-hidden />
              {t.pub.contribute}
            </button>
            <p className="text-ink-muted mt-2.5 flex items-center justify-center gap-1.5 text-xs">
              <Lock className="size-3.5" aria-hidden />
              {t.pub.noAccount}
            </p>
          </>
        )}
      </div>

      <div className="border-border mt-4 flex flex-wrap items-start justify-between gap-x-4 border-t pt-2">
        <HowItWorks />
        <button type="button" onClick={onReport} className={cn('text-ink-muted hover:text-danger-ink inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md text-sm font-semibold', FOCUS)}>
          <Flag className="size-4" aria-hidden />
          {t.pub.report}
        </button>
      </div>
    </section>
  );
}

function TripCard({ state }: { state: PublicState }) {
  const { t, lang } = useText();
  const name = POT.ownerFirstName[lang];
  const windowMode = state === 'openWindow';
  const legs = [
    { label: t.trip.outbound, date: t.trip.outDate, leg: POT.trip.out },
    { label: t.trip.inbound, date: t.trip.inDate, leg: POT.trip.back },
  ];
  return (
    <section aria-labelledby="gp-owner" className={cn(CARD, 'p-5 sm:p-6')}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="bg-brand text-brand-foreground flex size-14 shrink-0 items-center justify-center rounded-full text-2xl font-bold" aria-hidden>
            {name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <h2 id="gp-owner" className="text-brand-ink text-lg font-bold sm:text-xl">
              {fill(t.pub.ownerTitle, { name })}
            </h2>
            <p className="text-ink-muted text-sm">{fill(t.pub.organiser, { ago: t.pub.ago6h })}</p>
          </div>
        </div>
        {windowMode ? (
          <span className="border-warning/40 bg-warning-soft text-warning-ink inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold">
            <Timer className="size-3.5" aria-hidden />
            {t.pub.window}
          </span>
        ) : (
          <span className="border-success/40 bg-success-soft text-success-ink inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold">
            <ShieldCheck className="size-3.5" aria-hidden />
            {t.pub.held}
          </span>
        )}
      </div>

      <blockquote className="bg-surface-2 text-ink mt-5 flex items-start gap-3 rounded-2xl px-4 py-3.5 text-sm leading-relaxed font-medium">
        <Quote className="text-ink-subtle mt-0.5 size-4 shrink-0 rtl:-scale-x-100" aria-hidden />
        {t.create.messageDefault}
      </blockquote>

      <div className="border-border mt-5 border-t border-dashed pt-5">
        <div className="flex items-center gap-3">
          <div className="text-start">
            <span className="text-brand-ink block text-2xl font-bold" dir="ltr">
              RUH
            </span>
            <span className="text-ink-muted text-xs">{t.trip.ruh}</span>
          </div>
          <span className="relative flex flex-1 items-center">
            <span className="border-border-strong w-full border-t border-dashed" />
            <span className="bg-action-soft text-action-ink absolute inset-x-0 mx-auto flex size-8 items-center justify-center rounded-full">
              <ArrowLeftRight className="size-4" aria-hidden />
            </span>
          </span>
          <div className="text-end">
            <span className="text-brand-ink block text-2xl font-bold" dir="ltr">
              IST
            </span>
            <span className="text-ink-muted text-xs">{t.trip.ist}</span>
          </div>
        </div>
        <div className="mt-4 grid gap-3 @2xl:grid-cols-2">
          {legs.map(({ label, date, leg }) => (
            <div key={label} className="border-border rounded-2xl border p-4">
              <p className="text-action-ink text-xs font-bold">{label}</p>
              <p className="text-brand-ink mt-1 flex items-center gap-1.5 text-sm font-bold">
                <CalendarDays className="text-ink-muted size-4" aria-hidden />
                {date}
              </p>
              <p className="text-ink-muted mt-1 text-xs" dir="ltr">
                {leg.flight} · {leg.dep} → {leg.arr}
              </p>
            </div>
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-2">
          {[
            [Plane, t.trip.airline],
            [Users, t.trip.travellers],
            [EyeOff, t.trip.namesHidden],
          ].map(([Icon, label]) => {
            const I = Icon as typeof Plane;
            return (
              <li key={label as string} className="bg-surface-2 text-ink inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold">
                <I className="text-ink-muted size-3.5 rtl:-scale-x-100" aria-hidden />
                {label as string}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function RecentCard({ state }: { state: PublicState }) {
  const { t, lang } = useText();
  const funded = state === 'funded';
  const list = funded
    ? [{ name: { ar: 'نورة', en: 'Noura' }, amount: 340, ago: { ar: 'قبل 10 دقائق', en: '10 minutes ago' } }, ...RECENT].slice(0, 5)
    : RECENT;
  return (
    <section aria-labelledby="gp-recent" className={cn(CARD, 'p-5 sm:p-6')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="gp-recent" className="text-brand-ink flex items-center gap-2 text-lg font-bold">
          {t.pub.recent}
          <span className="bg-surface-3 text-ink rounded-full px-2 py-0.5 text-xs font-bold">{funded ? 6 : POT.contributorsCount}</span>
        </h2>
        <span className="text-ink-muted text-xs">{t.pub.newest}</span>
      </div>
      <ul className="mt-4 grid gap-2 @2xl:grid-cols-2">
        {list.map((item, index) => {
          const name = item.name ? item.name[lang] : t.common.aFriend;
          return (
            <li key={index} className="border-border flex items-center gap-3 rounded-2xl border px-4 py-3">
              <Initial name={item.name ? name : null} tone={item.name ? (index % 2 ? 'gold' : 'action') : 'neutral'} />
              <span className="min-w-0 flex-1">
                <span className="text-ink block truncate text-sm font-bold">{name}</span>
                <span className="text-ink-muted block text-xs">{item.ago[lang]}</span>
              </span>
              <Amount className="text-action-ink text-sm font-bold">{money(item.amount, lang)}</Amount>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function LoadingPage() {
  const { t } = useText();
  return (
    <div role="status" aria-label={t.pub.loading} className="grid gap-5 @4xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="space-y-5">
        <Skeleton className="h-80 w-full rounded-3xl" />
        <Skeleton className="h-48 w-full rounded-3xl" />
      </div>
      <Skeleton className="h-96 w-full rounded-3xl" />
    </div>
  );
}

export function PublicPage({
  state,
  sandbox,
  phone = false,
  onContribute,
}: {
  state: PublicState;
  sandbox: boolean;
  phone?: boolean;
  onContribute: () => void;
}) {
  const { t, lang } = useText();
  const [report, setReport] = useState(false);
  const name = POT.ownerFirstName[lang];
  const open = state === 'open' || state === 'openWindow';

  return (
    <div className="@container bg-background text-foreground relative min-h-full">
      <HeroBand
        center
        signedIn={false}
        active={-1}
        phone={phone}
        className="h-[320px] @4xl:h-[340px]"
        badge={
          state !== 'stopped' ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold">
              <Users className="size-3.5" aria-hidden />
              {t.pub.badge}
            </span>
          ) : undefined
        }
        title={state !== 'stopped' ? fill(t.pub.title, { name }) : undefined}
        sub={state !== 'stopped' ? t.pub.sub : undefined}
      />
      <div className="relative z-10 container mx-auto -mt-12 px-4 pb-16 @4xl:-mt-16">
        {sandbox && <SandboxNote className="mb-4" />}
        {state === 'loading' ? (
          <LoadingPage />
        ) : state === 'stopped' ? (
          <section className="border-border bg-card mx-auto max-w-3xl rounded-3xl border px-6 py-8 sm:px-10">
            <div className="border-border mb-7 flex items-start gap-4 border-b border-dashed pb-6">
              <IconBox icon={Link2Off} size="lg" />
              <div className="min-w-0 text-start">
                <h1 className="text-brand-ink text-xl font-bold tracking-tight sm:text-2xl">{t.pub.goneTitle}</h1>
                <p className="text-ink-muted mt-1.5 text-sm leading-relaxed">{t.pub.goneText}</p>
              </div>
            </div>
            <a href="#" onClick={(event) => event.preventDefault()} className={cn(CTA, 'min-h-11 text-sm')}>
              {t.pub.home}
            </a>
          </section>
        ) : (
          <div className="grid items-start gap-5 @4xl:grid-cols-[minmax(0,1fr)_400px]">
            <div className="order-1 @4xl:sticky @4xl:top-[calc(var(--sb-h,0px)+1.5rem)] @4xl:order-2">
              <ProgressCard state={state} onContribute={onContribute} onReport={() => setReport(true)} />
            </div>
            <div className="order-2 flex flex-col gap-5 @4xl:order-1">
              <TripCard state={state} />
              {/* Phone: the contributions come right after the progress (mockup 05). */}
              <div className="order-first @4xl:order-none">
                <RecentCard state={state} />
              </div>
            </div>
          </div>
        )}
      </div>

      {open && (
        <div className="border-border bg-card/95 sticky bottom-0 z-20 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md @4xl:hidden">
          <div className="text-ink-muted mb-2 flex items-center justify-between gap-2 text-xs">
            <span>
              {t.common.remaining} <Amount className="text-ink font-bold">{money(POT.remaining, lang)}</Amount>
            </span>
            <span className="flex items-center gap-1">
              <Lock className="size-3.5" aria-hidden />
              {t.pub.noAccount.split('·')[0].trim()}
            </span>
          </div>
          <button type="button" onClick={onContribute} className={cn(CTA, 'w-full')}>
            <HandHeart className="size-5" aria-hidden />
            {t.pub.contribute}
          </button>
        </div>
      )}

      {report && <ReportDialog onClose={() => setReport(false)} />}
    </div>
  );
}

/** Piece 5: the same page inside a phone-sized frame, so the phone layout reads at any lab width. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="bg-surface-2 flex min-h-[calc(100dvh-var(--sb-h,0px))] justify-center px-2 py-6 sm:py-10">
      <div className="border-surface-inverse bg-background h-[800px] max-h-[calc(100dvh-var(--sb-h,0px)-3rem)] w-[390px] max-w-full overflow-y-auto rounded-[2.5rem] border-[10px] shadow-2xl">
        {children}
      </div>
    </div>
  );
}

