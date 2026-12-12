import { motion, useReducedMotion } from 'framer-motion';
import { Circle, Loader2, PlaneTakeoff, TriangleAlert } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { messages } from '../i18n';
import { CheckoutScene } from './checkout-scene';
import { RUH_IST, day } from './data';
import { SavedBookingCard } from './saved-booking-card';
import { CARD, GATE_PRIMARY, GATE_SECONDARY, StatusPill } from './ui';

export type CheckScenario = 'checking' | 'failed';

/**
 * Piece 3: resuming. In the step column, not a modal: the saved booking card on top, and under it what is being
 * checked, all waiting on one honest indeterminate bar (no fake step-by-step progress).
 */
export function CheckingPiece({ scenario, onRetry, onResults }: { scenario: CheckScenario; onRetry: () => void; onResults: () => void }) {
  const t = useT(messages);
  const locale = useLocale();
  const reduce = useReducedMotion();
  const failed = scenario === 'failed';
  const b = RUH_IST;

  return (
    <CheckoutScene step={2}>
      <div className="space-y-4">
        <SavedBookingCard
          booking={b}
          density="compact"
          status={<StatusPill tone="neutral">{t.card.status.saved}</StatusPill>}
          savedLine={`${t.card.saved(day(b.savedAt, locale, false))} · ${t.card.keptUntil(day(b.expiresAt, locale, false))}`}
        />

        <section
          aria-labelledby="check-title"
          aria-busy={!failed}
          role={failed ? 'alert' : undefined}
          className={`${CARD} px-5 py-8 sm:px-8`}
        >
          <div className="flex flex-col items-center text-center">
            <div
              className={
                failed
                  ? 'mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive ring-8 ring-destructive/15'
                  : 'mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-secondary/10 text-secondary ring-8 ring-secondary/15'
              }
            >
              {failed ? <TriangleAlert className="h-6 w-6" aria-hidden /> : <PlaneTakeoff className="h-6 w-6 rtl:-scale-x-100" aria-hidden />}
            </div>
            <h3 id="check-title" className="text-lg font-bold text-brand-ink">
              {failed ? t.checking.failedTitle : t.checking.title}
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-muted" role={failed ? undefined : 'status'}>
              {failed ? t.checking.failedText : t.checking.text}
            </p>
          </div>

          {!failed && (
            <div
              role="progressbar"
              aria-label={t.checking.waiting}
              className="relative mx-auto mt-6 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-surface-3"
            >
              {reduce ? (
                <span className="absolute inset-y-0 start-0 w-2/5 rounded-full bg-secondary" />
              ) : (
                // Runs in reading direction: from the inline start to the inline end.
                <motion.span
                  className="absolute inset-y-0 start-0 w-2/5 rounded-full bg-secondary"
                  initial={{ x: locale === 'ar' ? '100%' : '-100%' }}
                  animate={{ x: locale === 'ar' ? '-250%' : '250%' }}
                  transition={{ duration: 1.4, ease: 'easeInOut', repeat: Infinity }}
                />
              )}
            </div>
          )}

          <ul className="mx-auto mt-6 max-w-md divide-y divide-border rounded-xl border border-border">
            {t.checking.rows.map((row) => (
              <li key={row} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <span className="flex items-center gap-2.5 font-semibold text-ink">
                  {failed ? (
                    <Circle className="size-4 shrink-0 text-ink-subtle" aria-hidden />
                  ) : (
                    <Loader2 className="size-4 shrink-0 animate-spin text-secondary motion-reduce:animate-none" aria-hidden />
                  )}
                  {row}
                </span>
                {!failed && <span className="shrink-0 text-xs font-medium text-ink-muted">{t.checking.waiting}</span>}
              </li>
            ))}
          </ul>

          {failed && (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={onResults} className={GATE_SECONDARY}>
                {t.checking.results}
              </button>
              <button type="button" onClick={onRetry} className={GATE_PRIMARY}>
                {t.checking.retry}
              </button>
            </div>
          )}
        </section>
      </div>
    </CheckoutScene>
  );
}
