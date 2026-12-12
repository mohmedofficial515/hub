/**
 * Piece 2. The permanent "Save for later" control: a text button in the step footer (never a second filled
 * button), one `role="status"` region that changes its words, and after the first save an info `Notice` at the top
 * of the step for the rest of the visit. Later autosaves only change the footer words.
 */
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Check, Loader2, RotateCcw } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { Notice } from './ui';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

const TEXT_BUTTON =
  'text-secondary focus-visible:ring-secondary/40 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm font-bold transition-colors hover:underline focus-visible:ring-2 focus-visible:outline-none disabled:cursor-default disabled:no-underline';

export function SaveControl({ state, justNow, onSave }: { state: SaveState; justNow?: boolean; onSave: () => void }) {
  const t = useT(messages).save;
  const still = useReducedMotion();
  const content = {
    idle: (
      <button type="button" onClick={onSave} className={TEXT_BUTTON}>
        <Bookmark className="size-4" aria-hidden />
        {t.idle}
      </button>
    ),
    saving: (
      <span className={cn(TEXT_BUTTON, 'text-ink-muted cursor-default hover:no-underline')}>
        <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
        {t.saving}
      </span>
    ),
    saved: (
      <span className={cn(TEXT_BUTTON, 'text-success-ink cursor-default hover:no-underline')}>
        <Check className="size-4" aria-hidden />
        {justNow ? t.savedNow : t.saved}
      </span>
    ),
    error: (
      <button type="button" onClick={onSave} className={cn(TEXT_BUTTON, 'text-danger-ink')}>
        <RotateCcw className="size-4" aria-hidden />
        {t.error}
      </button>
    ),
  }[state];

  return (
    <div role="status" aria-live="polite" className="min-h-11">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={state}
          initial={still ? { opacity: 1 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={still ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: still ? 0 : 0.16 }}
        >
          {content}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** Shown once, at the top of the step, after the first save. */
export function SavedNotice({ guest }: { guest: boolean }) {
  const t = useT(messages).save;
  const still = useReducedMotion();
  return (
    <motion.div
      initial={still ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: still ? 0 : 0.25 }}
    >
      <Notice>
        {guest ? t.doneGuest : t.done}{' '}
        <a href="#account" className="text-secondary font-bold underline-offset-2 hover:underline">
          {guest ? t.doneGuestLink : t.doneLink}
        </a>
      </Notice>
    </motion.div>
  );
}
