import type { ReactNode } from 'react';
import { CircleAlert, ClockAlert, RotateCcw, SearchX, TrendingUp, TicketX } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { SIMILAR } from '../../_shared/mock';
import { formatMoney } from '../../_shared/money';
import { durationOf, pick, subDecimal } from '../../_shared/model';
import { focusRing, Monogram } from '../../_shared/ui';

const bone = 'rounded-md bg-surface-3 motion-safe:animate-pulse';
const btnPrimary = cn('inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-action px-5 text-sm font-semibold text-action-foreground hover:bg-action-hover', focusRing);
const btnQuiet = cn('inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-strong px-5 text-sm font-semibold text-ink hover:bg-surface-2', focusRing);

/** Same frame as the page (two direction cards, a fares block, the panel), so nothing jumps when the offer arrives. */
export function LoadingState() {
  const t = useT(messages);
  return (
    <div role="status" aria-live="polite" className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <span className="sr-only">{t.states.loadingTitle}</span>
      <div aria-hidden className="space-y-6">
        {[0, 1].map((i) => (
          <div key={i} className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <div className={cn(bone, 'h-5 w-44')} />
            <div className={cn(bone, 'h-24 w-full')} />
            <div className={cn(bone, 'h-4 w-2/3')} />
          </div>
        ))}
        <div className={cn(bone, 'h-72 rounded-2xl')} />
      </div>
      <div aria-hidden className="hidden space-y-3 rounded-2xl border border-border bg-card p-5 lg:block">
        <div className={cn(bone, 'h-4 w-1/2')} />
        <div className={cn(bone, 'h-9 w-2/3')} />
        <div className={cn(bone, 'h-4')} />
        <div className={cn(bone, 'h-4')} />
        <div className={cn(bone, 'mt-4 h-12')} />
      </div>
    </div>
  );
}

function Notice({ icon: Icon, title, text, children, role }: { icon: typeof CircleAlert; title: string; text: string; children?: ReactNode; role?: 'alert' | 'status' }) {
  return (
    <div role={role} className="mx-auto max-w-xl rounded-2xl border border-border bg-card px-6 py-10 text-center">
      <span aria-hidden className="mx-auto grid size-12 place-items-center rounded-full bg-surface-3 text-brand-ink">
        <Icon className="size-6" />
      </span>
      <h2 className="mt-4 text-xl font-semibold text-brand-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-base leading-7 text-ink">{text}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const t = useT(messages);
  return (
    <Notice icon={CircleAlert} role="alert" title={t.states.errorTitle} text={t.states.errorText}>
      <button type="button" onClick={onRetry} className={btnPrimary}>
        <RotateCcw className="size-4 rtl:-scale-x-100" aria-hidden />
        {t.states.retry}
      </button>
      <a href="#results" className={btnQuiet}>{t.states.backResults}</a>
    </Notice>
  );
}

/** The hold ran out: nothing is lost, one button repeats the same search. */
export function ExpiredState({ lastTotal, currency }: { lastTotal: string; currency: string }) {
  const t = useT(messages);
  const locale = useLocale();
  return (
    <Notice icon={ClockAlert} role="alert" title={t.states.expiredTitle} text={t.states.expiredText}>
      <p className="w-full text-sm text-ink-muted">
        {t.states.lastPrice}: <span className="font-semibold text-ink line-through">{formatMoney(lastTotal, currency, locale)}</span>
      </p>
      <a href="#search" className={btnPrimary}>
        <SearchX className="size-4" aria-hidden />
        {t.states.searchAgain}
      </a>
      <a href="#results" className={btnQuiet}>{t.states.backResults}</a>
    </Notice>
  );
}

/** Sold out: say it plainly, then offer the nearest alternatives so the trip is not lost. */
export function SoldOutState({ currency }: { currency: string }) {
  const t = useT(messages);
  const locale = useLocale();
  return (
    <div className="space-y-6">
      <Notice icon={TicketX} role="alert" title={t.states.soldTitle} text={t.states.soldText}>
        <a href="#results" className={btnPrimary}>{t.states.backResults}</a>
        <a href="#search" className={btnQuiet}>{t.states.searchAgain}</a>
      </Notice>
      <section aria-labelledby="similar-title" className="mx-auto max-w-xl">
        <h3 id="similar-title" className="mb-3 text-base font-semibold text-brand-ink">{t.states.similar}</h3>
        <ul className="space-y-3">
          {SIMILAR.map((s) => (
            <li key={s.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <Monogram code={s.carrier.slice(0, 2).toUpperCase()} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{s.carrier}</p>
                <p className="truncate text-sm text-ink-muted">{pick(s.label, locale)} · {durationOf(s.durationMinutes, locale)}</p>
              </div>
              <div className="text-end">
                <p className="text-base font-semibold text-brand-ink tnum">{formatMoney(s.total, currency, locale)}</p>
                <a href={`#${s.id}`} className={cn('inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink underline underline-offset-4', focusRing)}>{t.states.seeOffer}</a>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** The price moved: a banner above the page says by how much; the button stays off until the traveller agrees. */
export function PriceChangedBanner({ oldTotal, newTotal, currency, onAccept }: { oldTotal: string; newTotal: string; currency: string; onAccept: () => void }) {
  const t = useT(messages);
  const locale = useLocale();
  const money = (v: string) => formatMoney(v, currency, locale);
  return (
    <div role="alert" className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-border-strong bg-warning-soft p-4 sm:px-5">
      <TrendingUp className="size-6 shrink-0 text-warning-ink" aria-hidden />
      <div className="min-w-0 flex-1 basis-64">
        <p className="text-base font-semibold text-ink">{t.states.changedTitle}</p>
        <p className="text-sm text-ink">
          {t.states.changedText(money(oldTotal), money(newTotal))}{' '}
          <span className="font-semibold">{t.states.changedDiff}: <bdi dir="ltr" className="tnum">+{money(subDecimal(newTotal, oldTotal)).replace(/^\+/, '')}</bdi></span>
        </p>
      </div>
      <button type="button" onClick={onAccept} className={btnPrimary}>{t.states.accept}</button>
    </div>
  );
}
