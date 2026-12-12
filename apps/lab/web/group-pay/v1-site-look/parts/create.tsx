/**
 * Piece 2: the create dialog (`POST /group-pays { checkoutId, message }` + step-up code). The total and the deadline
 * are the server's (read-only); the message is the only thing typed. Creating asks for the code first, with the code
 * boxes of OtpCodeDialog.
 */
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CalendarClock, Info, Link2, Lock, Plane, RotateCw, ShieldCheck, Timer, Users } from 'lucide-react';
import { cn } from '@lab/utils';
import { LEFT_AT_OPEN_MS, OWNER_EMAIL, POT, dateTime, fill, money, useCountdown, useText } from './data';
import { ACTION, Amount, CTA, CodeBoxes, DialogStage, IconBox, Notice, Rich, TEXT_BUTTON } from './ui';
import { Counter, Field, SURFACE, hasLink } from './form';

const MAX = 280;

export function CreateDialog({
  mode,
  startOnCode = false,
  gifts,
  onClose,
  onCreated,
}: {
  mode: 'hold' | 'window';
  startOnCode?: boolean;
  gifts: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const { t, lang } = useText();
  const still = useReducedMotion();
  const [step, setStep] = useState<'form' | 'code'>(startOnCode ? 'code' : 'form');
  const [message, setMessage] = useState(t.create.messageDefault);
  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(false);
  const [codeError, setCodeError] = useState(false);
  const [resendIn, setResendIn] = useState(45);
  const left = useCountdown(mode === 'window' ? 24 * 3600 * 1000 : LEFT_AT_OPEN_MS);
  const linkError = hasLink(message);
  const Back = lang === 'ar' ? ArrowRight : ArrowLeft;

  useEffect(() => {
    if (step !== 'code' || resendIn <= 0) return;
    const id = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [step, resendIn]);

  const submitCode = () => {
    setChecking(true);
    window.setTimeout(() => {
      setChecking(false);
      // Lab rule: 000000 shows the wrong-code state, any other six digits pass.
      if (code === '000000') setCodeError(true);
      else onCreated();
    }, 700);
  };

  const windowEnd = new Date(Date.now() + 24 * 3600 * 1000).toISOString();

  return (
    <DialogStage labelledBy="gp-create-title" describedBy="gp-create-text" onClose={onClose}>
      <AnimatePresence mode="wait" initial={false}>
        {step === 'form' ? (
          <motion.div
            key="form"
            initial={still ? false : { opacity: 0, x: lang === 'ar' ? -16 : 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={still ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <div className="flex items-start gap-3.5 pe-12">
              <IconBox icon={Users} size="lg" />
              <div className="min-w-0">
                <h2 id="gp-create-title" className="text-brand-ink text-xl font-bold">
                  {t.create.title}
                </h2>
                <p id="gp-create-text" className="text-ink-muted mt-1 text-sm leading-relaxed">
                  {mode === 'window' ? t.create.subWindow : t.create.subHold}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <Field label={t.create.target} note={t.create.targetHint}>
                {({ id, describedBy }) => (
                  <div className={cn(SURFACE, 'bg-surface-2')}>
                    <Lock className="text-ink-muted size-4 shrink-0" aria-hidden />
                    <input
                      id={id}
                      readOnly
                      aria-describedby={describedBy}
                      value={money(POT.target, lang)}
                      dir="ltr"
                      className="text-brand-ink min-w-0 flex-1 bg-transparent text-base font-bold outline-none rtl:text-end"
                    />
                  </div>
                )}
              </Field>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink text-sm font-bold">{t.create.deadline}</span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold',
                      mode === 'hold' ? 'bg-success-soft text-success-ink' : 'bg-warning-soft text-warning-ink',
                    )}
                  >
                    {mode === 'hold' ? <ShieldCheck className="size-3.5" aria-hidden /> : <Timer className="size-3.5" aria-hidden />}
                    {mode === 'hold' ? t.create.modeHold : t.create.modeWindow}
                  </span>
                </div>
                <div className={cn(SURFACE, 'h-auto min-h-12 flex-wrap justify-between py-2')}>
                  <span className="text-brand-ink flex items-center gap-2 font-bold">
                    <CalendarClock className="text-action-ink size-4" aria-hidden />
                    {dateTime(mode === 'window' ? windowEnd : POT.deadline, lang)}
                  </span>
                  <span className="bg-action-soft text-action-ink rounded-full px-2.5 py-1 text-xs font-bold tabular-nums">
                    {fill(t.common.leftHm, { h: left.h, m: left.m })}
                  </span>
                </div>
                <p className="text-ink-muted flex items-start gap-1.5 px-0.5 text-xs leading-5 font-medium">
                  <Plane className="mt-1 size-3.5 shrink-0 rtl:-scale-x-100" aria-hidden />
                  {mode === 'window' ? t.create.deadlineHintWindow : t.create.deadlineHintHold}
                </p>
              </div>

              <Field
                label={t.create.message}
                note={t.create.messageHint}
                error={linkError ? t.create.linkError : undefined}
                aside={<Counter n={message.length} max={MAX} />}
              >
                {({ id, describedBy, invalid }) => (
                  <div className={cn(SURFACE, 'h-auto min-h-[96px] items-start py-3')}>
                    <textarea
                      id={id}
                      rows={3}
                      maxLength={MAX}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      aria-describedby={describedBy}
                      aria-invalid={invalid || undefined}
                      className="min-w-0 flex-1 resize-none bg-transparent outline-none"
                    />
                  </div>
                )}
              </Field>

              <Notice icon={Info}>{gifts ? t.create.ifShort : t.create.ifShortNoGift}</Notice>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button type="button" onClick={onClose} className={cn(ACTION, 'min-h-12 px-6')}>
                {t.create.cancel}
              </button>
              <button type="button" disabled={linkError} onClick={() => setStep('code')} className={cn(CTA, 'flex-1')}>
                {t.create.create}
                <Link2 className="size-4" aria-hidden />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="code"
            initial={still ? false : { opacity: 0, x: lang === 'ar' ? -16 : 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={still ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="flex flex-col items-center text-center"
          >
            <button type="button" onClick={() => setStep('form')} className={cn(TEXT_BUTTON, 'self-start')}>
              <Back className="size-4" aria-hidden />
              {t.create.back}
            </button>
            <span className="bg-action-soft text-action-ink mt-2 flex size-14 items-center justify-center rounded-lg">
              <ShieldCheck className="size-7" aria-hidden />
            </span>
            <h2 id="gp-create-title" className="text-brand-ink mt-3 text-xl font-bold">
              {t.create.codeTitle}
            </h2>
            <p id="gp-create-text" className="text-ink-muted mt-1 max-w-sm text-sm font-medium">
              <Rich
                text={t.create.codeText}
                vars={{
                  email: (
                    <bdi dir="ltr" className="text-ink font-bold">
                      {OWNER_EMAIL}
                    </bdi>
                  ),
                }}
              />
            </p>
            <form
              className="mt-6 flex w-full flex-col items-center gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (code.length === 6) submitCode();
              }}
            >
              <CodeBoxes
                value={code}
                onChange={(next) => {
                  setCode(next);
                  setCodeError(false);
                }}
                label={t.create.codeLabel}
                error={codeError}
                disabled={checking}
              />
              <p role="alert" className={cn('text-danger-ink min-h-5 text-sm font-semibold', !codeError && 'invisible')}>
                {t.create.codeError}
              </p>
              <button type="submit" disabled={checking || code.length !== 6} className={cn(CTA, 'w-full')}>
                {checking ? t.create.checking : t.create.confirm}
              </button>
              <div className="border-border flex w-full items-center justify-between gap-3 border-t pt-4">
                <span className="text-ink-muted text-sm font-semibold">
                  <Amount>{money(POT.target, lang)}</Amount>
                </span>
                <button
                  type="button"
                  disabled={resendIn > 0}
                  onClick={() => setResendIn(45)}
                  className="text-ink hover:bg-surface-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-bold transition-colors disabled:cursor-default disabled:opacity-60"
                >
                  <RotateCw className="size-4" aria-hidden />
                  {resendIn > 0 ? fill(t.create.resendIn, { s: resendIn }) : t.create.resend}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </DialogStage>
  );
}
