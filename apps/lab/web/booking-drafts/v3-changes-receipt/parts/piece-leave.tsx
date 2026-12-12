import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { CheckoutScene, ExtrasStep, PriceHoldBar, ReviewStep, WizardFooter } from './checkout-scene';
import { RUH_IST, day } from './data';
import { SavedBookingCard } from './saved-booking-card';
import { DIALOG_PRIMARY, DIALOG_SECONDARY, Notice, StatusPill, TEXT_ACTION } from './ui';

export type LeaveScenario = 'signedIn' | 'guest' | 'held';

/** Piece 1: the three-choice leave dialog, open over the step the customer is leaving. */
export function LeavePiece({
  scenario,
  onSaved,
  onNote,
}: {
  scenario: LeaveScenario;
  onSaved: () => void;
  onNote: (message: string) => void;
}) {
  const t = useT(messages);
  const [open, setOpen] = useState(true);
  const held = scenario === 'held';
  return (
    <CheckoutScene
      step={held ? 3 : 2}
      onLeave={() => setOpen(true)}
      overlay={
        <LeaveDialog
          open={open}
          scenario={scenario}
          onStay={() => setOpen(false)}
          onSave={() => {
            setOpen(false);
            onSaved();
          }}
          onDiscard={() => {
            setOpen(false);
            onNote(t.board.outcome.discarded);
          }}
          onSignIn={() => onNote(t.board.outcome.signIn)}
        />
      }
    >
      {held ? (
        <>
          <PriceHoldBar time="12:30" />
          <ReviewStep footer={<WizardFooter nextLabel={t.checkout.toPayment} />} />
        </>
      ) : (
        <ExtrasStep footer={<WizardFooter nextLabel={t.checkout.next} />} />
      )}
    </CheckoutScene>
  );
}

function LeaveDialog({
  open,
  scenario,
  onStay,
  onSave,
  onDiscard,
  onSignIn,
}: {
  open: boolean;
  scenario: LeaveScenario;
  onStay: () => void;
  onSave: () => void;
  onDiscard: () => void;
  onSignIn: () => void;
}) {
  const t = useT(messages);
  const locale = useLocale();
  const reduce = useReducedMotion();
  const stayRef = useRef<HTMLButtonElement>(null);
  const guest = scenario === 'guest';
  const b = RUH_IST;
  const extras = b.extras.map((extra) => extra[locale]).join(locale === 'ar' ? '، ' : ', ');

  // Initial focus on the safe choice; Esc = stay.
  useEffect(() => {
    if (!open) return;
    stayRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onStay();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onStay]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="leave"
          className="absolute inset-0 z-40"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.15 } }}
        >
          <div className="absolute inset-0 bg-black/50" onClick={onStay} aria-hidden />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-title"
            aria-describedby="leave-text"
            initial={reduce ? false : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-20 mx-auto grid w-[calc(100%-2rem)] max-w-lg gap-4 rounded-lg border border-border bg-background p-5 shadow-lg sm:top-28 sm:p-6"
          >
            <div className="flex flex-col gap-2 text-center">
              <h2 id="leave-title" className="text-lg leading-snug font-semibold text-foreground">
                {t.leave.title}
              </h2>
              <p id="leave-text" className="text-sm leading-relaxed text-muted-foreground">
                {guest ? t.leave.textGuest : t.leave.text}
              </p>
            </div>

            <SavedBookingCard
              booking={b}
              density="compact"
              labelledBy="leave-card-title"
              status={<StatusPill tone="neutral">{guest ? t.card.status.deviceOnly : t.card.status.willSave}</StatusPill>}
              savedLine={t.card.keptUntil(day(b.expiresAt, locale, false))}
            >
              <p className="border-t border-border px-4 py-3 text-xs leading-relaxed text-ink sm:px-5">
                <span className="font-bold">{t.card.keeps}: </span>
                {guest ? t.card.keepsGuest(extras) : t.card.keepsList(extras)}
              </p>
            </SavedBookingCard>

            {scenario === 'held' && <Notice tone="warning">{t.leave.holdEnds('12:30')}</Notice>}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3">
              <button
                type="button"
                onClick={onDiscard}
                className={cn(TEXT_ACTION, 'text-danger-ink hover:bg-danger-soft dark:text-danger-ink')}
              >
                {t.leave.discard}
              </button>
              <button ref={stayRef} type="button" onClick={onStay} className={DIALOG_SECONDARY}>
                {t.leave.stay}
              </button>
              <button type="button" onClick={onSave} className={DIALOG_PRIMARY}>
                {guest ? t.leave.saveGuest : t.leave.save}
              </button>
            </div>
            {guest && (
              <div className="-mt-1 flex justify-center border-t border-border pt-3">
                <button type="button" onClick={onSignIn} className={TEXT_ACTION}>
                  {t.leave.signIn}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
