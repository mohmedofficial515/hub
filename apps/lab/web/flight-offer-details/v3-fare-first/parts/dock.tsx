import { Clock, Headset, Lock, Mail } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import type { Fare } from '../../_shared/mock';
import { Amount, formatMoney } from '../../_shared/money';
import { clockTime, mmss, travellerCount } from '../../_shared/model';
import { focusRing } from '../../_shared/ui';

/**
 * The booking dock: fixed to the bottom at every width, so price and the one primary button never leave the screen.
 * It carries the selected fare, the total, the hold with its end time, and "Price details" which opens the Price tab.
 */
export function Dock({
  fare,
  endsAt,
  left,
  blocked,
  oldTotal,
  onDetails,
}: {
  fare: Fare;
  endsAt: number;
  left: number;
  blocked: boolean;
  oldTotal?: string;
  onDetails: () => void;
}) {
  const t = useT(messages);
  const locale = useLocale();
  const low = left < 120;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card">
      <div className="mx-auto flex max-w-[64rem] flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2.5 sm:px-6 md:flex-nowrap">
        <div className="min-w-0 flex-1 basis-32 md:flex-none">
          <p className="truncate text-sm text-ink-muted">
            {t.dock.fare}: <bdi className="font-semibold text-ink">{fare.name}</bdi> · {t.travellers(travellerCount(fare))}
          </p>
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-2xl leading-8 font-semibold text-brand-ink">
              <Amount amount={fare.price.total} currency={fare.price.currency} locale={locale} />
            </span>
            {oldTotal && (
              <span className="text-sm text-ink-muted line-through">
                <span className="sr-only">{t.states.lastPrice}: </span>
                {formatMoney(oldTotal, fare.price.currency, locale)}
              </span>
            )}
          </p>
        </div>

        <div className="order-last flex w-full items-center justify-between gap-3 md:contents">
        <p className={cn('flex min-w-0 items-center gap-2 text-sm md:flex-1', low ? 'font-semibold text-warning-ink' : 'text-ink-muted')}>
          <Clock className="size-4 shrink-0" aria-hidden />
          <span>
            <span className="font-semibold text-ink">{t.hold.until(clockTime(endsAt, locale))}</span>
            <span aria-hidden> · </span>
            <span className="tnum" dir="ltr">{mmss(left)}</span>
            <span className="sr-only"> {t.hold.left(mmss(left))}</span>
          </span>
        </p>

        <button type="button" onClick={onDetails} className={cn('min-h-11 cursor-pointer rounded-xl px-3 text-sm font-semibold text-ink underline underline-offset-4 hover:bg-surface-2', focusRing)}>
          {t.dock.details}
        </button>
        </div>
        {blocked ? (
          <button type="button" disabled className="inline-flex min-h-12 min-w-40 md:min-w-44 cursor-not-allowed items-center justify-center rounded-xl bg-surface-3 px-5 text-base font-semibold text-ink-muted">
            {t.actions.continue}
          </button>
        ) : (
          <a href={`#book/${fare.id}`} className={cn('inline-flex min-h-12 min-w-40 md:min-w-44 items-center justify-center rounded-xl bg-action px-5 text-base font-semibold text-action-foreground hover:bg-action-hover', focusRing)}>
            {t.actions.continue}
          </a>
        )}
      </div>
    </div>
  );
}

export function TrustStrip() {
  const t = useT(messages);
  const items = [
    { icon: Lock, title: t.trust.pay, text: t.trust.payText },
    { icon: Mail, title: t.trust.ticket, text: t.trust.ticketText },
    { icon: Headset, title: t.trust.support, text: t.trust.supportText },
  ];
  return (
    <section aria-labelledby="trust-h" className="rounded-2xl border border-border bg-card p-4 sm:p-6">
      <h2 id="trust-h" className="text-base font-semibold text-brand-ink">{t.trust.title}</h2>
      <ul className="mt-3 grid gap-4 sm:grid-cols-3">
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
