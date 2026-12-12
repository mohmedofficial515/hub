/**
 * Copies of the site's small pieces, with the classes of their sources in web/src: Notice (reservation/parts.tsx),
 * the ringed icon box (manage-booking/panel.tsx, hold-offer.tsx), the Dialog shell (components/ui/dialog.tsx) drawn in
 * place, the sonner toast, the trips status pill (text + dot), the code boxes of OtpCodeDialog, and the quiet
 * ACTION / DANGER buttons of trip-share-dialog.tsx.
 */
import { Fragment, useId, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, FlaskConical, Info, TriangleAlert, X } from 'lucide-react';
import { cn } from '@lab/utils';
import { useText } from './data';

const RING = 'outline-none focus-visible:ring-4 focus-visible:ring-secondary/40';

/** The teal CTA of the site (`bg-action`, white text). */
export const CTA = cn(
  'bg-action hover:bg-action-hover inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-6 text-base font-bold text-white shadow-md transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60',
  RING,
);
/** A quiet outlined action (manage-styles.ts ACTION), 44 px tall. */
export const ACTION = cn(
  'border-border bg-card text-ink hover:bg-surface-2 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
  RING,
);
export const DANGER = cn(ACTION, 'border-danger/30 text-danger-ink hover:bg-danger-soft');
/** The softer action of HoldOffer: teal outline that fills on hover. */
export const SOFT_ACTION = cn(
  'border-action/40 text-action-ink hover:bg-action-soft inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border bg-card px-5 text-sm font-bold transition-colors',
  RING,
);
export const TEXT_BUTTON = cn(
  'text-action-ink inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md text-sm font-bold hover:underline',
  RING,
);
export const TEXT_DANGER = cn(
  'text-danger-ink inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md text-sm font-bold hover:underline',
  RING,
);
export const FOCUS = RING;

/** Amount isolated from the surrounding direction, as the site's `dir="ltr"` totals. */
export function Amount({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span dir="ltr" className={cn('inline-block tabular-nums', className)}>
      {children}
    </span>
  );
}

/** The ringed icon box of Panel / StepCard / HoldOffer. */
export function IconBox({
  icon: Icon,
  size = 'md',
  tone = 'action',
}: {
  icon: ComponentType<{ className?: string }>;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'action' | 'success' | 'warning' | 'danger' | 'neutral';
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center ring-4',
        size === 'sm' && 'size-9 rounded-lg',
        size === 'md' && 'size-11 rounded-lg',
        size === 'lg' && 'size-12 rounded-2xl',
        tone === 'action' && 'bg-secondary/10 text-secondary ring-secondary/5',
        tone === 'success' && 'bg-success-soft text-success-ink ring-success/10',
        tone === 'warning' && 'bg-warning-soft text-warning-ink ring-warning/10',
        tone === 'danger' && 'bg-danger-soft text-danger-ink ring-danger/10',
        tone === 'neutral' && 'bg-surface-3 text-ink-muted ring-border/40',
      )}
    >
      <Icon className={size === 'sm' ? 'size-4' : 'size-5'} />
    </span>
  );
}

/** reservation/parts.tsx Notice: info (blue) or warning (amber). Full border, no stripe. */
export function Notice({
  children,
  tone = 'info',
  className,
  icon,
  role,
}: {
  children: ReactNode;
  tone?: 'info' | 'warning' | 'success';
  className?: string;
  icon?: ComponentType<{ size?: number; className?: string }>;
  role?: 'status' | 'alert';
}) {
  const Icon = icon ?? (tone === 'warning' ? TriangleAlert : tone === 'success' ? CheckCircle2 : Info);
  return (
    <div
      role={role}
      className={cn(
        'flex items-start gap-3 rounded-2xl border p-4',
        tone === 'info' && 'border-info/30 bg-info-soft/50',
        tone === 'warning' && 'border-warning/30 bg-warning-soft/60',
        tone === 'success' && 'border-success/30 bg-success-soft/60',
        className,
      )}
    >
      <Icon
        size={18}
        className={cn(
          'mt-0.5 shrink-0',
          tone === 'info' && 'dark:text-secondary text-info-ink',
          tone === 'warning' && 'text-warning-ink',
          tone === 'success' && 'text-success-ink',
        )}
      />
      <div className="text-ink min-w-0 flex-1 text-sm leading-relaxed font-medium">{children}</div>
    </div>
  );
}

/** The sandbox payment note (components/layout/sandbox-payment-note.tsx look): one amber line. */
export function SandboxNote({ className }: { className?: string }) {
  const { t } = useText();
  return (
    <p
      role="note"
      className={cn(
        'border-warning/30 bg-warning-soft text-warning-ink flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold',
        className,
      )}
    >
      <FlaskConical className="size-4 shrink-0" aria-hidden />
      {t.common.sandbox}
    </p>
  );
}

/** Status pill of the trips list (BADGE_STYLE + StatusDot): text and dot, never colour alone. */
export const PILL_STYLE = {
  success: 'bg-success-soft text-success-ink border-success/60',
  warning: 'bg-warning-soft text-warning-ink border-warning/60',
  neutral: 'bg-surface-3 text-ink border-border',
  info: 'bg-info-soft text-info-ink border-info/60',
  danger: 'bg-danger-soft text-danger-ink border-danger/50',
} as const;

const DOT = {
  success: 'bg-success',
  warning: 'bg-highlight',
  neutral: 'bg-ink-subtle',
  info: 'bg-info',
  danger: 'bg-danger',
} as const;

export function Pill({ tone, children, className }: { tone: keyof typeof PILL_STYLE; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold whitespace-nowrap',
        PILL_STYLE[tone],
        className,
      )}
    >
      <span className={cn('size-2 rounded-full', DOT[tone])} aria-hidden />
      {children}
    </span>
  );
}

/**
 * The pot's progress bar: Radix `Progress` look with `indicatorClassName="bg-action"`, but filled with a logical
 * width so it grows from the reading start in both directions (the Radix indicator translates on the x axis and
 * fills from the left in Arabic too). Grows once on open; still under reduced motion.
 */
export function ProgressBar({ percent, label, className }: { percent: number; label: string; className?: string }) {
  const still = useReducedMotion();
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn('bg-surface-3 relative h-3 w-full overflow-hidden rounded-full', className)}
    >
      <motion.div
        className="bg-action h-full rounded-full"
        initial={still ? false : { width: '0%' }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      />
    </div>
  );
}

/** The site's avatar initial (UserAvatar without a picture). */
export function Initial({ name, tone = 'action', size = 'md' }: { name: string | null; tone?: 'action' | 'gold' | 'neutral'; size?: 'md' | 'lg' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-bold',
        size === 'md' ? 'size-10 text-base' : 'size-14 text-2xl',
        tone === 'action' && 'bg-action-soft text-action-ink',
        tone === 'gold' && 'bg-highlight-soft text-highlight-ink',
        tone === 'neutral' && 'bg-surface-3 text-ink-muted',
      )}
    >
      {name ? name.slice(0, 1) : '?'}
    </span>
  );
}

/**
 * OtpCodeDialog's per-digit boxes over one real input (autofill, paste, one-time-code). `compact` is the smaller
 * size used inside the contribution form.
 */
export function CodeBoxes({
  value,
  onChange,
  label,
  error,
  compact = false,
  disabled = false,
}: {
  value: string;
  onChange: (next: string) => void;
  label: string;
  error?: boolean;
  compact?: boolean;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const length = 6;
  const active = Math.min(value.length, length - 1);
  return (
    <div className="relative w-fit" dir="ltr">
      <div className={cn('flex', compact ? 'gap-1.5 sm:gap-2' : 'gap-2 sm:gap-2.5')} aria-hidden>
        {Array.from({ length }, (_, index) => {
          const digit = value[index];
          const isActive = focused && index === active && !disabled;
          return (
            <span
              key={index}
              className={cn(
                'bg-card text-ink flex items-center justify-center rounded-md border font-bold tabular-nums transition-colors duration-150',
                compact ? 'h-12 w-10 text-xl sm:w-11' : 'h-14 w-11 text-2xl sm:h-15 sm:w-12',
                error ? 'border-danger bg-danger-soft' : digit ? 'border-action' : 'border-border-strong',
                isActive && !error && 'border-action ring-action ring-1',
                disabled && 'opacity-70',
              )}
            >
              {digit ?? (isActive ? <span className="bg-action h-6 w-0.5 rounded-full" /> : null)}
            </span>
          );
        })}
      </div>
      <input
        ref={ref}
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="\d*"
        maxLength={length}
        disabled={disabled}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent opacity-0 outline-none selection:bg-transparent"
      />
    </div>
  );
}

/**
 * The Dialog shell of components/ui/dialog.tsx, drawn in place (not a portal, no focus trap) so the storyboard bar
 * above stays usable. On phones it sits at the bottom like the site's Drawer.
 */
export function DialogStage({
  labelledBy,
  describedBy,
  onClose,
  children,
  wide = false,
  className,
}: {
  labelledBy: string;
  describedBy?: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  className?: string;
}) {
  const { t } = useText();
  const still = useReducedMotion();
  return (
    <div className="fixed inset-x-0 top-[var(--sb-h,0px)] bottom-0 z-50 flex items-end justify-center overflow-y-auto bg-black/50 sm:items-center sm:p-4">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        onKeyDown={(event) => event.key === 'Escape' && onClose()}
        initial={still ? false : { opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'bg-background dark:bg-secondary-dark relative mt-auto w-full rounded-t-3xl border p-5 shadow-lg sm:my-auto sm:rounded-3xl sm:p-7',
          wide ? 'sm:max-w-4xl sm:p-0' : 'sm:max-w-xl',
          className,
        )}
      >
        {children}
        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className={cn(
            'bg-surface-2 text-ink-muted hover:text-ink absolute end-4 top-4 flex size-10 cursor-pointer items-center justify-center rounded-lg transition-colors',
            RING,
          )}
        >
          <X className="size-4" aria-hidden />
        </button>
      </motion.div>
    </div>
  );
}

export interface ToastSpec {
  id: string;
  tone: 'success' | 'default';
  title: string;
  text?: string;
}

/** The site's sonner toast (`richColors`, top-end, under the header; full width on phones), shown in place. */
export function ToastHost({ toast, onClose }: { toast: ToastSpec | null; onClose: () => void }) {
  const { t } = useText();
  const still = useReducedMotion();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 top-[calc(var(--sb-h,0px)+82px)] z-[55] flex justify-end sm:inset-x-8"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={still ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: still ? 0 : 0.15 } }}
            className={cn(
              'pointer-events-auto relative flex w-full items-start gap-2.5 rounded-lg border p-4 shadow-lg sm:w-[356px]',
              toast.tone === 'success' ? 'border-success/30 bg-success-soft text-success-ink' : 'bg-popover border-border text-ink',
            )}
          >
            {toast.tone === 'success' && <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />}
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-snug font-semibold">{toast.title}</p>
              {toast.text && <p className="text-ink mt-0.5 text-[13px] leading-snug">{toast.text}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.close}
              className="bg-popover border-border text-ink-muted absolute -start-2 -top-2 flex size-6 cursor-pointer items-center justify-center rounded-full border"
            >
              <X className="size-3" aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function useToast() {
  const [toast, setToast] = useState<ToastSpec | null>(null);
  const show = (spec: Omit<ToastSpec, 'id'>) => setToast({ ...spec, id: String(Date.now()) });
  return { toast, show, close: () => setToast(null) };
}

/** A copy button that says "Copied" for two seconds; real clipboard when the frame allows it. */
export function CopyButton({ text, className, onCopied }: { text: string; className?: string; onCopied?: () => void }) {
  const { t } = useText();
  const [done, setDone] = useState(false);
  const id = useId();
  return (
    <button
      type="button"
      aria-describedby={id}
      onClick={() => {
        void navigator.clipboard?.writeText(`https://${text}`).catch(() => undefined);
        setDone(true);
        onCopied?.();
        window.setTimeout(() => setDone(false), 2000);
      }}
      className={cn(
        'border-action/40 text-action-ink hover:bg-action-soft inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-sm font-bold transition-colors',
        RING,
        className,
      )}
    >
      {done ? <CheckCircle2 className="size-4" aria-hidden /> : <CopyIcon />}
      <span id={id} aria-live="polite">
        {done ? t.common.copied : t.common.copy}
      </span>
    </button>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
  );
}

/** A string with `{name}` placeholders filled by nodes (an amount in its own `dir="ltr"` span, a bold e-mail). */
export function Rich({ text, vars }: { text: string; vars: Record<string, ReactNode> }) {
  const parts = text.split(/(\{\w+\})/g);
  return (
    <>
      {parts.map((part, index) => {
        const key = /^\{(\w+)\}$/.exec(part)?.[1];
        return <Fragment key={index}>{key && key in vars ? vars[key] : part}</Fragment>;
      })}
    </>
  );
}
