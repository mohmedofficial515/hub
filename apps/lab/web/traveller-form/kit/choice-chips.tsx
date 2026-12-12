import { useRef, type KeyboardEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import { Field } from './field';

export interface Choice<V extends string> {
  value: V;
  label: string;
  icon?: LucideIcon;
}

export interface ChoiceChipsProps<V extends string> {
  label: string;
  value: V | '';
  onChange: (value: V) => void;
  choices: readonly Choice<V>[];
  hint?: string;
  error?: string;
  optional?: boolean;
  /** `segmented`: one bar split in equal parts (2–4 choices). `wrap`: separate pills that wrap (5+). */
  variant?: 'segmented' | 'wrap';
  className?: string;
}

/** A radio group drawn as chips: one tap instead of opening a list, for 2–9 short choices. */
export function ChoiceChips<V extends string>({
  label,
  value,
  onChange,
  choices,
  hint,
  error,
  optional,
  variant = 'segmented',
  className,
}: ChoiceChipsProps<V>) {
  const rtl = useLocale() === 'ar';
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = Math.max(0, choices.findIndex((c) => c.value === value));

  const onKey = (e: KeyboardEvent, index: number) => {
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    let next = -1;
    if (e.key === forward || e.key === 'ArrowDown') next = (index + 1) % choices.length;
    if (e.key === back || e.key === 'ArrowUp') next = (index - 1 + choices.length) % choices.length;
    if (next < 0) return;
    e.preventDefault();
    onChange(choices[next].value);
    refs.current[next]?.focus();
  };

  return (
    <Field label={label} hint={hint} error={error} optional={optional} className={className}>
      {({ id, labelId, describedBy, invalid }) => (
        <div
          id={id}
          role="radiogroup"
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          className={cn(
            variant === 'segmented'
              ? 'grid h-[52px] auto-cols-fr grid-flow-col gap-0.5 rounded-xl border border-[color-mix(in_oklab,var(--ink-subtle),var(--ink-muted))] bg-surface-2 p-[3px]'
              : 'flex flex-wrap gap-2',
            invalid && 'border-danger',
          )}
        >
          {choices.map((choice, i) => {
            const on = choice.value === value;
            const Icon = choice.icon;
            return (
              <button
                key={choice.value}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={i === current ? 0 : -1}
                onClick={() => onChange(choice.value)}
                onKeyDown={(e) => onKey(e, i)}
                className={cn(
                  'flex cursor-pointer items-center justify-center gap-1.5 text-sm font-semibold transition-colors duration-150 outline-none',
                  // A ring, not an outline: Tailwind v4 `outline-none` would cancel `focus-visible:outline-*`.
                  'focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  variant === 'segmented'
                    ? cn(
                        'rounded-lg px-2',
                        on ? 'bg-background text-brand-ink shadow-sm ring-1 ring-action/40 dark:bg-surface-3 dark:ring-action/60 [&_svg]:text-action' : 'text-ink-muted hover:text-ink',
                      )
                    : cn(
                        'h-11 rounded-full border px-4',
                        on
                          ? 'border-action bg-action-soft text-brand-ink [&_svg]:text-action'
                          : 'border-border-strong bg-background text-ink-muted hover:border-ink-subtle hover:text-ink',
                      ),
                )}
              >
                {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
                {choice.label}
              </button>
            );
          })}
        </div>
      )}
    </Field>
  );
}
