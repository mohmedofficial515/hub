/**
 * Piece 3: the share window after creating (trip-share-dialog.tsx cloned): the short link with copy, WhatsApp
 * (`https://wa.me/?text=` message + link), "More…" (`navigator.share` where it exists), the facts that matter and
 * "Stop the link" behind a confirmation. Beside it on wide screens, how the message reads in a chat.
 */
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, CheckCheck, Link2, Link2Off, Mic, Plane, Share2, ShieldCheck, Users } from 'lucide-react';
import { cn } from '@lab/utils';
import { POT, dateTime, money, useText } from './data';
import { ACTION, Amount, CopyButton, DANGER, DialogStage, Rich, TEXT_DANGER } from './ui';

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.2-.2-.5-.3Z" />
    </svg>
  );
}

/** A plain picture of the chat message; neutral surfaces, no photo (the real preview is the site's OG card). */
function ChatPreview() {
  const { t, lang } = useText();
  const Back = lang === 'ar' ? ArrowRight : ArrowLeft;
  return (
    <figure aria-label={t.share.previewLabel} className="mx-auto w-full max-w-[280px]">
      <div className="bg-surface-inverse rounded-[2.2rem] p-2.5 shadow-xl">
        <div className="bg-surface-2 overflow-hidden rounded-[1.8rem]">
          <div className="bg-action flex items-center gap-2.5 px-3.5 py-3 text-white">
            <Back className="size-4 shrink-0" aria-hidden />
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/20">
              <Users className="size-4" aria-hidden />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-bold">{t.share.chatName}</span>
              <span className="block truncate text-[11px] text-white/80">{t.share.chatMembers}</span>
            </span>
          </div>
          <div className="flex min-h-[340px] flex-col gap-3 px-3 py-4">
            <span className="bg-card text-ink-muted mx-auto rounded-md px-2.5 py-0.5 text-[11px] font-semibold shadow-xs">{t.share.today}</span>
            <div className="bg-success-soft ms-auto w-[90%] overflow-hidden rounded-xl rounded-se-sm shadow-xs">
              <div className="bg-surface-brand-deep relative flex h-24 items-center justify-center">
                <Plane className="size-9 text-white/70 rtl:-scale-x-100" aria-hidden />
                <span className="text-surface-brand-deep absolute end-2 bottom-2 rounded-md bg-white px-1.5 py-0.5 text-xs font-extrabold" dir="ltr">
                  go<span className="text-action">teav</span>
                </span>
              </div>
              <div className="border-success/20 bg-card/60 border-b px-2.5 py-2">
                <p className="text-ink text-xs font-bold">{t.share.previewTitle}</p>
                <p className="text-ink-muted text-[11px]">{t.share.previewText}</p>
                <p className="text-ink-muted text-[10px]" dir="ltr">
                  goteav.com
                </p>
              </div>
              <div className="px-2.5 py-2">
                <p className="text-ink text-xs leading-relaxed">{t.create.messageDefault}</p>
                <p className="text-action-ink text-xs font-semibold" dir="ltr">
                  {POT.shortUrl}
                </p>
                <p className="text-ink-muted mt-1 flex items-center justify-end gap-1 text-[10px]" dir="ltr">
                  10:24 <CheckCheck className="text-info size-3" aria-hidden />
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 pb-3">
            <span className="bg-card text-ink-muted flex h-9 flex-1 items-center rounded-full px-3 text-[11px]">{t.share.typing}</span>
            <span className="bg-action flex size-9 items-center justify-center rounded-full text-white">
              <Mic className="size-4" aria-hidden />
            </span>
          </div>
        </div>
      </div>
    </figure>
  );
}

export function ShareDialog({ confirmFirst = false, onClose, onToast }: { confirmFirst?: boolean; onClose: () => void; onToast: (title: string, text: string) => void }) {
  const { t, lang } = useText();
  const still = useReducedMotion();
  const [confirm, setConfirm] = useState(confirmFirst);
  const [stopped, setStopped] = useState(false);
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;
  const text = `${t.create.messageDefault}\nhttps://${POT.shortUrl}`;

  return (
    <DialogStage labelledBy="gp-share-title" describedBy="gp-share-text" onClose={onClose} wide>
      <div className="grid md:grid-cols-[minmax(0,1fr)_330px]">
        <div className="p-5 sm:p-7">
          <div className="flex items-start gap-3.5 pe-12">
            <span className="bg-success-soft text-success-ink ring-success/10 flex size-12 shrink-0 items-center justify-center rounded-full ring-8">
              <CheckCircle2 className="size-6" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 id="gp-share-title" className="text-brand-ink text-xl font-bold">
                {t.share.title}
              </h2>
              <p id="gp-share-text" className="text-ink-muted mt-1 text-sm leading-relaxed">
                {t.share.text}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="gp-share-link" className="text-ink text-sm font-bold">
              {t.share.linkLabel}
            </label>
            <div
              className={cn(
                'border-border-strong bg-background mt-1.5 flex h-14 items-center gap-2 rounded-xl border ps-3.5 pe-2',
                stopped && 'opacity-60',
              )}
            >
              <Link2 className="text-ink-muted size-4 shrink-0" aria-hidden />
              <input
                id="gp-share-link"
                readOnly
                dir="ltr"
                value={POT.shortUrl}
                onFocus={(event) => event.currentTarget.select()}
                className={cn('text-brand-ink min-w-0 flex-1 bg-transparent text-base font-bold outline-none rtl:text-end', stopped && 'line-through')}
              />
              {!stopped && <CopyButton text={POT.shortUrl} />}
            </div>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noreferrer"
              aria-disabled={stopped || undefined}
              className={cn(
                'bg-success hover:bg-success/90 focus-visible:ring-secondary/40 text-success-foreground inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-bold shadow-sm transition outline-none focus-visible:ring-4',
                stopped && 'pointer-events-none opacity-50',
              )}
            >
              <WhatsAppIcon className="size-5" />
              {t.share.whatsapp}
            </a>
            <button
              type="button"
              disabled={stopped}
              onClick={() => {
                if (canShare) void navigator.share({ text }).catch(() => undefined);
              }}
              className={cn(ACTION, 'min-h-12 px-5 text-base')}
            >
              <Share2 className="size-4" aria-hidden />
              {t.share.more}
            </button>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-2">
            <div className="border-border rounded-xl border p-3.5">
              <dt className="text-ink-muted text-xs font-semibold">{t.share.collected}</dt>
              <dd className="mt-1 text-sm">
                <Amount className="text-brand-ink text-lg font-bold">{money(0, lang)}</Amount>{' '}
                <span className="text-ink-muted text-xs">
                  <Rich text={t.common.of} vars={{ amount: <Amount>{money(POT.target, lang)}</Amount> }} />
                </span>
              </dd>
            </div>
            <div className="border-border rounded-xl border p-3.5">
              <dt className="text-ink-muted text-xs font-semibold">{t.share.deadline}</dt>
              <dd className="text-brand-ink mt-1 text-sm font-bold">{dateTime(POT.deadline, lang)}</dd>
            </div>
          </dl>

          <p className="border-info/30 bg-info-soft/50 text-ink mt-3 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed font-medium">
            <ShieldCheck className="text-info-ink dark:text-secondary mt-0.5 size-4 shrink-0" aria-hidden />
            {t.share.privacy}
          </p>

          <AnimatePresence mode="wait" initial={false}>
            {stopped ? (
              <motion.p
                key="stopped"
                role="status"
                initial={still ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-surface-2 text-ink mt-4 flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-sm font-semibold"
              >
                <Link2Off className="text-ink-muted mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  {t.share.stopped}
                  <span className="text-ink-muted block text-xs font-medium">{t.share.stoppedText}</span>
                </span>
              </motion.p>
            ) : confirm ? (
              <motion.section
                key="confirm"
                aria-labelledby="gp-stop-title"
                initial={still ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="border-border mt-4 rounded-2xl border p-4"
              >
                <p id="gp-stop-title" className="text-ink flex items-center gap-2 text-sm font-bold">
                  <Link2Off className="text-danger-ink size-4" aria-hidden />
                  {t.share.stopTitle}
                </p>
                <p className="text-ink-muted mt-1 text-xs leading-relaxed">{t.share.stopText}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={DANGER}
                    onClick={() => {
                      setStopped(true);
                      setConfirm(false);
                      onToast(t.share.stopped, t.share.stoppedText);
                    }}
                  >
                    <Link2Off className="size-4" aria-hidden />
                    {t.share.stopYes}
                  </button>
                  <button type="button" className={ACTION} onClick={() => setConfirm(false)} autoFocus>
                    {t.share.keep}
                  </button>
                </div>
              </motion.section>
            ) : (
              <motion.div key="stop" className="mt-3 flex flex-wrap items-center justify-between gap-x-4">
                <button type="button" className={TEXT_DANGER} onClick={() => setConfirm(true)}>
                  <Link2Off className="size-4" aria-hidden />
                  {t.share.stop}
                </button>
                <span className="text-ink-muted text-xs">{t.share.stopHint}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="bg-surface-2/60 border-border hidden items-center justify-center rounded-e-3xl border-s p-6 pt-16 md:flex">
          <ChatPreview />
        </div>
      </div>
    </DialogStage>
  );
}
