import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { fill } from '../../kit';
import { messages } from '../i18n';
import { STEPS, type StepId, type View } from './model';

interface StepperProps {
  view: View;
  /** Steps already passed (their check shows and they can be reopened). */
  done: ReadonlySet<StepId>;
  onGo: (step: StepId) => void;
}

/**
 * Desktop: three named steps joined by a line that fills as you go. Phones: "Step 2 of 3 · name" over a thin bar.
 * The summary is not a step of its own: on it every step shows its check.
 */
export function Stepper({ view, done, onGo }: StepperProps) {
  const t = useT(messages);
  const reduce = useReducedMotion();
  const index = view === 'summary' ? STEPS.length : STEPS.indexOf(view);
  const progress = view === 'summary' ? 1 : (index + 0.5) / STEPS.length;
  const currentName = view === 'summary' ? t.review : t.steps[view].short;

  return (
    <nav aria-label={fill(t.stepOf, { n: Math.min(index + 1, STEPS.length), total: STEPS.length })}>
      {/* Phones */}
      <div className="sm:hidden">
        <div className="flex items-center justify-between gap-3 text-xs font-semibold">
          <span className="text-ink-muted">
            {view === 'summary' ? t.allDone : fill(t.stepOf, { n: index + 1, total: STEPS.length })}
          </span>
          <span className="truncate text-brand-ink">{currentName}</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-3">
          <motion.div
            className="h-full rounded-full bg-action"
            initial={false}
            animate={{ width: `${progress * 100}%` }}
            transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 32 }}
          />
        </div>
      </div>

      {/* Tablet and up */}
      <ol className="hidden items-center gap-2 sm:flex">
        {STEPS.map((step, i) => {
          const isCurrent = step === view;
          const isDone = done.has(step) && !isCurrent;
          const clickable = isDone || (view === 'summary' && done.has(step));
          const content = (
            <>
              <span
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold tabular-nums transition-colors',
                  isCurrent && 'bg-action text-action-foreground shadow-sm',
                  isDone && 'bg-success-soft text-success-ink',
                  !isCurrent && !isDone && 'border border-border-strong bg-background text-ink-subtle',
                )}
              >
                {isDone ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : i + 1}
              </span>
              <span
                className={cn(
                  'truncate text-sm font-semibold',
                  isCurrent ? 'text-brand-ink' : isDone ? 'text-ink' : 'text-ink-subtle',
                )}
              >
                {t.steps[step].short}
              </span>
              <span className="sr-only">{isCurrent ? ` · ${t.stepCurrent}` : isDone ? ` · ${t.stepDone}` : ''}</span>
            </>
          );
          return (
            <li key={step} className="flex min-w-0 flex-1 items-center gap-2" aria-current={isCurrent ? 'step' : undefined}>
              {clickable ? (
                <button
                  type="button"
                  onClick={() => onGo(step)}
                  title={fill(t.goToStep, { step: t.steps[step].short })}
                  className="-mx-1.5 flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-lg px-1.5 transition-colors outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50"
                >
                  {content}
                </button>
              ) : (
                <span className="flex min-h-11 min-w-0 items-center gap-2">{content}</span>
              )}
              {i < STEPS.length - 1 && (
                <span className="relative h-0.5 min-w-4 flex-1 overflow-hidden rounded-full bg-border" aria-hidden>
                  <motion.span
                    className="absolute inset-y-0 start-0 bg-success"
                    initial={false}
                    animate={{ width: i < index ? '100%' : '0%' }}
                    transition={reduce ? { duration: 0 } : { duration: 0.35, ease: 'easeOut' }}
                  />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
