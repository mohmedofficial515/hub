import { BellRing, ChevronUp, Clock, Headset, Lock, Mail } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import type { Fare } from '../../_shared/mock';
import { Amount, formatMoney } from '../../_shared/money';
import { clockTime, mmss, travellerCount } from '../../_shared/model';
import { focusRing } from '../../_shared/ui';
import { PriceLines } from './price';

export interface BookingProps {
  fare: Fare;
  endsAt: number;
  left: number;
  /** The price moved and the traveller has not accepted it yet: the button waits. */
  blocked: boolean;
  oldTotal?: string;
  alertOn: boolean;
  onAlert: () => void;
  onDetails: () => void;
}

export function HoldLine({ endsAt, left, className }: { endsAt: number; left: number; className?: string }) {
  const t = useT(messages);
  const locale = useLocale();
  const low = left < 120;
  return (
    <p className={cn('flex items-start gap-2 text-sm', low ? 'font-semibold text-warning-ink' : 'text-ink-muted', className)}>
      <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        <span className="font-semibold text-ink">{t.hold.until(clockTime(endsAt, locale))}</span>
        <span aria-hidden> · </span>
        <span className="tnum" dir="ltr">{mmss(left)}</span>
        <span className="sr-only"> {t.hold.left(mmss(left))}</span>
      </span>
    </p>
  );
}

export function CtaLink({ fare, blocked, className }: { fare: Fare; blocked: boolean; className?: string }) {
  const t = useT(messages);
  const base = 'inline-flex min-h-12 w-full items-center justify-center rounded-xl px-5 text-base font-semibold';
  if (blocked) {
    return (
      <button type="button" disabled className={cn(base, 'cursor-not-allowed bg-surface-3 text-ink-muted', className)}>
        {t.actions.continue}
      </button>
    );
  }
  return (
    <a href={`#book/${fare.id}`} className={cn(base, 'bg-action text-action-foreground hover:bg-action-hover', focusRing, className)}>
      {t.actions.continue}
    </a>
  );
}

/** Desktop: a sticky card. Price, what is in it, how long it is held, the one primary action, then the alert. */
export function BookingPanel({ fare, endsAt, left, blocked, oldTotal, alertOn, onAlert }: BookingProps) {
  const t = useT(messages);
  const locale = useLocale();
  return (
    <div className="space-y-4">
      <section aria-labelledby="panel-title" className="rounded-2xl border border-border bg-card p-5">
        <p id="panel-title" className="text-sm text-ink-muted">
          {t.panel.selectedFare}: <span className="font-semibold text-ink">{fare.name}</span>
        </p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
          <p className="text-3xl leading-10 font-semibold text-brand-ink">
            <Amount amount={fare.price.total} currency={fare.price.currency} locale={locale} />
          </p>
          {oldTotal && (
            <p className="text-sm text-ink-muted line-through decoration-1">
              <span className="sr-only">{t.states.lastPrice}: </span>
              {formatMoney(oldTotal, fare.price.currency, locale)}
            </p>
          )}
        </div>
        <p className="text-sm text-ink-muted">{t.travellers(travellerCount(fare))} · {t.price.includes}</p>

        <div className="mt-4 border-t border-border pt-4">
          <PriceLines fare={fare} />
        </div>

        <HoldLine endsAt={endsAt} left={left} className="mt-4" />
        <p className="mt-1 ps-6 text-xs leading-5 text-ink-muted">{t.hold.note}</p>

        <CtaLink fare={fare} blocked={blocked} className="mt-4" />

        <button
          type="button"
          onClick={onAlert}
          aria-pressed={alertOn}
          className={cn('mt-3 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold text-ink hover:bg-surface-2', focusRing)}
        >
          <BellRing className={cn('size-4', alertOn ? 'text-success-ink' : 'text-ink-muted')} aria-hidden />
          {alertOn ? t.actions.alertOn : t.alertHint}
        </button>
      </section>
      <Trust />
    </div>
  );
}

export function Trust({ className }: { className?: string }) {
  const t = useT(messages);
  const items = [
    { icon: Lock, title: t.trust.pay, text: t.trust.payText },
    { icon: Mail, title: t.trust.ticket, text: t.trust.ticketText },
    { icon: Headset, title: t.trust.support, text: t.trust.supportText },
  ];
  return (
    <section aria-labelledby="trust-title" className={cn('rounded-2xl border border-border bg-card p-5', className)}>
      <h2 id="trust-title" className="text-sm font-semibold text-brand-ink">{t.trust.title}</h2>
      <ul className="mt-3 space-y-3">
        {items.map((i) => (
          <li key={i.title} className="flex items-start gap-3">
            <i.icon className="mt-0.5 size-5 shrink-0 text-brand-ink" aria-hidden />
            <div className="text-sm">
              <p className="font-semibold text-ink">{i.title}</p>
              <p className="text-ink-muted">{i.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Phones: a bottom bar with the hold, the total, "Price details" (opens the sheet) and the one primary button. */
export function MobileBar({ fare, endsAt, left, blocked, onDetails }: BookingProps) {
  const t = useT(messages);
  const locale = useLocale();
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card lg:hidden">
      <div className="mx-auto max-w-3xl px-4 pt-2 pb-3">
        <HoldLine endsAt={endsAt} left={left} />
        <div className="mt-1 flex items-center gap-3">
          <button type="button" onClick={onDetails} aria-haspopup="dialog" className={cn('-ms-1 flex min-h-11 min-w-0 cursor-pointer flex-col items-start rounded-md px-1 text-start', focusRing)}>
            <span className="text-xl leading-7 font-semibold text-brand-ink">
              <Amount amount={fare.price.total} currency={fare.price.currency} locale={locale} />
            </span>
            <span className="flex items-center gap-1 text-sm font-semibold text-ink-muted">
              {t.fixed.details}
              <ChevronUp className="size-4" aria-hidden />
            </span>
          </button>
          <div className="ms-auto w-44 shrink-0">
            <CtaLink fare={fare} blocked={blocked} />
          </div>
        </div>
      </div>
    </div>
  );
}
