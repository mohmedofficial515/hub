import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, BookmarkCheck, CircleAlert, Loader2 } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { CheckoutScene, ExtrasStep, WizardFooter } from './checkout-scene';
import { RUH_IST, day } from './data';
import { Notice, TEXT_ACTION } from './ui';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/** Piece 2: the permanent "Save for later" control in the step footer, and the note after the first save. */
export function SavePiece({
  initial,
  guest,
  onOpenList,
  onNote,
}: {
  initial: SaveState;
  guest: boolean;
  onOpenList: () => void;
  onNote: (message: string) => void;
}) {
  const t = useT(messages);
  const locale = useLocale();
  const reduce = useReducedMotion();
  const [state, setState] = useState<SaveState>(initial);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const save = () => {
    setState('saving');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('saved'), 1100);
  };
  const until = day(RUH_IST.expiresAt, locale, false);

  const note =
    state === 'saved' ? (
      <Notice className="mb-6">
        <p>{guest ? t.save.doneGuest(until) : t.save.done(until)}</p>
        <button
          type="button"
          onClick={guest ? () => onNote(t.board.outcome.signIn) : onOpenList}
          className="mt-1 cursor-pointer font-bold text-secondary underline-offset-4 hover:underline dark:text-action-ink"
        >
          {guest ? t.save.signIn : t.save.open}
        </button>
      </Notice>
    ) : state === 'error' ? (
      <Notice tone="warning" className="mb-6">
        {t.save.errorText}
      </Notice>
    ) : null;

  return (
    <CheckoutScene step={2}>
      <AnimatePresence initial={false}>
        {note && (
          <motion.div
            key={state}
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {note}
          </motion.div>
        )}
      </AnimatePresence>
      <ExtrasStep
        footer={
          <WizardFooter
            nextLabel={t.checkout.next}
            save={<SaveControl state={state} guest={guest} onSave={save} onOpen={guest ? () => undefined : onOpenList} />}
          />
        }
      />
    </CheckoutScene>
  );
}

/**
 * Secondary on purpose (text button, never a second filled button). Idle → saving → saved (status + link) or
 * error (retry), announced through one polite status region.
 */
export function SaveControl({
  state,
  guest,
  onSave,
  onOpen,
}: {
  state: SaveState;
  guest: boolean;
  onSave: () => void;
  onOpen: () => void;
}) {
  const t = useT(messages);
  const reduce = useReducedMotion();
  const label =
    state === 'idle'
      ? t.save.idle
      : state === 'saving'
        ? t.save.saving
        : state === 'saved'
          ? guest
            ? t.save.savedDevice(t.card.ago.now)
            : t.save.saved(t.card.ago.now)
          : t.save.error;
  const Icon = state === 'idle' ? Bookmark : state === 'saving' ? Loader2 : state === 'saved' ? BookmarkCheck : CircleAlert;
  return (
    <>
      <button
        type="button"
        onClick={state === 'saved' ? onOpen : onSave}
        disabled={state === 'saving'}
        className={cn(
          TEXT_ACTION,
          'disabled:cursor-wait',
          state === 'saved' && 'text-ink dark:text-ink',
          state === 'error' && 'text-danger-ink hover:bg-danger-soft dark:text-danger-ink',
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={state}
            initial={reduce ? false : { opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -3 }}
            transition={{ duration: 0.14 }}
            className="flex items-center gap-1.5 whitespace-nowrap"
          >
            <Icon
              className={cn(
                'size-4 shrink-0',
                state === 'saving' && 'animate-spin motion-reduce:animate-none',
                state === 'saved' && 'text-success-ink',
              )}
              aria-hidden
            />
            {label}
          </motion.span>
        </AnimatePresence>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {state === 'saved' ? t.save.live.saved : state === 'error' ? t.save.live.error : ''}
      </span>
    </>
  );
}
