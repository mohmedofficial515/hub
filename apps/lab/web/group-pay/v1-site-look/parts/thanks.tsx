/**
 * Piece 7: the contribution outcome (`GET …/contributions/:id/outcome?sig=`), so it works with no session, like
 * checkout/outcome-card.tsx. Paid: the success mark of OtpCodeDialog, the pot after this contribution, the receipt.
 * Pending: follows on its own. Failed: nothing charged, the seat is kept for a while, try again.
 */
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Hourglass, Loader2, Mail, Plane, RotateCw, Share2, XCircle } from 'lucide-react';
import { cn } from '@lab/utils';
import { POT, fill, money, useText } from './data';
import { ACTION, Amount, CTA, IconBox, ProgressBar, Rich, SOFT_ACTION, SandboxNote } from './ui';
import { HeroBand } from './site';

export type ThanksState = 'paid' | 'pending' | 'failed';

function SuccessMark() {
  const still = useReducedMotion();
  return (
    <svg viewBox="0 0 64 64" aria-hidden className="text-success-ink size-20">
      <circle cx="32" cy="32" r="30" className="fill-success-soft" />
      <motion.path
        d="M20 33l8 8 16-17"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={still ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.15 }}
      />
    </svg>
  );
}

export function ThanksPage({ state, sandbox, onBack, onRetry }: { state: ThanksState; sandbox: boolean; onBack: () => void; onRetry: () => void }) {
  const { t, lang } = useText();
  const owner = POT.ownerFirstName[lang];
  const name = lang === 'ar' ? 'سارة' : 'Sara';
  const Back = lang === 'ar' ? ArrowRight : ArrowLeft;
  const amount = <Amount>{money(100, lang)}</Amount>;

  return (
    <div className="bg-background text-foreground min-h-screen pb-20">
      <HeroBand signedIn={false} active={-1} className="h-[200px] sm:h-[220px]" />
      <div className="relative z-10 container mx-auto -mt-24 max-w-2xl px-4">
        {sandbox && <SandboxNote className="mb-4" />}
        <section aria-labelledby="gp-t-title" className="border-border bg-card rounded-3xl border px-5 py-8 sm:px-10">
          <div className="flex flex-col items-center text-center" role={state === 'pending' ? 'status' : undefined}>
            {state === 'paid' && <SuccessMark />}
            {state === 'pending' && (
              <span className="bg-info-soft text-info-ink flex size-20 items-center justify-center rounded-full">
                <Loader2 className="size-9 animate-spin motion-reduce:animate-none" aria-hidden />
              </span>
            )}
            {state === 'failed' && (
              <span className="bg-danger-soft text-danger-ink flex size-20 items-center justify-center rounded-full">
                <XCircle className="size-9" aria-hidden />
              </span>
            )}
            <h1 id="gp-t-title" className="text-brand-ink mt-4 text-2xl font-bold text-balance">
              {state === 'paid' ? <Rich text={t.thanks.paidTitle} vars={{ name, amount }} /> : state === 'pending' ? t.thanks.pendingTitle : t.thanks.failedTitle}
            </h1>
            <p className="text-ink-muted mt-2 max-w-lg text-sm leading-relaxed">
              {state === 'paid' ? (
                fill(t.thanks.paidText, { owner })
              ) : state === 'pending' ? (
                t.thanks.pendingText
              ) : (
                <Rich text={t.thanks.failedText} vars={{ amount, m: 24 }} />
              )}
            </p>
            {state === 'pending' && (
              <p className="bg-surface-2 text-ink mt-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold">
                <span className="bg-info size-2 animate-pulse rounded-full motion-reduce:animate-none" aria-hidden />
                {t.thanks.pendingLine}
              </p>
            )}
          </div>

          {state === 'paid' && (
            <div className="border-border mt-7 rounded-2xl border p-4">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-ink">
                  <Rich
                    text={t.contrib.strip}
                    vars={{ c: <Amount className="text-brand-ink text-lg font-bold">{money(800, lang)}</Amount>, t: <Amount>{money(POT.target, lang)}</Amount> }}
                  />
                </span>
                <span className="bg-action-soft text-action-ink rounded-full px-2 py-0.5 text-xs font-bold">65%</span>
              </div>
              <ProgressBar percent={65} label={t.common.collected} className="mt-3" />
              <div className="text-ink-muted mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span>
                  {t.common.remaining} <Amount className="text-ink font-bold">{money(440, lang)}</Amount>
                </span>
                <span className="flex items-center gap-1">
                  <Hourglass className="size-3.5" aria-hidden />
                  {fill(t.common.leftHm, { h: 41, m: 5 })}
                </span>
              </div>
            </div>
          )}

          {state !== 'failed' && (
            <dl className="border-border divide-border mt-4 divide-y rounded-2xl border text-sm">
              {state === 'paid' && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <dt className="text-ink-muted flex items-center gap-2">
                    <Mail className="text-action-ink size-4" aria-hidden />
                    {t.thanks.receipt}
                  </dt>
                  <dd className="text-ink font-bold" dir="ltr">
                    s•••@example.com
                  </dd>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <dt className="text-ink-muted">{t.thanks.ref}</dt>
                <dd className="text-ink font-bold tracking-wide" dir="ltr">
                  GP-7KQ2XW-0005
                </dd>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <dt className="text-ink-muted">{t.thanks.ifCancelled}</dt>
                <dd className="text-ink font-bold">{t.thanks.refundCard}</dd>
              </div>
            </dl>
          )}

          <div className={cn('mt-5 grid gap-2', state === 'paid' && 'sm:grid-cols-2')}>
            {state === 'failed' ? (
              <>
                <button type="button" onClick={onRetry} className={CTA}>
                  <RotateCw className="size-4" aria-hidden />
                  {t.thanks.retry}
                </button>
                <button type="button" onClick={onBack} className={cn(ACTION, 'min-h-12')}>
                  <Back className="size-4" aria-hidden />
                  {t.thanks.back}
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={onBack} className={cn(ACTION, 'min-h-12')}>
                  <Back className="size-4" aria-hidden />
                  {t.thanks.back}
                </button>
                {state === 'paid' && (
                  <button type="button" className={cn(ACTION, 'min-h-12')}>
                    <Share2 className="size-4" aria-hidden />
                    {t.thanks.share}
                  </button>
                )}
              </>
            )}
          </div>

          {state === 'paid' && (
            <div className="bg-surface-2 mt-6 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
              <IconBox icon={Plane} />
              <div className="min-w-0 flex-1">
                <p className="text-brand-ink font-bold">{t.thanks.dream}</p>
                <p className="text-ink-muted mt-1 text-sm">{t.thanks.dreamText}</p>
              </div>
              <button type="button" className={cn(SOFT_ACTION, 'shrink-0')}>
                {t.thanks.open}
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
