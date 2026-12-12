/**
 * Copies of the real reservation primitives, class for class, so every new piece sits next to what ships today:
 * `Notice` and `StepCard` (reservation/parts.tsx), `IconBadge` and the dialog buttons (reservation/booking-dialogs.tsx),
 * `GateCard` (reservation/checkout-gates.tsx), the step buttons (constants/reservation.ts) and the field frame
 * (components/shared/form/field.tsx). Nothing here is restyled.
 */
import type { ComponentType, ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import { cn } from '@lab/utils';

/** booking-dialogs.tsx */
export const DIALOG_SECONDARY =
  'cursor-pointer rounded-md border border-border px-5 py-2 text-sm font-bold text-ink transition-colors hover:bg-surface-2 min-h-11 sm:min-h-0';
export const DIALOG_PRIMARY =
  'bg-secondary hover:bg-secondary/80 cursor-pointer rounded-md px-5 py-2 text-sm font-bold text-white transition-colors min-h-11 sm:min-h-0';
/** The one new button: today's "leave" colour as a quiet text button, never the default focus. */
export const DIALOG_DANGER_TEXT =
  'cursor-pointer rounded-md px-3 py-2 text-sm font-bold text-danger-ink transition-colors hover:bg-danger-soft min-h-11 sm:min-h-0';

/** constants/reservation.ts */
export const WIZARD_BUTTON_CLASS =
  'flex cursor-pointer items-center gap-2 rounded-md px-8 py-2 text-sm font-bold shadow-lg transition hover:shadow-md active:scale-95 disabled:opacity-60';
const GATE_BUTTON_BASE =
  'focus-visible:ring-secondary/40 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold transition outline-none focus-visible:ring-4 active:scale-[0.98]';
export const GATE_PRIMARY_CLASS = `${GATE_BUTTON_BASE} bg-secondary hover:bg-secondary/85 text-white shadow-sm hover:shadow-md`;
export const GATE_SECONDARY_CLASS = `${GATE_BUTTON_BASE} hover:border-secondary/50 hover:bg-secondary/5 border border-border bg-white text-ink dark:bg-transparent`;

export const CARD_CLASS = 'rounded-2xl border border-border bg-card';

/** reservation/parts.tsx: a blue information note, or an amber warning. */
export function Notice({
  children,
  tone = 'info',
  className,
  role,
}: {
  children: ReactNode;
  tone?: 'info' | 'warning';
  className?: string;
  role?: 'status';
}) {
  const Icon = tone === 'info' ? Info : TriangleAlert;
  return (
    <div
      role={role}
      className={cn(
        'flex items-start gap-3 rounded-2xl border p-4',
        tone === 'info' ? 'border-info/30 bg-info-soft/50' : 'border-warning/30 bg-warning-soft/60',
        className,
      )}
    >
      <Icon
        size={18}
        aria-hidden
        className={cn('mt-0.5 shrink-0', tone === 'info' ? 'dark:text-secondary text-info-ink' : 'text-warning-ink')}
      />
      <div className="text-ink min-w-0 flex-1 text-xs leading-relaxed font-medium">{children}</div>
    </div>
  );
}

/** reservation/parts.tsx: the white card with the icon header used by every booking step. */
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
    <div className={cn('border-border bg-card relative overflow-hidden rounded-2xl border px-4 py-5 md:p-6 dark:shadow-none', className)}>
      <div className="border-border relative mb-6 flex flex-col justify-between gap-3 border-b border-dashed pb-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div className="bg-secondary/10 text-secondary ring-secondary/5 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ring-4">
            <Icon className="h-5 w-5" aria-hidden />
          </div>
          <h3 className="text-brand-ink text-base font-semibold tracking-tight md:text-lg">{title}</h3>
        </div>
        {aside}
      </div>
      {children}
    </div>
  );
}

/** booking-dialogs.tsx */
export function IconBadge({ children, tone }: { children: ReactNode; tone: 'info' | 'warn' }) {
  return (
    <span
      aria-hidden
      className={
        tone === 'warn'
          ? 'mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-warning-soft text-warning-ink ring-8 ring-amber-50/60 dark:ring-amber-950/20'
          : 'bg-secondary/10 text-secondary ring-secondary/5 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ring-8'
      }
    >
      {children}
    </span>
  );
}

const TONE_CLASS = {
  default: 'bg-secondary/10 text-secondary ring-secondary/15',
  danger: 'bg-destructive/10 text-destructive ring-destructive/15',
} as const;

/** checkout-gates.tsx: a full-width state in the step column. */
export function GateCard({
  icon: Icon,
  title,
  text,
  tone = 'default',
  role,
  children,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  text: string;
  tone?: keyof typeof TONE_CLASS;
  role?: 'alert';
  children?: ReactNode;
}) {
  return (
    <div role={role} className={cn(CARD_CLASS, 'flex flex-col items-center px-6 py-14 text-center')}>
      <div className={cn('mb-5 flex h-14 w-14 items-center justify-center rounded-full ring-8', TONE_CLASS[tone])}>
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-brand-ink text-lg font-bold">{title}</h3>
      <p className="text-ink-muted mt-1.5 max-w-md text-sm leading-relaxed">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

/** components/shared/form/field.tsx: label above a 48 px control. Read-only here, filled with the saved values. */
export function Field({ label, value, dir }: { label: string; value: string; dir?: 'ltr' }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-brand-ink px-0.5 text-sm font-semibold">{label}</span>
      <span
        dir={dir}
        className="bg-background text-ink relative flex h-12 w-full items-center gap-2 rounded-xl border border-[color-mix(in_oklab,var(--color-ink-subtle),var(--color-ink-muted))] px-3.5 text-sm font-medium shadow-xs"
      >
        <span className="truncate">{value}</span>
      </span>
    </div>
  );
}

/**
 * The page dim behind a dialog. The lab opens the real Radix dialog without its modal lock so the storyboard bar
 * stays usable; this layer stands in for `DialogOverlay` (same `bg-black/50`) and closes like it.
 */
export function Scrim({ show, onClick }: { show: boolean; onClick?: () => void }) {
  const still = useReducedMotion();
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          aria-hidden
          onClick={onClick}
          initial={{ opacity: still ? 1 : 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: still ? 0 : 0.2 }}
          className="fixed inset-0 z-50 bg-black/50"
        />
      )}
    </AnimatePresence>
  );
}

/** A small toast, the size of the site's sonner toasts: one line and an optional action. */
export function Toast({
  message,
  action,
  onAction,
}: {
  message: string | null;
  action?: string;
  onAction?: () => void;
}) {
  const still = useReducedMotion();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4 lg:bottom-6" aria-live="polite">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial={still ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={still ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: still ? 0 : 0.2 }}
            role="status"
            className="border-border bg-card text-ink pointer-events-auto flex max-w-md items-center gap-4 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg"
          >
            <span className="min-w-0">{message}</span>
            {action && onAction && (
              <button
                type="button"
                onClick={onAction}
                className="text-secondary focus-visible:ring-secondary/40 shrink-0 cursor-pointer rounded-md px-1 font-bold hover:underline focus-visible:ring-2 focus-visible:outline-none"
              >
                {action}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
