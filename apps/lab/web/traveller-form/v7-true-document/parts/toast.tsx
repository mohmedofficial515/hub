import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CircleCheck, X } from 'lucide-react';
import { useT } from '@lab/i18n';
import { messages } from '../i18n';

/** The confirmation after a save: the name as it will print, and a way back into the form. */
export function SavedToast({ name, onReopen, onDismiss }: { name: string | null; onReopen: () => void; onDismiss: () => void }) {
  const t = useT(messages);
  const reduce = useReducedMotion();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-4" aria-live="polite">
      <AnimatePresence>
        {name && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: reduce ? 0.01 : 0.24, ease: [0.2, 0.8, 0.2, 1] }}
            role="status"
            className="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-xl"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-success-soft text-success-ink" aria-hidden>
              <CircleCheck className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-brand-ink">
                {renderSaved(t.toast.saved, name)}
              </p>
              <p className="mt-0.5 text-xs font-medium text-ink-muted">{t.toast.savedHint}</p>
              <button
                type="button"
                onClick={onReopen}
                className="mt-1 -ms-1 inline-flex min-h-11 cursor-pointer items-center rounded-lg px-1 text-sm font-semibold text-brand-ink underline decoration-action underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-action/50"
              >
                {t.toast.undo}
              </button>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label={t.toast.dismiss}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-ink-muted -me-2 -mt-2 outline-none hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/50"
            >
              <X className="size-4" aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The sentence with the Latin name isolated, so it reads in the right order inside Arabic text. */
function renderSaved(template: string, name: string) {
  const [before, after = ''] = template.split('{name}');
  return (
    <>
      {before}
      <bdi className="font-mono tracking-wide">{name}</bdi>
      {after}
    </>
  );
}

