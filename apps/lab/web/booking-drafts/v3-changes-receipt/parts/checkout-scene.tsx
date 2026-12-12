import type { ReactNode } from 'react';
import { Armchair, Briefcase, Check, CheckCircle2, ChevronUp, Clock, CreditCard, Plane, ReceiptText, User } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { RUH_IST, day, duration, money } from './data';
import { HeroBand } from './site';
import { Money, StepCard, WIZARD_BUTTON } from './ui';

/** The booking page around a piece: hero, steps, step column, trip summary, mobile total bar (index.tsx). */

export interface PriceLines {
  fare: number;
  taxes: number;
  extras: number;
  total: number;
  /** The total before a change the customer accepted; shown struck beside the new one. */
  previous?: number;
}

export const LINES_SAVED: PriceLines = { fare: 885, taxes: 190, extras: 165, total: 1240 };

export function CheckoutScene({
  step,
  onLeave,
  children,
  lines = LINES_SAVED,
  overlay,
}: {
  step: number;
  onLeave?: () => void;
  children: ReactNode;
  lines?: PriceLines;
  /** A dialog drawn over the page (the leave dialog). */
  overlay?: ReactNode;
}) {
  const t = useT(messages);
  return (
    <div className="relative min-h-[60rem] overflow-clip bg-background pb-10 text-foreground">
      <HeroBand
        title={t.checkout.heroTitle}
        subtitle={t.checkout.heroSubtitle}
        crumbs={[t.checkout.crumbHome, t.checkout.crumbCurrent]}
        onCrumb={onLeave}
      />
      <div className="relative z-10 -mt-20">
        <div className="container mx-auto flex flex-col gap-8 px-4 lg:gap-12 xl:flex-row">
          <StepNavigation active={step} />
          <div className="flex w-full flex-col gap-4 lg:flex-row">
            <div className="min-w-0 flex-1">{children}</div>
            <div className="hidden lg:block">
              <TripSummary lines={lines} />
            </div>
          </div>
        </div>
        <MobileTotalBar lines={lines} />
      </div>
      {overlay}
    </div>
  );
}

const STEP_ICONS = [User, Armchair, CheckCircle2, CreditCard];

/** step-navigation.tsx: vertical list on xl, a row of diamonds below. */
function StepNavigation({ active }: { active: number }) {
  const t = useT(messages);
  const items = t.checkout.nav.map((item, index) => ({ ...item, id: index + 1, icon: STEP_ICONS[index] }));
  const diamond = (isActive: boolean, isPast: boolean) =>
    cn(
      'flex rotate-45 items-center justify-center rounded-2xl border-[3px]',
      isActive
        ? 'scale-110 border border-secondary bg-card text-secondary ring-4 ring-secondary/10 dark:ring-secondary/30'
        : isPast
          ? 'border-transparent bg-action text-action-foreground'
          : 'border-border bg-card text-secondary',
    );
  return (
    <aside className="w-full shrink-0 pt-2 xl:w-[260px]">
      <div className="sticky top-6 hidden rounded-2xl border border-border bg-card p-6 xl:block">
        <div className="relative z-0 flex flex-col gap-10">
          <div className="absolute start-[26px] top-7 bottom-7 -z-10 w-[3px] rounded-full bg-surface-3" />
          <div
            className="absolute start-[26px] top-7 -z-10 w-[3px] rounded-full bg-action"
            style={{ height: `calc((100% - 3.5rem) * ${(active - 1) / 3})` }}
          />
          {items.map((item) => {
            const isActive = item.id === active;
            const isPast = item.id < active;
            return (
              <div key={item.id} aria-current={isActive ? 'step' : undefined} className="flex items-center gap-5">
                <div className={cn(diamond(isActive, isPast), 'h-14 w-14 shrink-0')}>
                  <div className="-rotate-45">{isPast ? <Check size={20} /> : <item.icon size={20} />}</div>
                </div>
                <div>
                  <span className={cn('mb-1 block text-xs font-bold', isActive || isPast ? 'text-secondary' : 'text-ink-muted')}>
                    {t.checkout.step} {item.id}
                  </span>
                  <span className={cn('block text-sm leading-tight font-bold', isActive ? 'text-brand-ink' : isPast ? 'text-ink' : 'text-ink-muted')}>
                    {item.label}
                  </span>
                  <span className="mt-1 block text-xs font-medium text-ink-muted">{item.desc}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative flex items-center justify-between rounded-2xl border border-border bg-card px-2 pt-4 pb-3 xl:hidden">
        <div className="absolute start-[10%] end-[10%] top-[40px] h-[3px] rounded-full bg-surface-3" />
        <div className="absolute start-[10%] top-[40px] h-[3px] rounded-full bg-action" style={{ width: `${((active - 1) / 3) * 80}%` }} />
        {items.map((item) => {
          const isActive = item.id === active;
          const isPast = item.id < active;
          return (
            <div key={item.id} aria-current={isActive ? 'step' : undefined} className="relative flex min-w-0 flex-1 flex-col items-center px-1">
              <div className={cn(diamond(isActive, isPast), 'h-11 w-11')}>
                <div className="-rotate-45">{isPast ? <Check size={17} /> : <item.icon size={17} />}</div>
              </div>
              <span
                className={cn(
                  'mt-4 block max-w-full truncate text-center text-xs font-bold',
                  isActive ? 'text-brand-ink' : isPast ? 'text-ink' : 'text-ink-muted',
                )}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

/** itinerary-summary.tsx, one leg. */
function TripSummary({ lines }: { lines: PriceLines }) {
  const t = useT(messages);
  const locale = useLocale();
  const b = RUH_IST;
  const rows: Array<[string, number]> = [
    [t.summary.fare(b.adults), lines.fare],
    [t.summary.taxes, lines.taxes],
    [t.summary.extras, lines.extras],
  ];
  return (
    <aside className="sticky top-6 w-full shrink-0 lg:w-[360px] xl:w-[380px]">
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-2 px-6 py-5">
          <div>
            <h4 className="text-lg font-bold text-brand-ink">{t.summary.title}</h4>
            <p className="mt-1 text-xs text-ink-muted">
              {t.summary.cabin} • {t.summary.travellers(b.adults)}
            </p>
          </div>
          <span dir="ltr" className="shrink-0 rounded-full bg-secondary/10 px-3 py-1 text-xs font-bold text-secondary">
            {b.from.code} → {b.to.code}
          </span>
        </div>
        <div className="border-b border-border p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="rounded-md bg-secondary/10 px-2 py-1 text-xs font-bold text-secondary">{t.summary.outbound}</span>
            <span className="text-xs font-bold text-ink-muted">{b.airline[locale]}</span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            {[
              { date: day(b.date, locale), time: b.depTime, code: b.from.code },
              { date: day(b.date, locale), time: b.arrTime, code: b.to.code },
            ].map((end, index) => (
              <div key={end.code} className={cn('w-[84px] text-center', index === 1 && 'order-3')}>
                <p className="mb-1 truncate text-xs font-medium text-ink-muted">{end.date}</p>
                <p className="mb-2 text-3xl leading-none font-medium tracking-tight text-brand-ink tabular-nums">{end.time}</p>
                <span className="inline-block rounded-lg border border-border/60 bg-surface-3/80 px-3 py-1 text-xs font-semibold text-ink">{end.code}</span>
              </div>
            ))}
            <div className="order-2 flex flex-1 flex-col items-center px-2">
              <span className="mb-3 rounded-full bg-info-soft px-3 py-0.5 text-xs font-bold text-ink-muted">{duration(b.durationMin, locale)}</span>
              <div className="relative flex w-full items-center justify-center">
                <div className="absolute top-1/2 h-px w-[80%] -translate-y-1/2 border-t-[1.5px] border-dashed border-border-strong" />
                <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card rtl:-scale-x-100">
                  <Plane size={14} className="rotate-45 text-ink-subtle" />
                </div>
              </div>
              <span className="mt-2 text-xs font-medium text-ink-muted">{t.summary.direct}</span>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-ink-muted">
            {b.airline[locale]} • <bdi dir="ltr">{b.flight}</bdi> • Airbus A320neo
          </p>
        </div>
        <div className="space-y-3 px-6 py-6">
          {rows.map(([label, amount]) => (
            <div key={label} className="flex items-center justify-between gap-4 text-sm">
              <span className="text-ink-muted">{label}</span>
              <Money className="font-medium text-foreground">{money(amount, locale)}</Money>
            </div>
          ))}
          <div className="-mx-2 mt-4 flex items-center justify-between gap-3 rounded-md bg-secondary/5 px-4 py-4">
            <p className="text-sm font-bold text-brand-ink">{t.summary.total}</p>
            <p className="flex flex-col items-end gap-1">
              {lines.previous !== undefined && (
                <span className="text-xs font-semibold text-ink-muted">
                  {t.summary.was}{' '}
                  <s>
                    <Money>{money(lines.previous, locale)}</Money>
                  </s>
                </span>
              )}
              <Money className="text-2xl leading-none font-bold text-brand-ink">{money(lines.total, locale)}</Money>
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

/** mobile-total-bar.tsx, drawn in the page flow (sticky) rather than fixed so the storyboard stays readable. */
function MobileTotalBar({ lines }: { lines: PriceLines }) {
  const t = useT(messages);
  const locale = useLocale();
  return (
    <div className="sticky bottom-3 z-20 mt-8 px-3 lg:hidden">
      <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-lg">
        <span>
          <span className="block text-xs font-semibold text-ink-muted">{t.summary.total}</span>
          <span className="flex items-baseline gap-2">
            {lines.previous !== undefined && (
              <s className="text-xs font-semibold text-ink-muted">
                <Money>{money(lines.previous, locale)}</Money>
              </s>
            )}
            <Money className="block text-lg leading-tight font-bold text-brand-ink">{money(lines.total, locale)}</Money>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2 rounded-full bg-secondary/10 py-1.5 ps-3 pe-1.5 text-sm font-bold text-secondary">
          <ReceiptText className="size-4" aria-hidden />
          {t.summary.showDetails}
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-white shadow-sm">
            <ChevronUp className="size-3.5" aria-hidden />
          </span>
        </span>
      </div>
    </div>
  );
}

/* ---------- step bodies (filled with the saved data) ---------- */

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold text-ink-muted">{label}</span>
      <span className="block truncate rounded-md border border-border bg-surface-2/70 px-3 py-2.5 text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

export function PassengersStep({ footer }: { footer?: ReactNode }) {
  const t = useT(messages);
  return (
    <div className="space-y-6">
      {t.checkout.people.map((person, index) => (
        <StepCard key={person.first} icon={User} title={`${t.checkout.adult(index + 1)} · ${person.first} ${person.last}`}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.checkout.fields.first} value={person.first} />
            <Field label={t.checkout.fields.last} value={person.last} />
            <Field label={t.checkout.fields.birth} value={person.birth} />
            <Field label={t.checkout.fields.passport} value={person.passport} />
          </div>
        </StepCard>
      ))}
      {footer}
    </div>
  );
}

export function ExtrasStep({ footer, seatGone = false }: { footer?: ReactNode; seatGone?: boolean }) {
  const t = useT(messages);
  const rows = [
    { icon: Armchair, label: t.checkout.seatRow(t.checkout.people[0].first), value: seatGone ? t.checkout.seatNone : t.checkout.seatValue },
    { icon: Armchair, label: t.checkout.seatRow(t.checkout.people[1].first), value: t.checkout.seatNone },
    { icon: Briefcase, label: t.checkout.bagRow, value: t.checkout.bagValue },
  ];
  return (
    <div className="space-y-6">
      <StepCard icon={Armchair} title={t.checkout.extrasTitle}>
        <ul className="divide-y divide-border">
          {rows.map((row) => (
            <li key={row.label} className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-3 text-ink-muted">
                  <row.icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-ink">{row.label}</span>
                  <span className="block truncate text-xs font-medium text-ink-muted">{row.value}</span>
                </span>
              </span>
              <span className="shrink-0 rounded-md border border-border px-3 py-1.5 text-xs font-bold text-ink">{t.checkout.change}</span>
            </li>
          ))}
        </ul>
      </StepCard>
      {footer}
    </div>
  );
}

export function ReviewStep({ footer }: { footer?: ReactNode }) {
  const t = useT(messages);
  return (
    <div className="space-y-6">
      <StepCard icon={CheckCircle2} title={t.checkout.reviewTitle}>
        <ul className="space-y-2.5 text-sm text-ink">
          {t.checkout.reviewLines.map((line) => (
            <li key={line} className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-success-ink" aria-hidden />
              {line}
            </li>
          ))}
        </ul>
      </StepCard>
      {footer}
    </div>
  );
}

/** price-lock-bar.tsx (held state), static. */
export function PriceHoldBar({ time }: { time: string }) {
  const t = useT(messages);
  return (
    <div className="mb-6 rounded-2xl border border-border bg-card/90 text-sm shadow-xs">
      <div className="flex items-center gap-3.5 px-4 py-3">
        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3.5px] border-secondary text-secondary">
          <Clock className="size-4.5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground">
            {t.checkout.held}
            <span dir="ltr" className="mx-1 inline-block rounded-lg bg-secondary/10 px-2 py-0.5 text-sm font-bold text-secondary tabular-nums">
              {time}
            </span>
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">{t.checkout.heldHint}</p>
        </div>
      </div>
    </div>
  );
}

/** wizard-footer.tsx, with an optional slot beside Next (the save control). */
export function WizardFooter({
  first = false,
  nextLabel,
  save,
  disabled,
}: {
  first?: boolean;
  nextLabel: string;
  save?: ReactNode;
  disabled?: boolean;
}) {
  const t = useT(messages);
  return (
    <div className="mt-10 border-t border-border pt-8">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={disabled}
          className={cn(WIZARD_BUTTON, first ? 'pointer-events-none opacity-0' : 'border border-border bg-card text-ink shadow-sm hover:bg-surface-2')}
        >
          {t.checkout.back}
        </button>
        <div className="flex items-center gap-2">
          {save && <div className="hidden sm:block">{save}</div>}
          <button type="button" disabled={disabled} className={cn(WIZARD_BUTTON, 'bg-action px-10 text-white hover:bg-action-hover')}>
            {nextLabel}
          </button>
        </div>
      </div>
      {save && <div className="mt-3 flex justify-center sm:hidden">{save}</div>}
    </div>
  );
}
