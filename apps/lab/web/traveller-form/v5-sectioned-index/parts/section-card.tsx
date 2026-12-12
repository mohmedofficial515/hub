import { forwardRef, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@lab/utils';
import { StateRing, type SectionStatus } from './section-nav';

interface SectionCardProps {
  status: SectionStatus;
  why: string;
  icon: LucideIcon;
  /** Right side of the header (the extras toggle). */
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
  /** Extra classes for the body wrapper (the extras accordion moves its bottom padding inside the panel). */
  bodyClassName?: string;
}

/**
 * A neutral card per section: icon in a soft box, title, one line on why we ask, and the same state ring as
 * the rail at the end, so the index and the card never disagree. No coloured edges (owner rule).
 */
export const SectionCard = forwardRef<HTMLElement, SectionCardProps>(function SectionCard(
  { status, why, icon: Icon, action, children, className, bodyClassName },
  ref,
) {
  const headingId = `section-${status.id}-title`;
  return (
    <section
      ref={ref}
      aria-labelledby={headingId}
      data-section={status.id}
      className={cn('scroll-mt-3 rounded-2xl border border-border bg-card shadow-xs', className)}
    >
      <header className="flex items-start gap-3 p-4 sm:p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-action-soft text-action-ink" aria-hidden>
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={headingId} tabIndex={-1} className="text-base font-bold text-brand-ink outline-none">
            {status.title}
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed font-medium text-ink-muted sm:text-[13px]">{why}</p>
        </div>
        {action ?? (
          <span className="flex shrink-0 items-center gap-1.5 pt-1 text-xs font-semibold text-ink-muted tabular-nums">
            <span className={cn(status.state === 'error' && 'text-danger-ink')}>
              {status.state === 'error' ? status.stateLabel : status.meta}
            </span>
            <StateRing status={status} size={18} />
          </span>
        )}
      </header>
      {children && <div className={cn('px-4 pb-5 sm:px-5', bodyClassName)}>{children}</div>}
    </section>
  );
});

/**
 * Wraps a field so it can glow briefly after the passport lines filled it. Colour only, no movement,
 * so it is the same with reduced motion.
 */
export function Flash({ on, field, children, className }: { on: boolean; field: string; children: ReactNode; className?: string }) {
  return (
    <div
      data-field={field}
      className={cn(
        '-m-1.5 min-w-0 rounded-[18px] p-1.5 transition-colors duration-700 ease-out',
        on ? 'bg-success-soft' : 'bg-transparent',
        className,
      )}
    >
      {children}
    </div>
  );
}
