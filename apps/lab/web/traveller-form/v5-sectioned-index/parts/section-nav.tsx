import { motion, useReducedMotion } from 'framer-motion';
import { Check, type LucideIcon } from 'lucide-react';
import { cn } from '@lab/utils';

export type SectionId = 'identity' | 'document' | 'extras';
export type SectionState = 'empty' | 'partial' | 'complete' | 'error';

export interface SectionStatus {
  id: SectionId;
  title: string;
  icon: LucideIcon;
  state: SectionState;
  done: number;
  total: number;
  /** Optional sections draw a dashed ring while empty and say "Optional" instead of "0 of 3". */
  optional?: boolean;
  /** Text under the title: "2 of 5", "Optional", "1 added". */
  meta: string;
  /** Spoken state ("Complete", "Has an error"). */
  stateLabel: string;
}

/**
 * The state mark of a section: a small progress ring that fills as facts are entered, a check when complete,
 * an exclamation when it holds an error. The ring is the signature of this version: the rail reads like a
 * checklist at a glance without a single word.
 */
export function StateRing({ status, size = 22 }: { status: SectionStatus; size?: number }) {
  const reduce = useReducedMotion();
  const r = 9;
  const c = 2 * Math.PI * r;
  const ratio = status.total ? status.done / status.total : 0;

  if (status.state === 'error') {
    return (
      <span style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-danger text-danger-foreground" aria-hidden>
        <span className="text-[12px] leading-none font-black">!</span>
      </span>
    );
  }
  if (status.state === 'complete') {
    return (
      <motion.span
        initial={reduce ? false : { scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 22 }}
        style={{ width: size, height: size }}
        className="grid shrink-0 place-items-center rounded-full bg-success text-success-foreground"
        aria-hidden
      >
        <Check className="size-3.5" strokeWidth={3} />
      </motion.span>
    );
  }
  return (
    <svg viewBox="0 0 22 22" width={size} height={size} className="shrink-0 -rotate-90 rtl:scale-y-[-1]" aria-hidden>
      <circle
        cx="11"
        cy="11"
        r={r}
        fill="none"
        className="stroke-border-strong"
        strokeWidth="2.5"
        strokeDasharray={status.optional && status.done === 0 ? '3 3' : undefined}
      />
      <motion.circle
        cx="11"
        cy="11"
        r={r}
        fill="none"
        className="stroke-action"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={false}
        animate={{ strokeDashoffset: c * (1 - ratio) }}
        transition={reduce ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{ opacity: ratio ? 1 : 0 }}
      />
    </svg>
  );
}

interface NavProps {
  label: string;
  sections: SectionStatus[];
  active: SectionId;
  onGo: (id: SectionId) => void;
}

/** The inline-start rail (md and up): the section index with scroll-spy. */
export function SectionRail({ label, sections, active, onGo }: NavProps) {
  const reduce = useReducedMotion();
  return (
    <nav aria-label={label} className="hidden w-[188px] shrink-0 border-e border-border bg-card p-3 md:block">
      <ol className="flex flex-col gap-1">
        {sections.map((s, i) => {
          const on = s.id === active;
          return (
            <li key={s.id} className="relative">
              {on && (
                <motion.span
                  layoutId="rail-active"
                  transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36 }}
                  className="absolute inset-0 rounded-xl bg-action-soft"
                  aria-hidden
                />
              )}
              <button
                type="button"
                onClick={() => onGo(s.id)}
                aria-current={on ? 'step' : undefined}
                className={cn(
                  'relative flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-start outline-none',
                  'focus-visible:ring-2 focus-visible:ring-action/60',
                  !on && 'hover:bg-surface-2',
                )}
              >
                <StateRing status={s} />
                <span className="min-w-0 flex-1">
                  <span className={cn('block text-sm leading-snug font-bold', on ? 'text-action-ink' : 'text-ink')}>
                    <span className="sr-only">{i + 1}. </span>
                    {s.title}
                  </span>
                  <span
                    className={cn(
                      'block truncate text-xs font-medium tabular-nums',
                      s.state === 'error' ? 'text-danger-ink' : 'text-ink-muted',
                    )}
                  >
                    {s.state === 'error' ? s.stateLabel : s.meta}
                    <span className="sr-only">, {s.stateLabel}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Below md the rail becomes a row of chips under the header. */
export function SectionChips({ label, sections, active, onGo }: NavProps) {
  return (
    <nav aria-label={label} className="border-b border-border bg-card px-3 pb-2.5 md:hidden">
      <ol className="flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
        {sections.map((s) => {
          const on = s.id === active;
          return (
            <li key={s.id} className="shrink-0">
              <button
                type="button"
                onClick={() => onGo(s.id)}
                aria-current={on ? 'step' : undefined}
                className={cn(
                  'flex h-11 cursor-pointer items-center gap-2 rounded-full border ps-2 pe-3.5 text-sm font-bold whitespace-nowrap outline-none transition-colors',
                  'focus-visible:ring-2 focus-visible:ring-action/60',
                  on ? 'border-action bg-action-soft text-action-ink' : 'border-border bg-background text-ink-muted',
                )}
              >
                <StateRing status={s} size={20} />
                {s.title}
                <span className="sr-only">, {s.stateLabel}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
