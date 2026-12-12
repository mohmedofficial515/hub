import type { ReactNode } from 'react';
import { CalendarClock, ListChecks, Plane, Users } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { day, duration, money, type SavedBooking } from './data';
import { Money } from './ui';

/**
 * The one object that stands for a saved booking everywhere: the leave dialog (what will be saved), the account
 * list, the results notice and, on resume, the head of the changes card. Built from TripPass
 * (account/transactions-settings.tsx): airline chip + status pill, the IATA route with the dashed path, and the
 * surface-2 footer strip. No perforations, no notches, no stripes.
 */

export type CardPrice =
  | { kind: 'seen' }
  | { kind: 'changed'; after: number }
  | { kind: 'checking' }
  | { kind: 'none' };

interface SavedBookingCardProps {
  booking: SavedBooking;
  status?: ReactNode;
  /** `full` in the account list, `compact` inside dialogs, notices and the changes card. */
  density?: 'full' | 'compact';
  /** The route reads muted when the flight is no longer sold. */
  muted?: boolean;
  price?: CardPrice;
  /** Shown between the route and the facts strip (what is kept, the list of changes). */
  children?: ReactNode;
  /** Replaces the facts strip's end side (account actions). */
  actions?: ReactNode;
  /** Hide the facts strip (the changes card has its own footer). */
  facts?: boolean;
  savedLine?: ReactNode;
  className?: string;
  labelledBy?: string;
}

export function AirlineChip({ className }: { className?: string }) {
  return (
    <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-brand-foreground shadow-sm', className)}>
      <Plane className="size-4 rtl:-scale-x-100" aria-hidden />
    </span>
  );
}

export function SavedBookingCard({
  booking,
  status,
  density = 'full',
  muted = false,
  price = { kind: 'seen' },
  children,
  actions,
  facts = true,
  savedLine,
  className,
  labelledBy,
}: SavedBookingCardProps) {
  const locale = useLocale();
  const t = useT(messages);
  const full = density === 'full';
  const pad = full ? 'px-4 sm:px-6' : 'px-4 sm:px-5';
  const code = full ? 'text-3xl' : 'text-2xl';

  return (
    <article
      aria-labelledby={labelledBy}
      className={cn('overflow-hidden border border-border bg-card', full ? 'rounded-2xl sm:rounded-3xl' : 'rounded-2xl', className)}
    >
      {/* Header: airline, flight, fare type | status */}
      <div className={cn('flex flex-wrap items-center justify-between gap-2 pt-4', pad)}>
        <span className="flex min-w-0 items-center gap-2.5">
          <AirlineChip />
          <span className="min-w-0">
            <span id={labelledBy} className="block truncate text-sm font-bold text-ink">
              {booking.airline[locale]} · <bdi dir="ltr">{booking.flight}</bdi>
            </span>
            <span className="block truncate text-xs font-medium text-ink-muted">{booking.fareBrand[locale]}</span>
          </span>
        </span>
        {status}
      </div>

      {/* Route across the width */}
      <div className={cn(full ? 'py-5' : 'py-4', pad, muted && 'opacity-60')}>
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="shrink-0">
            <span className={cn('block leading-none font-bold tracking-tight text-brand-ink', code)}>{booking.from.code}</span>
            <span className="mt-1.5 block text-sm font-semibold text-ink-muted tabular-nums">{booking.depTime}</span>
          </div>
          <div className="flex min-w-12 flex-1 flex-col items-center gap-1.5">
            <span className="relative flex h-8 w-full items-center">
              <span className="h-2 w-2 shrink-0 rounded-full border-2 border-secondary/50" />
              <span className="mx-1 w-full border-t-2 border-dashed border-border" />
              <span className="h-2 w-2 shrink-0 rounded-full bg-secondary" />
              <span className="absolute inset-x-0 mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                <Plane className="size-4 rtl:-scale-x-100" aria-hidden />
              </span>
            </span>
            <span className="text-xs font-bold text-ink-muted tabular-nums">{duration(booking.durationMin, locale)}</span>
          </div>
          <div className="shrink-0 text-end">
            <span className={cn('block leading-none font-bold tracking-tight text-brand-ink', code)}>{booking.to.code}</span>
            <span className="mt-1.5 block text-sm font-semibold text-ink-muted tabular-nums">{booking.arrTime}</span>
          </div>
        </div>
      </div>

      {children}

      {facts && (
        <div className={cn('flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-t border-border bg-surface-2/70 py-3', pad)}>
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-ink-muted">
              <span className="flex items-center gap-1.5">
                <CalendarClock className="size-4 text-secondary" aria-hidden />
                {day(booking.date, locale)}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="size-4" aria-hidden />
                {t.card.adults(booking.adults)}
              </span>
              <span className="flex items-center gap-1.5">
                <ListChecks className="size-4" aria-hidden />
                {t.card.stoppedAt}: {t.card.steps[booking.stepReached]}
              </span>
            </div>
            {savedLine && <p className="text-xs font-medium text-ink-muted">{savedLine}</p>}
          </div>
          <div className={cn('flex flex-wrap items-center gap-3', actions && 'w-full justify-between sm:w-auto sm:justify-end')}>
            <PriceBlock booking={booking} price={price} />
            {actions}
          </div>
        </div>
      )}
    </article>
  );
}

function PriceBlock({ booking, price }: { booking: SavedBooking; price: CardPrice }) {
  const locale = useLocale();
  const t = useT(messages);
  if (price.kind === 'none') return null;
  if (price.kind === 'checking') {
    return (
      <span className="flex flex-col gap-1" aria-busy="true">
        <span className="text-2xs font-semibold text-ink-muted">{t.card.checkingPrice}</span>
        <span className="h-6 w-24 animate-pulse rounded-md bg-surface-3 motion-reduce:animate-none" />
      </span>
    );
  }
  if (price.kind === 'changed') {
    return (
      <span className="flex flex-col text-start sm:text-end">
        <span className="text-2xs font-semibold text-ink-muted">{t.card.todayPrice}</span>
        <span className="flex items-baseline gap-2">
          <s className="text-sm font-semibold text-ink-muted">
            <Money>{money(booking.seenTotal, locale)}</Money>
          </s>
          <Money className="text-xl font-bold tracking-tight text-brand-ink">{money(price.after, locale)}</Money>
        </span>
        <span className="text-2xs font-semibold text-ink-muted">{t.card.notHeld}</span>
      </span>
    );
  }
  return (
    <span className="flex flex-col text-start sm:text-end">
      <span className="text-2xs font-semibold text-ink-muted">{t.card.lastPrice}</span>
      <Money className="text-xl font-bold tracking-tight text-brand-ink">{money(booking.seenTotal, locale)}</Money>
      <span className="text-2xs font-semibold text-ink-muted">{t.card.notHeld}</span>
    </span>
  );
}
