import { Check, Plane } from 'lucide-react';

import { cn } from '@lab/utils';

import type { T } from '../i18n';

const WAYPOINTS = [16.667, 50, 83.333];

/** The flight route stepper of v3, with room between the plane and the labels. `step` 4 means arrived. */
export function Route({ t, step, halted }: { t: T; step: 1 | 2 | 3 | 4; halted?: boolean }) {
  const at = Math.min(step, 3);
  return (
    <div className="relative" role="group" aria-label={t.stepOf.replace('{n}', String(at))}>
      <svg viewBox="0 0 600 36" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-9 w-full rtl:-scale-x-100" aria-hidden>
        {['M122 24 Q200 -8 278 24', 'M322 24 Q400 -8 478 24'].map((d, index) => (
          <path key={d} d={d} fill="none" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke"
            className={step > index + 1 ? 'stroke-action' : 'stroke-border-strong'} strokeDasharray={step > index + 1 ? undefined : '3 6'} />
        ))}
      </svg>
      {step < 4 && (
        <span aria-hidden className="absolute top-[8px] z-10 -ms-4 flex size-8 transition-[inset-inline-start] duration-700 ease-in-out motion-reduce:transition-none"
          style={{ insetInlineStart: `${WAYPOINTS[at - 1]}%` }}>
          <span className={cn('flex size-8 items-center justify-center rounded-full text-white ring-4', halted ? 'bg-danger ring-danger/20' : 'bg-action ring-action/20')}>
            <span className="rtl:-scale-x-100"><Plane className="size-4 rotate-45 fill-current" /></span>
          </span>
        </span>
      )}
      <ol className="grid grid-cols-3 pt-[15px]">
        {t.steps.map((label, index) => {
          const n = index + 1;
          const done = n < step;
          return (
            <li key={label} aria-current={n === at && step < 4 ? 'step' : undefined} className="flex flex-col items-center gap-2.5">
              <span className={cn('flex size-[18px] items-center justify-center rounded-full border-2', done ? 'bg-action border-action text-action-foreground' : 'bg-card border-border-strong')}>
                {done && <Check className="size-3 stroke-[4]" aria-hidden />}
              </span>
              <span className={cn('text-xs font-bold md:text-sm', n === at ? 'text-brand-ink' : 'text-ink-muted')}>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
