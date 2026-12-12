/**
 * The checkout page as it is on develop, simplified: `FlightReservation` (index.tsx) layout, `StepNavigation`,
 * `ItinerarySummary`, `MobileTotalBar`, `WizardFooter`, `PriceLockBar`, `StepSkeleton`, and the passengers /
 * extras / review steps drawn with their real cards. Only the save control in the footer is new (piece 2).
 */
import type { ReactNode } from 'react';
import {
  Armchair,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronUp,
  Clock,
  CreditCard,
  Mail,
  Plane,
  ReceiptText,
  User,
} from 'lucide-react';
import { Skeleton } from '@web/components/ui/skeleton';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { sar, type Totals } from './data';
import { CARD_CLASS, Field, Notice, StepCard, WIZARD_BUTTON_CLASS } from './ui';
import { HeroBanner, PHOTOS, SitePage } from './site';

const STEP_ICONS = [User, Armchair, CheckCircle2, CreditCard];

/** step-navigation.tsx: vertical list on xl (without the stepper pictures), icon row below. */
export function StepNavigation({ activeTab }: { activeTab: number }) {
  const t = useT(messages).checkout;
  const items = t.nav.map((item, index) => ({ ...item, id: index + 1, icon: STEP_ICONS[index] }));
  return (
    <aside className="w-full shrink-0 pt-2 xl:w-[280px]">
      <div className="sticky top-25 hidden pt-40 xl:block">
        <div className="relative z-0 flex flex-col gap-12">
          <div className="bg-surface-3 absolute start-[26px] top-7 bottom-7 -z-10 w-[3px] rounded-full" />
          <div
            className="bg-action absolute start-[26px] top-7 -z-10 w-[3px] rounded-full"
            style={{ height: `calc((100% - 3.5rem) * ${(activeTab - 1) / (items.length - 1)})` }}
          />
          {items.map((item) => {
            const isActive = activeTab === item.id;
            const isPast = activeTab > item.id;
            return (
              <div key={item.id} aria-current={isActive ? 'step' : undefined} className="relative flex w-full items-center gap-6 rounded-2xl text-start">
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
                  <div className="-rotate-45">{isPast ? <Check size={20} /> : <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />}</div>
                </div>
                <div className="flex-1">
                  <span className={cn('mb-1 block text-xs font-bold', isActive || isPast ? 'text-secondary' : 'text-ink-muted')}>
                    {t.step} {item.id}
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
      </div>

      <div className="no-scrollbar relative flex items-center justify-between overflow-x-auto overflow-y-hidden pt-2 xl:hidden">
        <div className="bg-surface-3 absolute start-[10%] end-[10%] top-[28px] -z-10 h-[3px] rounded-full" />
        <div className="bg-action absolute start-[10%] top-[28px] -z-10 h-[3px] rounded-full" style={{ width: `${((activeTab - 1) / (items.length - 1)) * 80}%` }} />
        {items.map((item) => {
          const isActive = activeTab === item.id;
          const isPast = activeTab > item.id;
          return (
            <div key={item.id} aria-current={isActive ? 'step' : undefined} className="relative flex min-h-11 shrink-0 flex-col items-center rounded-2xl px-2 sm:px-4">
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
                <div className="-rotate-45">{isPast ? <Check size={18} /> : <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} />}</div>
              </div>
              <div className="mt-6 text-center">
                <span className={cn('block text-xs font-bold whitespace-nowrap', isActive ? 'text-brand-ink' : isPast ? 'text-ink' : 'text-ink-muted')}>
                  {item.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

/** itinerary-summary.tsx: header, one leg, price lines and the total. */
export function ItinerarySummary({ totals }: { totals: Totals }) {
  const t = useT(messages);
  const locale = useLocale();
  const c = t.checkout;
  const rows: Array<[string, number]> = [
    [c.fare, totals.fare],
    [c.taxes, totals.taxes],
    [c.extras, totals.extras],
  ];
  return (
    <aside className="sticky top-20 w-full shrink-0 lg:w-[380px]">
      <div className="border-border bg-card relative overflow-hidden rounded-2xl border dark:shadow-none">
        <div className="border-border bg-surface-2 flex items-center justify-between gap-3 border-b px-6 py-5">
          <div>
            <h4 className="text-brand-ink text-lg font-bold">{c.summaryTitle}</h4>
            <p className="text-ink-muted mt-1 text-xs">{c.summaryMeta}</p>
          </div>
          <span dir="ltr" className="bg-secondary/10 text-secondary shrink-0 rounded-full px-3 py-1 text-xs font-bold">
            RUH → IST
          </span>
        </div>
        <div className="border-border relative border-b p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="bg-secondary/10 dark:bg-secondary/20 text-secondary rounded-md px-2 py-1 text-xs font-bold shadow-md">{c.outbound}</span>
            <span className="text-ink-muted text-xs font-bold" dir="ltr">
              flynas
            </span>
          </div>
          <div className="relative z-10 mt-6 mb-2 flex w-full items-center justify-between">
            <End date={t.data.date1} time={totals.departs} code="RUH" />
            <div className="relative -mt-3 flex flex-1 flex-col items-center justify-start px-2">
              <span className="bg-info-soft text-ink-muted mb-4 rounded-full px-4 py-1 text-xs font-bold tracking-wide shadow-md dark:bg-cyan-950/40 dark:text-cyan-400">
                {c.duration}
              </span>
              <div className="relative mb-4 flex w-full items-center justify-center">
                <div className="border-border-strong absolute top-1/2 h-px w-[80%] -translate-y-1/2 border-t-[1.5px] border-dashed" />
                <div className="border-border bg-card relative z-10 flex h-8 w-8 items-center justify-center rounded-full border shadow-sm rtl:-scale-x-100">
                  <Plane size={14} className="text-ink-subtle rotate-45 dark:text-gray-400" />
                </div>
              </div>
              <span className="text-ink-muted mt-1 mb-2 text-xs font-medium sm:mb-3">{c.direct}</span>
            </div>
            <End date={t.data.date1} time={totals.arrives} code="IST" />
          </div>
          <p className="text-ink-muted mt-3 text-center text-xs">{c.flightLine}</p>
        </div>
        <div className="border-border space-y-3 border-t px-6 py-6">
          {rows.map(([label, amount]) => (
            <div key={label} className="flex items-center justify-between gap-4 text-sm">
              <span className="text-ink-muted">{label}</span>
              <span className="text-foreground font-medium" dir="ltr">
                {sar(amount, locale)}
              </span>
            </div>
          ))}
          <div className="bg-secondary/5 -mx-2 mt-4 flex items-center justify-between rounded-md px-4 py-4">
            <p className="text-brand-ink text-sm font-bold">{c.total}</p>
            <p className="text-brand-ink text-2xl leading-none font-bold" dir="ltr">
              {sar(totals.total, locale)}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function End({ date, time, code }: { date: string; time: string; code: string }) {
  return (
    <div className="w-[70px] text-center sm:w-[90px]">
      <p className="text-ink-muted mb-1 truncate text-xs font-medium sm:mb-2">{date}</p>
      <p className="text-brand-ink mb-2 text-3xl leading-none font-medium tracking-tight tabular-nums sm:mb-3 md:text-4xl dark:text-white">{time}</p>
      <span className="border-border/60 bg-surface-3/80 text-2xs text-ink inline-block rounded-lg border px-2 py-1 font-semibold shadow-sm sm:px-3 sm:py-1.5 sm:text-xs">
        {code}
      </span>
    </div>
  );
}

/** mobile-total-bar.tsx: the total pill above the bottom navigation (the lab has none, so it sits at the edge). */
export function MobileTotalBar({ total }: { total: number }) {
  const c = useT(messages).checkout;
  const locale = useLocale();
  return (
    <div className="fixed inset-x-0 bottom-3 z-30 px-3 lg:hidden">
      <button
        type="button"
        className="group border-border bg-card mx-auto flex w-full max-w-md cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-start shadow-sm"
      >
        <span>
          <span className="text-ink-muted block text-xs font-semibold">{c.total}</span>
          <span className="text-brand-ink block text-lg leading-tight font-bold" dir="ltr">
            {sar(total, locale)}
          </span>
        </span>
        <span className="bg-secondary/10 text-secondary flex shrink-0 items-center gap-2 rounded-full py-1.5 ps-3 pe-1.5 text-sm font-bold">
          <ReceiptText className="size-4" aria-hidden />
          {c.showDetails}
          <span className="bg-secondary flex h-6 w-6 items-center justify-center rounded-full text-white shadow-sm">
            <ChevronUp className="size-3.5" aria-hidden />
          </span>
        </span>
      </button>
    </div>
  );
}

/** wizard-footer.tsx. `save` is the new slot: next to Continue on wide screens, centred under the row on phones. */
export function WizardFooter({ firstStep, nextLabel, save }: { firstStep?: boolean; nextLabel?: string; save?: ReactNode }) {
  const c = useT(messages).checkout;
  return (
    <div className="border-border mt-10 border-t pt-8">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          className={cn(
            WIZARD_BUTTON_CLASS,
            firstStep ? 'pointer-events-none opacity-0' : 'border-border bg-card text-ink hover:bg-surface-2 border shadow-sm',
          )}
          tabIndex={firstStep ? -1 : undefined}
        >
          {c.back}
        </button>
        <div className="flex items-center gap-4">
          {save && <div className="hidden sm:block">{save}</div>}
          <button type="button" className={cn(WIZARD_BUTTON_CLASS, 'bg-action hover:bg-action-hover px-10 text-white')}>
            {nextLabel ?? c.next}
          </button>
        </div>
      </div>
      {save && <div className="mt-4 flex justify-center sm:hidden">{save}</div>}
    </div>
  );
}

/** Step 1: two passengers and the contact card, filled with what was typed before. */
export function PassengerStep({ notice, footer }: { notice?: ReactNode; footer: ReactNode }) {
  const c = useT(messages).checkout;
  return (
    <div className="space-y-8">
      {notice}
      <Notice tone="warning">{c.nameWarning}</Notice>
      <StepCard icon={User} title={c.passengerTitle}>
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
          <Field label={c.givenName} value="SARA" dir="ltr" />
          <Field label={c.familyName} value="ALHARBI" dir="ltr" />
          <Field label={c.dateOfBirth} value="14 / 03 / 1992" dir="ltr" />
          <Field label={c.nationality} value={c.nationalityValue} />
        </div>
      </StepCard>
      <StepCard icon={User} title={c.passenger2Title}>
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
          <Field label={c.givenName} value="FAISAL" dir="ltr" />
          <Field label={c.familyName} value="ALHARBI" dir="ltr" />
        </div>
      </StepCard>
      <StepCard icon={Mail} title={c.contactTitle}>
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
          <Field label={c.email} value="sara@example.com" dir="ltr" />
          <Field label={c.phone} value="+966 55 123 4567" dir="ltr" />
        </div>
      </StepCard>
      {footer}
    </div>
  );
}

/** Step 2: the seat and bag rows of `SeatsForm`, as one card. */
export function ExtrasStep({ notice, footer, seat = true }: { notice?: ReactNode; footer: ReactNode; seat?: boolean }) {
  const c = useT(messages).checkout;
  const locale = useLocale();
  const row = (icon: ReactNode, title: string, sub: string, price: string, muted?: boolean) => (
    <div className="border-border flex items-center gap-4 rounded-xl border p-4">
      <span className="bg-secondary/10 text-secondary flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="text-brand-ink block text-sm font-bold">{title}</span>
        <span className={cn('mt-0.5 block text-xs', muted ? 'text-ink-subtle' : 'text-ink-muted')}>{sub}</span>
      </span>
      <span className="text-ink shrink-0 text-sm font-bold" dir="ltr">
        {price}
      </span>
    </div>
  );
  return (
    <div className="space-y-8">
      {notice}
      <StepCard icon={Armchair} title={c.extrasTitle}>
        <div className="space-y-3">
          {row(<Armchair className="size-5" aria-hidden />, c.seatFor('SARA'), seat ? c.seatChosen('14A') : c.seatNone, seat ? sar(10, locale) : '—', !seat)}
          {row(<Armchair className="size-5" aria-hidden />, c.seatFor('FAISAL'), c.seatNone, '—', true)}
          {row(<Briefcase className="size-5" aria-hidden />, c.bagFor, c.bagChosen, sar(30, locale))}
        </div>
      </StepCard>
      {footer}
    </div>
  );
}

/** Step 3: review rows, with the price hold bar above them (price-lock-bar.tsx). */
export function ReviewStep({ footer }: { footer: ReactNode }) {
  const c = useT(messages).checkout;
  return (
    <div>
      <div className="border-border bg-card/90 sticky top-24 z-20 mb-6 rounded-2xl border text-sm shadow-xs backdrop-blur-md lg:top-28">
        <div className="flex items-center gap-3.5 px-4 py-3">
          <span className="text-secondary relative flex h-12 w-12 shrink-0 items-center justify-center">
            <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="24" cy="24" r="21" fill="none" strokeWidth="3.5" className="stroke-border" />
              <circle cx="24" cy="24" r="21" fill="none" strokeWidth="3.5" strokeLinecap="round" stroke="currentColor" strokeDasharray={132} strokeDashoffset={132 * 0.17} />
            </svg>
            <Clock className="size-4.5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-foreground font-semibold">
              {c.holdLabel}
              <span dir="ltr" className="bg-secondary/10 text-secondary mx-1 inline-block rounded-lg px-2 py-0.5 text-sm font-bold tabular-nums">
                12:30
              </span>
            </p>
            <p className="text-ink-muted mt-0.5 text-xs">{c.holdText}</p>
          </div>
        </div>
      </div>
      <div className="space-y-8">
        <StepCard icon={CheckCircle2} title={c.reviewTitle}>
          <dl className="space-y-4">
            {c.reviewRows.map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm">
                <dt className="text-ink-muted">{label}</dt>
                <dd className="text-ink font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </StepCard>
        {footer}
      </div>
    </div>
  );
}

/** reservation-skeletons.tsx StepSkeleton(1): what the step column shows while the flight is being checked. */
export function StepSkeleton() {
  return (
    <div className="space-y-6">
      {[0, 1].map((card) => (
        <div key={card} className={cn(CARD_CLASS, 'space-y-5 p-6')}>
          <div className="flex items-center gap-3.5">
            <Skeleton className="h-11 w-11 rounded-lg" />
            <Skeleton className="h-5 w-40" />
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[0, 1, 2, 3].map((field) => (
              <div key={field} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** index.tsx: hero, then the step list, the step column and the summary pane. */
export function CheckoutFrame({
  activeTab,
  totals,
  onLeave,
  children,
}: {
  activeTab: number;
  totals: Totals;
  onLeave?: () => void;
  children: ReactNode;
}) {
  const c = useT(messages).checkout;
  return (
    <SitePage onLeave={onLeave}>
      <HeroBanner title={c.heroTitle} subtitle={c.heroSubtitle} crumbs={[c.crumbHome, c.crumbCurrent]} photo={PHOTOS.reservation} onCrumb={onLeave} />
      <div className="relative z-10 -mt-20">
        <div className="container mx-auto flex flex-col gap-8 px-4 lg:gap-12 xl:flex-row">
          <StepNavigation activeTab={activeTab} />
          <div className="flex w-full flex-col gap-4 lg:flex-row">
            <div className="min-w-0 flex-1">{children}</div>
            <div className="hidden lg:block">
              <ItinerarySummary totals={totals} />
            </div>
            <MobileTotalBar total={totals.total} />
          </div>
        </div>
      </div>
    </SitePage>
  );
}
