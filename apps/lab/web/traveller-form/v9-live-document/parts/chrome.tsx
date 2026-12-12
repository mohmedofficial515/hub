import { useRef, type KeyboardEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { fill } from '../../kit';
import { messages } from '../i18n';

export interface Segment<V extends string> {
  value: V;
  label: string;
  icon?: LucideIcon;
}

/** A two-or-three way switch of the dialog chrome: a named radiogroup, arrows move and choose (mirrored in RTL). */
export function Segmented<V extends string>({
  label,
  value,
  onChange,
  segments,
  className,
}: {
  label: string;
  value: V;
  onChange: (v: V) => void;
  segments: readonly Segment<V>[];
  className?: string;
}) {
  const rtl = useLocale() === 'ar';
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    let next = -1;
    if (e.key === forward || e.key === 'ArrowDown') next = (i + 1) % segments.length;
    if (e.key === back || e.key === 'ArrowUp') next = (i - 1 + segments.length) % segments.length;
    if (next < 0) return;
    e.preventDefault();
    onChange(segments[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        'grid h-11 auto-cols-fr grid-flow-col gap-1 rounded-xl border border-border bg-surface-2 p-1',
        className,
      )}
    >
      {segments.map((s, i) => {
        const on = s.value === value;
        const Icon = s.icon;
        return (
          <button
            key={s.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(s.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              'relative flex min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-sm md:px-3 font-semibold whitespace-nowrap transition-colors duration-150 outline-none',
              // The 36 px pill sits in a 44 px bar; its hit area reaches the bar's full height.
              "before:absolute before:inset-x-0 before:-inset-y-1 before:content-['']",
              'focus-visible:ring-2 focus-visible:ring-action',
              on
                ? 'bg-card text-brand-ink shadow-sm ring-1 ring-border [&_svg]:text-action-ink dark:bg-surface-3'
                : 'text-ink-muted hover:text-ink',
            )}
          >
            {Icon && <Icon className="size-4 shrink-0 max-md:hidden" aria-hidden />}
            <span className="truncate">{s.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** A small ring with the count of required facts. */
export function ProgressRing({
  done,
  total,
  className,
}: {
  done: number;
  total: number;
  className?: string;
}) {
  const t = useT(messages);
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <span
      className={cn('relative grid size-11 shrink-0 place-items-center', className)}
      role="img"
      aria-label={fill(t.footer.progress, { done, total })}
    >
      <svg viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-surface-3"
        />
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
          className={cn(
            'transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none',
            done === total ? 'text-success' : 'text-action',
          )}
        />
      </svg>
      <span className="text-[11px] font-bold text-brand-ink tabular-nums" aria-hidden>
        {done}/{total}
      </span>
    </span>
  );
}
