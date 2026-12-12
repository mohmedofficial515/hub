import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { SearchX, Users } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { RUH_IST, day } from './data';
import { ResultsScene } from './results-scene';
import { SavedBookingCard } from './saved-booking-card';
import { Notice, StatusPill, TEXT_ACTION } from './ui';

/**
 * Piece 5: the saved flight is no longer sold. The customer lands on results for the original search (same filters,
 * same sort) with the reason on top, the saved card shown muted, and the passengers kept for any flight.
 */
export function GonePiece() {
  const t = useT(messages);
  const locale = useLocale();
  const reduce = useReducedMotion();
  const [deleted, setDeleted] = useState(false);
  const b = RUH_IST;

  const top = (
    <AnimatePresence mode="wait" initial={false}>
      {deleted ? (
        <motion.div key="deleted" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <Notice>
            <span role="status" className="flex flex-wrap items-center gap-x-3">
              {t.gone.deleted}
              <button type="button" onClick={() => setDeleted(false)} className="cursor-pointer font-bold text-secondary hover:underline dark:text-action-ink">
                {t.gone.undo}
              </button>
            </span>
          </Notice>
        </motion.div>
      ) : (
        <motion.section
          key="gone"
          aria-labelledby="gone-title"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.15 } }}
          className="rounded-2xl border border-warning/30 bg-warning-soft/60 p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-warning-ink ring-4 ring-warning/10">
              <SearchX className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 id="gone-title" className="text-base font-bold text-brand-ink">
                {t.gone.title}
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink">{t.gone.text(b.flight, day(b.date, locale))}</p>
            </div>
          </div>
          <SavedBookingCard
            booking={b}
            density="compact"
            muted
            className="mt-4"
            price={{ kind: 'none' }}
            status={<StatusPill tone="danger">{t.card.status.noLongerSold}</StatusPill>}
          />
          <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs font-semibold text-ink">
              <Users className="size-4 shrink-0 text-ink-muted" aria-hidden />
              {t.gone.kept}
            </p>
            <button
              type="button"
              onClick={() => setDeleted(true)}
              className={cn(TEXT_ACTION, 'self-start text-danger-ink hover:bg-danger-soft sm:self-auto dark:text-danger-ink')}
            >
              {t.gone.delete}
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );

  return <ResultsScene top={top} showClosest={!deleted} />;
}
