/**
 * Copies of the real site's small pieces, with the same classes as their sources in web/src:
 * dialog buttons (reservation/booking-dialogs.tsx), wizard buttons (constants/reservation.ts), gate buttons,
 * Notice and StepCard (reservation/parts.tsx), the Dialog shell (components/ui/dialog.tsx) and the sonner toast.
 */
import type { ComponentType, ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { cn } from '@lab/utils';

export const DIALOG_SECONDARY =
  'cursor-pointer rounded-md border border-border px-5 py-2 text-sm font-bold text-ink transition-colors hover:bg-surface-2 min-h-11 focus-visible:ring-4 focus-visible:ring-secondary/40 outline-none';
export const DIALOG_PRIMARY =
  'bg-secondary hover:bg-secondary/80 cursor-pointer rounded-md px-5 py-2 text-sm font-bold text-white transition-colors min-h-11 focus-visible:ring-4 focus-visible:ring-secondary/40 outline-none';

export const WIZARD_BUTTON =
  'flex cursor-pointer items-center gap-2 rounded-md px-8 py-2 min-h-11 text-sm font-bold shadow-lg transition hover:shadow-md active:scale-95 disabled:opacity-60 outline-none focus-visible:ring-4 focus-visible:ring-secondary/40';
export const NEXT_BUTTON = cn(WIZARD_BUTTON, 'bg-action hover:bg-action-hover px-10 text-white');
export const BACK_BUTTON = cn(WIZARD_BUTTON, 'border border-border bg-card text-ink shadow-sm hover:bg-surface-2');

const GATE_BASE =
  'focus-visible:ring-secondary/40 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold transition outline-none focus-visible:ring-4 active:scale-[0.98]';
export const GATE_PRIMARY = `${GATE_BASE} bg-secondary hover:bg-secondary/85 text-white shadow-sm hover:shadow-md`;
export const GATE_SECONDARY = `${GATE_BASE} hover:border-secondary/50 hover:bg-secondary/5 border border-border bg-white text-ink dark:bg-transparent`;

/** Text buttons of the site: bold teal, 44 px tall hit area. */
export const TEXT_BUTTON =
  'text-secondary inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md text-sm font-bold hover:underline outline-none focus-visible:ring-4 focus-visible:ring-secondary/40';

/** Amount isolated from the surrounding direction, as the site's `dir="ltr"` totals. */
export function Amount({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <bdi dir="ltr" className={cn('tabular-nums', className)}>
      {children}
    </bdi>
  );
}

/** reservation/parts.tsx Notice: a blue information note, or an amber warning. Full border, no stripe. */
export function Notice({
  children,
  tone = 'info',
  className,
  icon,
  role,
}: {
  children: ReactNode;
  tone?: 'info' | 'warning';
  className?: string;
  icon?: ComponentType<{ size?: number; className?: string }>;
  role?: 'status' | 'alert';
}) {
  const Icon = icon ?? (tone === 'info' ? Info : TriangleAlert);
  return (
    <div
      role={role}
      className={cn(
        'flex items-start gap-3 rounded-2xl border p-4',
        tone === 'info' ? 'border-info/30 bg-info-soft/50' : 'border-warning/30 bg-warning-soft/60',
        className,
      )}
    >
      <Icon size={18} className={cn('mt-0.5 shrink-0', tone === 'info' ? 'dark:text-secondary text-info-ink' : 'text-warning-ink')} />
      <div className="text-ink min-w-0 flex-1 text-xs leading-relaxed font-medium">{children}</div>
    </div>
  );
}

/** reservation/parts.tsx StepCard: the white card with the icon header used by every booking step. */
export function StepCard({
  icon: Icon,
  title,
  aside,
  children,
  className,
}: {
  icon: ComponentType<{ className?: string }>;
  title: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('border-border bg-card relative overflow-hidden rounded-2xl border px-4 py-5 md:p-6', className)}>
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

/** booking-dialogs.tsx IconBadge. */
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

/**
 * The Dialog shell of components/ui/dialog.tsx, drawn in place (not a portal, no focus trap) so the storyboard bar
 * above stays usable. The scrim covers the page under the bar.
 */
export function DialogStage({
  labelledBy,
  describedBy,
  onClose,
  closeLabel,
  children,
}: {
  labelledBy: string;
  describedBy: string;
  onClose: () => void;
  closeLabel: string;
  children: ReactNode;
}) {
  const still = useReducedMotion();
  return (
    <div className="fixed inset-x-0 top-[var(--sb-h,0px)] bottom-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        onKeyDown={(event) => event.key === 'Escape' && onClose()}
        initial={still ? false : { opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="bg-background relative my-auto grid w-full max-w-[calc(100%-0.5rem)] gap-4 rounded-lg border p-6 shadow-lg sm:max-w-lg"
      >
        {children}
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="ring-offset-background focus-visible:ring-ring absolute end-4 top-4 flex size-8 cursor-pointer items-center justify-center rounded-xs opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:outline-none"
        >
          <X className="size-4" />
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
  action?: { label: string; onClick: () => void };
  cancel?: { label: string; onClick: () => void };
}

/**
 * The site's sonner toast (`richColors`, top-end, 86 px under the header; full width on phones), shown in place.
 * It stays until replaced, so the owner can read it; the real one leaves after 6 s.
 */
export function ToastHost({ toast, onClose, closeLabel }: { toast: ToastSpec | null; onClose: () => void; closeLabel: string }) {
  const still = useReducedMotion();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-4 top-[calc(var(--sb-h,0px)+82px)] z-40 flex justify-end sm:inset-x-8 sm:top-[calc(var(--sb-h,0px)+86px)]">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={still ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={still ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -8, transition: { duration: 0.15 } }}
            className={cn(
              'pointer-events-auto relative flex w-full items-start gap-2.5 rounded-lg border p-4 shadow-lg sm:w-[356px]',
              toast.tone === 'success' ? 'border-success/30 bg-success-soft text-success-ink' : 'bg-popover border-border text-ink',
            )}
          >
            {toast.tone === 'success' && <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />}
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-snug font-semibold">{toast.title}</p>
              {toast.text && <p className="text-ink mt-0.5 text-[13px] leading-snug">{toast.text}</p>}
              {(toast.action || toast.cancel) && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {toast.action && (
                    <button
                      type="button"
                      onClick={toast.action.onClick}
                      className="bg-secondary hover:bg-secondary/90 focus-visible:ring-secondary/40 h-8 cursor-pointer rounded-md px-3 text-xs font-bold text-white transition-colors focus-visible:ring-2 focus-visible:outline-none"
                    >
                      {toast.action.label}
                    </button>
                  )}
                  {toast.cancel && (
                    <button
                      type="button"
                      onClick={toast.cancel.onClick}
                      className="border-border bg-card text-ink hover:bg-surface-2 h-8 cursor-pointer rounded-md border px-3 text-xs font-bold transition-colors"
                    >
                      {toast.cancel.label}
                    </button>
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="bg-popover border-border text-ink-muted absolute -top-2 -start-2 flex size-6 cursor-pointer items-center justify-center rounded-full border"
            >
              <X className="size-3" aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Status pill of the trips list (BADGE_STYLE + StatusDot): text and dot, never colour alone. */
export const PILL_STYLE = {
  success: 'bg-success-soft text-success-ink border-success/80',
  warning: 'bg-warning-soft text-warning-ink border-warning/80',
  neutral: 'bg-surface-3 text-ink border-border/80',
  info: 'bg-info-soft text-info-ink border-info/80',
} as const;

const DOT = { success: 'bg-success', warning: 'bg-highlight', neutral: 'bg-slate-400', info: 'bg-info' } as const;

export function Pill({ tone, children }: { tone: keyof typeof PILL_STYLE; children: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-2xs font-bold whitespace-nowrap', PILL_STYLE[tone])}>
      <span className={cn('h-2 w-2 rounded-full', DOT[tone])} aria-hidden />
      {children}
    </span>
  );
}
