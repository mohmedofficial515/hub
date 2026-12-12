import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Info, TriangleAlert, X, type LucideIcon } from 'lucide-react';
import { cn } from '@lab/utils';

/* Class strings copied from the real site so new pieces sit next to their neighbours. */

/** booking-dialogs.tsx */
export const DIALOG_SECONDARY =
  'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-border px-5 py-2 text-sm font-bold text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-secondary/30';
export const DIALOG_PRIMARY =
  'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md bg-secondary px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-secondary/30';
/** price-change-dialog.tsx "Continue at {now}" */
export const ACTION_BUTTON =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-action px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-action-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-secondary/30';
/** constants/reservation.ts WIZARD_BUTTON_CLASS */
export const WIZARD_BUTTON =
  'flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-8 py-2 text-sm font-bold shadow-lg transition hover:shadow-md active:scale-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-secondary/30';
/** constants/reservation.ts GATE_* */
const GATE_BASE =
  'focus-visible:ring-secondary/40 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold transition outline-none focus-visible:ring-4 active:scale-[0.98]';
export const GATE_PRIMARY = `${GATE_BASE} bg-secondary hover:bg-secondary/85 text-white shadow-sm hover:shadow-md`;
export const GATE_SECONDARY = `${GATE_BASE} hover:border-secondary/50 hover:bg-secondary/5 border border-border bg-card text-ink dark:bg-transparent`;
/** A quiet text action (the link-like buttons of the site: text-secondary font-bold). */
export const TEXT_ACTION =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-sm font-bold text-secondary transition-colors hover:bg-secondary/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-secondary/30 dark:text-action-ink';
export const CARD = 'rounded-2xl border border-border bg-card';

/** parts.tsx Notice — full border, no stripe. */
export function Notice({
  children,
  tone = 'info',
  className,
  onClose,
  closeLabel,
}: {
  children: ReactNode;
  tone?: 'info' | 'warning';
  className?: string;
  onClose?: () => void;
  closeLabel?: string;
}) {
  const Icon = tone === 'info' ? Info : TriangleAlert;
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-2xl border p-4',
        tone === 'info' ? 'border-info/30 bg-info-soft/50' : 'border-warning/30 bg-warning-soft/60',
        className,
      )}
    >
      <Icon
        size={18}
        aria-hidden
        className={cn('mt-0.5 shrink-0', tone === 'info' ? 'text-info-ink dark:text-secondary' : 'text-warning-ink')}
      />
      <div className="min-w-0 flex-1 text-xs leading-relaxed font-medium text-ink">{children}</div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="-m-2 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-muted hover:bg-surface-3 hover:text-ink"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  );
}

/** parts.tsx StepCard — card with the icon header and the dashed divider under it. */
export function StepCard({
  icon: Icon,
  title,
  aside,
  children,
  className,
}: {
  icon: LucideIcon;
  title: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('relative overflow-hidden rounded-2xl border border-border bg-card px-4 py-5 md:p-6', className)}>
      <div className="relative mb-6 flex flex-col justify-between gap-3 border-b border-dashed border-border pb-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-secondary ring-4 ring-secondary/5">
            <Icon className="h-5 w-5" aria-hidden />
          </div>
          <h3 className="text-base font-semibold tracking-tight text-brand-ink md:text-lg">{title}</h3>
        </div>
        {aside}
      </div>
      {children}
    </div>
  );
}

/** transactions-settings.tsx BADGE_STYLE + StatusDot: text and dot, never colour alone. */
export type PillTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';
const PILL: Record<PillTone, { box: string; dot: string }> = {
  success: { box: 'bg-success-soft text-success-ink border-success/80', dot: 'bg-success' },
  warning: { box: 'bg-warning-soft text-warning-ink border-warning/80', dot: 'bg-highlight' },
  danger: { box: 'bg-danger-soft text-danger-ink border-danger/80', dot: 'bg-danger' },
  info: { box: 'bg-info-soft text-info-ink border-info/80', dot: 'bg-info' },
  neutral: { box: 'bg-surface-3 text-ink border-border/80', dot: 'bg-ink-subtle' },
};

export function StatusPill({ tone, children, className }: { tone: PillTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-2xs font-bold whitespace-nowrap',
        PILL[tone].box,
        className,
      )}
    >
      <span aria-hidden className={cn('h-2 w-2 shrink-0 rounded-full', PILL[tone].dot)} />
      {children}
    </span>
  );
}

/** Money as the site writes it: left to right, tabular digits. */
export function Money({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <bdi dir="ltr" className={cn('tabular-nums', className)}>
      {children}
    </bdi>
  );
}

/** The site's toast (sonner look): bottom centre, one line, role=status. */
export function Toast({ message, onClose, closeLabel }: { message: string | null; onClose: () => void; closeLabel: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto flex max-w-md items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium text-ink shadow-lg"
          >
            <span className="min-w-0 flex-1">{message}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="-m-1.5 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-muted hover:bg-surface-3"
            >
              <X className="size-4" aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
