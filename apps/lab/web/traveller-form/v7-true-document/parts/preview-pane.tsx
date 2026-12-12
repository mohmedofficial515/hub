import { useRef, useState } from 'react';
import { motion, useDragControls, useReducedMotion } from 'framer-motion';
import { Dialog, Popover } from 'radix-ui';
import { ChevronUp, Info, Repeat2, X } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { Flag, ageCategory, completion, fill, passportValidity, type TravellerValues } from '../../kit';
import { messages } from '../i18n';
import { DocInteractive, type FieldKey } from './doc-bits';
import { IdCard, TD1 } from './id-card';
import { PassportPage, TD3 } from './passport-page';

interface PaneProps {
  values: TravellerValues;
  active: FieldKey | null;
  onJump: (field: FieldKey) => void;
}

/** The facts `completion()` counts, in form order, for the footer's "Next: …" link. */
export function nextMissing(v: TravellerValues): { key: 'givenName' | 'familyName' | 'dateOfBirth' | 'gender' | 'document'; field: FieldKey } | null {
  if (!v.givenName) return { key: 'givenName', field: 'givenName' };
  if (!v.familyName) return { key: 'familyName', field: 'familyName' };
  if (!v.dateOfBirth) return { key: 'dateOfBirth', field: 'dateOfBirth' };
  if (!v.gender) return { key: 'gender', field: 'gender' };
  if ((v.documentNumber || v.issuingCountry || v.expiresOn) && !(v.documentNumber && v.issuingCountry && v.expiresOn)) {
    return { key: 'document', field: !v.documentNumber ? 'documentNumber' : !v.issuingCountry ? 'issuingCountry' : 'expiresOn' };
  }
  return null;
}

/** A small ring with the count. */
export function ProgressRing({ done, total, className }: { done: number; total: number; className?: string }) {
  const t = useT(messages);
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <span className={cn('relative grid size-10 shrink-0 place-items-center', className)} role="img" aria-label={fill(t.footer.progress, { done, total })}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle cx="18" cy="18" r={r} fill="none" stroke="currentColor" strokeWidth="3" className="text-surface-3" />
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - done / total)}
          className={cn('transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none', done === total ? 'text-success' : 'text-action')}
        />
      </svg>
      <span className="text-[11px] font-bold text-brand-ink tabular-nums" aria-hidden>
        {done}/{total}
      </span>
    </span>
  );
}

function WhyPopover() {
  const t = useT(messages);
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={t.preview.whyTitle}
        className="-me-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-ink-muted transition-colors outline-none hover:bg-surface-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/50 data-[state=open]:bg-surface-3 data-[state=open]:text-ink"
      >
        <Info className="size-[18px]" aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="end"
          sideOffset={6}
          collisionPadding={16}
          className="z-[200] w-72 rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none"
        >
          <p className="text-sm font-bold text-brand-ink">{t.preview.whyTitle}</p>
          <p className="mt-1 text-xs leading-relaxed font-medium text-ink-muted">{t.preview.why}</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** The document the form is filling: the passport data page or the ID card, at its true proportions. */
function TheDocument({ values, active, onJump, back }: PaneProps & { back: boolean }) {
  return values.documentType === 'NATIONAL_ID' ? (
    <IdCard values={values} active={active} onJump={onJump} back={back} />
  ) : (
    <PassportPage values={values} active={active} onJump={onJump} />
  );
}

/** One quiet line under the document: progress ring, the name as the ticket prints it, and the card flip. */
function QuietLine({ values: v, onJump, back, setBack }: Omit<PaneProps, 'active'> & { back: boolean; setBack: (b: boolean) => void }) {
  const t = useT(messages);
  const locale = useLocale();
  const { done, total } = completion(v);
  const name = [v.title, v.givenName, v.familyName].filter(Boolean).join(' ');
  // Age category and validity live here, not on the document: a real data page prints neither.
  const category = ageCategory(v.dateOfBirth);
  const validity = passportValidity(v.expiresOn);
  const date = v.expiresOn
    ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${v.expiresOn}T00:00:00Z`))
    : '';
  const validityText = validity === 'ok' ? fill(t.validUntil, { date }) : validity === 'soon' ? fill(t.expiresSoon, { date }) : validity === 'expired' ? fill(t.expiredOn, { date }) : '';
  const status = [category ? t.age[category] : '', validityText].filter(Boolean);
  return (
    <div className="flex min-h-11 items-center gap-3">
      <ProgressRing done={done} total={total} className="size-9" />
      <button
        type="button"
        onClick={() => onJump(v.title ? 'givenName' : 'title')}
        className="-mx-2 flex min-h-11 min-w-0 flex-1 cursor-pointer flex-col items-start justify-center rounded-lg px-2 text-start outline-none hover:bg-surface-3/60 focus-visible:ring-2 focus-visible:ring-action/50"
      >
        <span className="text-2xs leading-4 font-semibold text-ink-muted">{t.preview.onTicket}</span>
        <span dir="ltr" className="w-full truncate text-start font-mono text-xs leading-5 font-semibold tracking-wider text-brand-ink rtl:text-end">
          {name || '—'}
        </span>
        {status.length > 0 && (
          <span
            className={cn(
              'flex max-w-full items-center gap-1.5 truncate text-xs leading-5 font-semibold',
              validity === 'soon' ? 'text-warning-ink' : validity === 'expired' ? 'text-danger-ink' : 'text-ink-muted',
            )}
          >
            <span
              className={cn('size-1.5 shrink-0 rounded-full', validity === 'soon' ? 'bg-warning' : validity === 'expired' ? 'bg-danger' : validity === 'ok' ? 'bg-success' : 'bg-ink-subtle')}
              aria-hidden
            />
            <span className="truncate">{status.join(' · ')}</span>
          </span>
        )}
      </button>
      {v.documentType === 'NATIONAL_ID' && (
        <button
          type="button"
          onClick={() => setBack(!back)}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-border-strong bg-card px-3 text-xs font-semibold text-brand-ink transition-colors outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50"
        >
          <Repeat2 className="size-4" aria-hidden />
          {back ? t.preview.showFront : t.preview.showBack}
        </button>
      )}
    </div>
  );
}

/**
 * Desktop: the preview column. The document box is a size container, so the page takes the largest size that
 * fits both the width and the height left, with its ratio locked (never a scroll).
 */
export function PreviewPane(props: PaneProps) {
  const t = useT(messages);
  const [back, setBack] = useState(false);
  const ratio = props.values.documentType === 'NATIONAL_ID' ? TD1.w / TD1.h : TD3.w / TD3.h;
  return (
    <div className="flex h-full flex-col gap-4 p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-2xs font-bold tracking-[0.18em] text-ink-muted uppercase">{t.preview.label}</p>
          <h3 className="text-sm leading-6 font-bold text-brand-ink">{t.preview.heading}</h3>
        </div>
        <WhyPopover />
      </div>
      {/* Document and its quiet line travel together, centred in the space left; the document takes the largest
          size that fits that space with its ratio locked. */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center [container-type:size]">
        <div data-doc-frame className="space-y-3" style={{ width: `min(100cqw, calc((100cqh - 76px) * ${ratio.toFixed(4)}))` }}>
          <TheDocument {...props} back={back && props.values.documentType === 'NATIONAL_ID'} />
          <QuietLine values={props.values} onJump={props.onJump} back={back} setBack={setBack} />
        </div>
      </div>
    </div>
  );
}

/**
 * Full-screen viewer for phones: the document as large as the screen allows at its true ratio, turned 90° on a
 * portrait screen so a passport page reads at nearly the full height. Radix Dialog: focus moves to Close, Escape closes.
 */
function DocumentViewer({ open, onOpenChange, values, back }: { open: boolean; onOpenChange: (o: boolean) => void; values: TravellerValues; back: boolean }) {
  const t = useT(messages);
  const ratio = values.documentType === 'NATIONAL_ID' ? TD1.w / TD1.h : TD3.w / TD3.h;
  const closeRef = useRef<HTMLButtonElement>(null);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            closeRef.current?.focus();
          }}
          className="fixed inset-0 z-[70] flex flex-col bg-surface-2 text-ink outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none"
        >
          <div className="flex shrink-0 items-center gap-3 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="truncate text-base leading-6 font-bold text-brand-ink">{t.preview.viewerTitle}</Dialog.Title>
              <p className="truncate text-xs leading-5 text-ink-muted landscape:hidden">{t.preview.viewerHint}</p>
            </div>
            <Dialog.Close
              ref={closeRef}
              aria-label={t.dialog.close}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-card text-ink shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-action/50"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          <div className="relative m-4 min-h-0 flex-1 overflow-hidden [container-type:size]">
            <div
              data-doc-frame="viewer"
              className="absolute start-1/2 top-1/2 w-(--flat) -translate-y-1/2 portrait:w-(--turned) portrait:rotate-90 ltr:-translate-x-1/2 rtl:translate-x-1/2"
              style={
                {
                  '--flat': `min(100cqw, calc(100cqh * ${ratio.toFixed(4)}))`,
                  '--turned': `min(100cqh, calc(100cqw * ${ratio.toFixed(4)}))`,
                } as React.CSSProperties
              }
            >
              <DocInteractive.Provider value={false}>
                <TheDocument values={values} active={null} onJump={() => {}} back={back} />
              </DocInteractive.Provider>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/**
 * Phones and tablets: a strip above the form; tapping it opens a bottom sheet over the form (scrim, drag handle,
 * close button, focus moved in and trapped, Escape closes, focus back on the strip). The sheet scrolls when the
 * screen is short; tapping the document opens the full-screen viewer.
 */
export function PreviewStrip(props: PaneProps) {
  const t = useT(messages);
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const [open, setOpen] = useState(false);
  const [viewer, setViewer] = useState(false);
  const [back, setBack] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const v = props.values;
  const name = [v.title, v.givenName, v.familyName].filter(Boolean).join(' ');
  const { done, total } = completion(v);
  const isId = v.documentType === 'NATIONAL_ID';

  const jump = (field: FieldKey) => {
    setOpen(false);
    // Let the sheet hand focus back to the strip first, then the field takes it.
    window.setTimeout(() => props.onJump(field), 80);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="flex min-h-12 w-full shrink-0 cursor-pointer items-center gap-3 border-b border-border bg-surface-2 px-4 py-1.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-inset sm:px-6">
        <ProgressRing done={done} total={total} className="size-9" />
        <span className="min-w-0 flex-1">
          <span className="block text-2xs font-bold tracking-[0.16em] text-ink-muted uppercase">{t.preview.label}</span>
          <span className="flex min-w-0 items-center gap-2">
            {v.nationality && <Flag code={v.nationality} />}
            {name ? (
              <span dir="ltr" className="truncate font-mono text-sm font-semibold tracking-wider text-brand-ink">
                {name}
              </span>
            ) : (
              <span className="truncate text-sm font-semibold text-ink-muted">{t.preview.newTraveller}</span>
            )}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-card px-3 py-1.5 text-xs font-semibold text-ink shadow-xs">
          <span className="hidden min-[400px]:inline">{t.preview.expand}</span>
          <span className="sr-only min-[400px]:hidden">{t.preview.expand}</span>
          <ChevronUp className="size-4" aria-hidden />
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/40 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content
          asChild
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            // Focus goes into the sheet (its close button), which also arms Radix's focus trap.
            e.preventDefault();
            closeRef.current?.focus();
          }}
        >
          <motion.div
            initial={reduce ? { opacity: 0 } : { y: '100%' }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.32, ease: [0.2, 0.8, 0.2, 1] }}
            drag={reduce ? false : 'y'}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 600) setOpen(false);
            }}
            className="fixed inset-x-0 bottom-0 z-[61] flex max-h-[92dvh] flex-col overflow-hidden rounded-t-3xl border-t border-border bg-card text-ink shadow-2xl outline-none"
          >
            <div className="shrink-0">
              <div className="flex cursor-grab touch-none justify-center pt-2.5 pb-1 active:cursor-grabbing" onPointerDown={(e) => drag.start(e)} aria-hidden>
                <span className="h-1.5 w-10 rounded-full bg-border-strong" />
              </div>
              <div className="flex items-center gap-2 px-4 pb-2">
                <div className="min-w-0 flex-1">
                  <Dialog.Title className="text-base leading-6 font-bold text-brand-ink">{t.preview.heading}</Dialog.Title>
                  <p className="truncate text-xs leading-5 text-ink-muted">
                    <span className="pointer-fine:hidden">{t.preview.sheetHintTouch}</span>
                    <span className="hidden pointer-fine:inline">{t.preview.sheetHint}</span>
                  </p>
                </div>
                <WhyPopover />
                <Dialog.Close
                  ref={closeRef}
                  aria-label={t.dialog.close}
                  className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-ink-muted outline-none hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/50"
                >
                  <X className="size-5" aria-hidden />
                </Dialog.Close>
              </div>
            </div>
            {/* Scrolls only when the screen is too short (a landscape phone); no scrollbar chrome. */}
            <div
              data-sheet-body
              className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <button
                type="button"
                onClick={() => setViewer(true)}
                aria-label={t.preview.viewLarger}
                className="mx-auto block w-full max-w-md cursor-zoom-in rounded-2xl text-start outline-none focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <DocInteractive.Provider value={false}>
                  <TheDocument values={v} active={props.active} onJump={jump} back={back && isId} />
                </DocInteractive.Provider>
              </button>
              <div className="mx-auto max-w-md">
                <QuietLine values={v} onJump={jump} back={back} setBack={setBack} />
              </div>
            </div>
            <DocumentViewer open={viewer} onOpenChange={setViewer} values={v} back={back && isId} />
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
