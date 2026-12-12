/**
 * Piece 1: the checkout payment step (reservation/index.tsx frame + steps/payment-form.tsx) with the new
 * "Collect the trip price with friends" card under the payment methods, placed and drawn like HoldOffer.
 */
import { useState, type ReactNode } from 'react';
import {
  Armchair,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronUp,
  ClipboardCheck,
  Clock,
  CreditCard,
  Lock,
  LogIn,
  Plane,
  ReceiptText,
  ShieldCheck,
  Timer,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { cn } from '@lab/utils';
import { POT, dateTime, fill, money, useText } from './data';
import { Amount, CTA, IconBox, Rich, SOFT_ACTION } from './ui';
import { HeroBand } from './site';

export type OfferMode = 'hold' | 'window' | 'guest';

const STEP_ICONS = [Users, Armchair, ClipboardCheck, CreditCard];

/** StepNavigation: a vertical list on wide screens, a row of icons below. Step 4 (payment) is active. */
function StepNav() {
  const { t } = useText();
  const active = 4;
  return (
    <aside className="w-full shrink-0 pt-2 xl:w-[260px]">
      <div className="sticky top-[calc(var(--sb-h,0px)+1.5rem)] hidden xl:block">
        <div className="relative z-0 flex flex-col gap-12">
          <div className="bg-action absolute start-[26px] top-7 bottom-7 -z-10 w-[3px] rounded-full" />
          {t.co.nav.map((item, index) => {
            const id = index + 1;
            const Icon = STEP_ICONS[index];
            const isActive = id === active;
            return (
              <div key={item.label} aria-current={isActive ? 'step' : undefined} className="relative flex w-full items-center gap-6 text-start">
                <div
                  className={cn(
                    'flex h-14 w-14 shrink-0 rotate-45 items-center justify-center rounded-2xl border-[3px]',
                    isActive
                      ? 'border-secondary text-secondary bg-card ring-secondary/10 scale-110 border ring-4'
                      : 'bg-action text-action-foreground border-transparent',
                  )}
                >
                  <div className="-rotate-45">{isActive ? <Icon size={20} strokeWidth={2.5} /> : <Check size={20} />}</div>
                </div>
                <div className="flex-1">
                  <span className="text-secondary mb-1 block text-xs font-bold">
                    {t.co.step} {id}
                  </span>
                  <span className={cn('block text-sm leading-tight font-bold', isActive ? 'text-brand-ink' : 'text-ink')}>{item.label}</span>
                  <span className="text-ink-muted mt-1 block text-xs font-medium">{item.desc}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="xl:hidden">
        <div className="no-scrollbar relative flex items-center justify-between overflow-x-auto overflow-y-hidden pt-2">
          <div className="bg-action absolute start-[10%] end-[10%] top-[28px] -z-10 h-[3px] rounded-full" />
          {t.co.nav.map((item, index) => {
            const id = index + 1;
            const Icon = STEP_ICONS[index];
            const isActive = id === active;
            return (
              <div key={item.label} aria-current={isActive ? 'step' : undefined} className="relative flex shrink-0 flex-col items-center px-2 sm:px-4">
                <div
                  className={cn(
                    'flex h-12 w-12 rotate-45 items-center justify-center rounded-2xl border-[3px]',
                    isActive ? 'border-secondary text-secondary ring-secondary/10 bg-card scale-110 border ring-4' : 'bg-action text-action-foreground border-transparent',
                  )}
                >
                  <div className="-rotate-45">{isActive ? <Icon size={18} strokeWidth={2.5} /> : <Check size={18} />}</div>
                </div>
                <span className={cn('mt-6 block text-xs font-bold whitespace-nowrap', isActive ? 'text-brand-ink' : 'text-ink')}>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

/** PriceLockBar while the airline holds the price. */
function PriceLockBar() {
  const { t } = useText();
  return (
    <div role="timer" className="border-border bg-card mb-4 rounded-2xl border text-sm shadow-xs">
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
            {t.co.held}{' '}
            <span dir="ltr" className="bg-secondary/10 text-secondary mx-1 inline-block rounded-lg px-2 py-0.5 text-sm font-bold tabular-nums">
              13:27
            </span>
          </p>
          <p className="text-ink-muted mt-0.5 text-xs">{t.co.heldHint}</p>
        </div>
      </div>
    </div>
  );
}

function MethodOption({
  checked,
  onPick,
  icon: Icon,
  title,
  sub,
  aside,
}: {
  checked: boolean;
  onPick: () => void;
  icon: typeof CreditCard;
  title: string;
  sub: string;
  aside?: ReactNode;
}) {
  return (
    <label
      className={cn(
        'flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-secondary/40',
        checked ? 'border-action bg-action-soft/40' : 'border-border bg-card hover:bg-surface-2',
      )}
    >
      <input type="radio" name="method" checked={checked} onChange={onPick} className="sr-only" />
      <span
        aria-hidden
        className={cn('flex size-5 shrink-0 items-center justify-center rounded-full border-2', checked ? 'border-action' : 'border-border-strong')}
      >
        {checked && <span className="bg-action size-2.5 rounded-full" />}
      </span>
      <span className="bg-surface-2 text-ink-muted flex size-9 shrink-0 items-center justify-center rounded-lg">
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-brand-ink block text-sm font-bold">{title}</span>
        <span className="text-ink-muted block text-xs">{sub}</span>
      </span>
      {aside}
    </label>
  );
}

/**
 * The new card. HOLD: the deadline chip says until when the price is guaranteed. WINDOW: 24 h to collect, the price
 * may change. Guest: the sign-in offer of HoldOffer (`BookingAuthLinks`) instead of a button that would be refused.
 */
export function GroupPayOffer({ mode, onStart }: { mode: OfferMode; onStart?: () => void }) {
  const { t, lang } = useText();
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;
  return (
    <section
      aria-labelledby="gp-offer-title"
      className="border-border bg-background relative overflow-hidden rounded-2xl border p-5 sm:p-6"
      data-testid="group-pay-offer"
    >
      <div className="mb-4 flex items-start gap-3.5">
        <IconBox icon={Users} />
        <div className="min-w-0">
          <h4 id="gp-offer-title" className="text-brand-ink flex flex-wrap items-center gap-2 text-base font-bold tracking-tight">
            {t.offer.title}
            <span className="bg-highlight-soft text-highlight-ink rounded-full px-2 py-0.5 text-[11px] font-bold">{t.common.newBadge}</span>
          </h4>
          <p className="text-ink-muted mt-1 text-sm leading-relaxed">{mode === 'window' ? t.offer.textWindow : t.offer.textHold}</p>
        </div>
      </div>
      {mode === 'guest' ? (
        <div>
          <p className="text-ink mb-3 text-sm leading-relaxed font-semibold">{t.offer.guest}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={SOFT_ACTION}>
              <LogIn className="size-4 rtl:-scale-x-100" aria-hidden />
              {t.site.signIn}
            </button>
            <button type="button" className={cn(SOFT_ACTION, 'border-border text-ink')}>
              <UserPlus className="size-4" aria-hidden />
              {t.site.signUp}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {mode === 'hold' ? (
            <span className="border-border bg-card text-ink inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-xs font-semibold">
              <ShieldCheck className="text-success-ink size-4" aria-hidden />
              {fill(t.offer.chipHold, { date: dateTime(POT.deadline, lang) })}
            </span>
          ) : (
            <span className="border-warning/40 bg-warning-soft text-warning-ink inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-xs font-semibold">
              <Timer className="size-4" aria-hidden />
              {t.offer.chipWindow}
            </span>
          )}
          <button type="button" onClick={onStart} className={SOFT_ACTION}>
            {t.offer.start}
            <Arrow className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </section>
  );
}

function SummaryPane() {
  const { t, lang } = useText();
  const rows: Array<[string, number]> = [
    [t.co.fare, POT.fare],
    [t.co.taxes, POT.taxes],
    [t.co.service, POT.service],
  ];
  const legs = [
    { label: t.trip.outbound, date: t.trip.outDate, from: 'RUH', to: 'IST', leg: POT.trip.out },
    { label: t.trip.inbound, date: t.trip.inDate, from: 'IST', to: 'RUH', leg: POT.trip.back },
  ];
  return (
    <aside className="sticky top-[calc(var(--sb-h,0px)+1.5rem)] w-full shrink-0 lg:w-[360px]">
      <div className="border-border bg-card overflow-hidden rounded-2xl border">
        <div className="border-border bg-surface-2 flex items-center justify-between gap-3 border-b px-6 py-5">
          <div>
            <h4 className="text-brand-ink text-lg font-bold">{t.co.summaryTitle}</h4>
            <p className="text-ink-muted mt-1 text-xs">{t.co.summaryMeta}</p>
          </div>
          <span dir="ltr" className="bg-secondary/10 text-secondary shrink-0 rounded-full px-3 py-1 text-xs font-bold">
            RUH ⇄ IST
          </span>
        </div>
        {legs.map(({ label, date, from, to, leg }) => (
          <div key={label} className="border-border border-b px-6 py-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="bg-secondary/10 text-secondary rounded-md px-2 py-1 text-xs font-bold">{label}</span>
              <span className="text-ink-muted text-xs font-bold" dir="ltr">
                TK
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              {[
                [leg.dep, from],
                [leg.arr, to],
              ].map(([time, code], index) => (
                <div key={code} className={cn('w-[96px] text-center', index === 1 && 'order-3')}>
                  <p className="text-ink-muted mb-1 truncate text-[11px] font-medium">{date}</p>
                  <p className="text-brand-ink text-2xl leading-none font-medium tracking-tight">
                    <Amount>{time}</Amount>
                  </p>
                  <span className="border-border/60 bg-surface-3/80 text-ink mt-2 inline-block rounded-lg border px-2.5 py-1 text-xs font-semibold">{code}</span>
                </div>
              ))}
              <div className="order-2 flex flex-1 flex-col items-center px-1">
                <span className="relative flex w-full items-center justify-center">
                  <span className="border-border-strong absolute w-[80%] border-t-[1.5px] border-dashed" />
                  <span className="border-border bg-card relative flex size-7 items-center justify-center rounded-full border rtl:-scale-x-100">
                    <Plane size={12} className="text-ink-subtle rotate-45" />
                  </span>
                </span>
                <span className="text-ink-muted mt-1.5 text-[11px] font-medium">{t.co.direct}</span>
              </div>
            </div>
            <p className="text-ink-muted mt-3 text-center text-xs">
              {t.trip.airline} • <bdi dir="ltr">{leg.flight}</bdi>
            </p>
          </div>
        ))}
        <div className="space-y-3 px-6 py-6">
          {rows.map(([label, amount]) => (
            <div key={label} className="flex items-center justify-between gap-4 text-sm">
              <span className="text-ink-muted">{label}</span>
              <Amount className="text-foreground font-medium">{money(amount, lang)}</Amount>
            </div>
          ))}
          <div className="bg-secondary/5 -mx-2 mt-4 flex items-center justify-between gap-2 rounded-md px-4 py-4">
            <p className="text-brand-ink text-sm font-bold">{t.co.total}</p>
            <Amount className="text-brand-ink text-2xl leading-none font-bold">{money(POT.target, lang)}</Amount>
          </div>
        </div>
      </div>
    </aside>
  );
}

function MobileTotalBar() {
  const { t, lang } = useText();
  return (
    <div className="fixed inset-x-0 bottom-3 z-30 px-3 lg:hidden">
      <div className="border-border bg-card mx-auto flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-lg">
        <span className="min-w-0">
          <span className="text-ink-muted block text-xs font-semibold">{t.co.total}</span>
          <Amount className="text-brand-ink block text-lg leading-tight font-bold">{money(POT.target, lang)}</Amount>
        </span>
        <span className="bg-secondary/10 text-secondary flex shrink-0 items-center gap-2 rounded-full py-1.5 ps-3 pe-1.5 text-sm font-bold">
          <ReceiptText className="size-4" aria-hidden />
          <span className="bg-secondary flex size-6 items-center justify-center rounded-full text-white">
            <ChevronUp className="size-3.5" aria-hidden />
          </span>
        </span>
      </div>
    </div>
  );
}

/** The payment step with the new card; `onStart` opens the create dialog (piece 2). */
export function CheckoutPage({ mode, onStart }: { mode: OfferMode; onStart?: () => void }) {
  const { t, lang } = useText();
  const [method, setMethod] = useState<'card' | 'wallet'>('card');
  return (
    <div className="bg-background text-foreground min-h-screen overflow-clip pb-40 lg:pb-20">
      <HeroBand title={t.co.heroTitle} sub={t.co.heroSub} signedIn={mode !== 'guest'} />
      <div className="container mx-auto flex flex-col gap-8 px-4 pt-8 lg:gap-10 xl:flex-row">
        <StepNav />
        <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-row">
          <div className="min-w-0 flex-1">
            {mode !== 'window' && <PriceLockBar />}
            <div className="border-border bg-card rounded-2xl border px-4 py-5 md:p-6">
              <div className="border-border mb-6 flex items-center gap-3.5 border-b border-dashed pb-5">
                <IconBox icon={CreditCard} />
                <div>
                  <h3 className="text-brand-ink text-base font-semibold tracking-tight md:text-lg">{t.co.payTitle}</h3>
                  <p className="text-ink-muted text-xs">{t.co.payText}</p>
                </div>
              </div>
              <div role="radiogroup" aria-label={t.co.payTitle} className="space-y-3">
                <MethodOption
                  checked={method === 'card'}
                  onPick={() => setMethod('card')}
                  icon={CreditCard}
                  title={t.co.card}
                  sub={t.co.cardSub}
                  aside={
                    <span className="hidden gap-1.5 sm:flex" dir="ltr">
                      {['mada', 'MC', 'VISA'].map((brand) => (
                        <span key={brand} className="border-border text-ink rounded-md border px-2 py-0.5 text-[11px] font-extrabold">
                          {brand}
                        </span>
                      ))}
                    </span>
                  }
                />
                {mode !== 'guest' && (
                  <MethodOption
                    checked={method === 'wallet'}
                    onPick={() => setMethod('wallet')}
                    icon={Wallet}
                    title={t.co.wallet}
                    sub={fill(t.co.walletSub, { amount: money(23.44, lang) })}
                  />
                )}
              </div>
              <div className="my-6 flex items-center gap-3" aria-hidden>
                <span className="bg-border h-px flex-1" />
                <span className="text-ink-muted text-xs font-bold">{t.co.orFriends}</span>
                <span className="bg-border h-px flex-1" />
              </div>
              <GroupPayOffer mode={mode} onStart={onStart} />
              <button type="button" className={cn(CTA, 'mt-6 w-full')}>
                <Lock className="size-4" aria-hidden />
                <Rich text={t.co.pay} vars={{ amount: <Amount>{money(POT.target, lang)}</Amount> }} />
              </button>
              <p className="text-ink-muted mt-3 text-center text-xs">{t.co.terms}</p>
            </div>
          </div>
          <div className="hidden lg:block">
            <SummaryPane />
          </div>
          <MobileTotalBar />
        </div>
      </div>
    </div>
  );
}
