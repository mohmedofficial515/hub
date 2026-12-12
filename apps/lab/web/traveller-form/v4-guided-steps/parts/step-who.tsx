import { useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  Baby,
  BriefcaseBusiness,
  Check,
  CircleAlert,
  Ellipsis,
  Heart,
  HeartHandshake,
  House,
  ScanLine,
  Smile,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { SAMPLE_MRZ, type Relationship } from '../../kit';
import { messages } from '../i18n';
import { RELATIONSHIP_ORDER } from './model';
import { PassportArt } from './passport-art';

const ICONS: Record<Relationship, LucideIcon> = {
  SELF: UserRound,
  SPOUSE: Heart,
  CHILD: Baby,
  PARENT: HeartHandshake,
  SIBLING: Users,
  RELATIVE: House,
  FRIEND: Smile,
  COLLEAGUE: BriefcaseBusiness,
  OTHER: Ellipsis,
};

interface StepWhoProps {
  value: Relationship | '';
  onChange: (value: Relationship) => void;
  error?: string;
  /** Returns false when the text is not two passport lines. */
  onMrz: (text: string) => boolean;
}

export function StepWho({ value, onChange, error, onMrz }: StepWhoProps) {
  const t = useT(messages);
  const rtl = useLocale() === 'ar';
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const labelId = useId();
  const errorId = useId();
  const current = Math.max(0, RELATIONSHIP_ORDER.indexOf(value as Relationship));

  // Arrow keys move through the 3-column grid as a radio group does; up/down jump a row.
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = RELATIONSHIP_ORDER.length;
    const step: Record<string, number> = {
      [rtl ? 'ArrowLeft' : 'ArrowRight']: 1,
      [rtl ? 'ArrowRight' : 'ArrowLeft']: -1,
      ArrowDown: 3,
      ArrowUp: -3,
    };
    const d = step[e.key];
    if (!d) return;
    e.preventDefault();
    const next = (i + d + n) % n;
    onChange(RELATIONSHIP_ORDER[next]);
    refs.current[next]?.focus();
  };

  return (
    <div className="flex flex-col gap-6">
      <div data-field="relationship" className="flex flex-col gap-2">
        <span id={labelId} className="sr-only">
          {t.relationshipLabel}
        </span>
        <div
          role="radiogroup"
          aria-labelledby={labelId}
          aria-describedby={error ? errorId : undefined}
          aria-invalid={error ? true : undefined}
          className="grid grid-cols-3 gap-2 sm:gap-3"
        >
          {RELATIONSHIP_ORDER.map((rel, i) => {
            const Icon = ICONS[rel];
            const on = rel === value;
            return (
              <button
                key={rel}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={i === current ? 0 : -1}
                onClick={() => onChange(rel)}
                onKeyDown={(e) => onKey(e, i)}
                className={cn(
                  'group relative flex min-h-[72px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border px-1.5 py-2.5 text-center transition-[border-color,background-color,box-shadow] duration-150 outline-none',
                  'sm:min-h-14 sm:flex-row sm:justify-start sm:gap-2.5 sm:ps-2.5 sm:pe-6 sm:text-start',
                  'focus-visible:ring-4 focus-visible:ring-action/20',
                  on
                    ? 'border-action bg-action-soft text-action-ink shadow-xs'
                    : cn('bg-background text-ink hover:border-ink-subtle hover:bg-surface-2', error ? 'border-danger' : 'border-border-strong'),
                )}
              >
                <span
                  className={cn(
                    'grid size-8 shrink-0 place-items-center rounded-full transition-colors sm:size-9',
                    on ? 'bg-background text-action-ink' : 'bg-surface-2 text-ink-muted group-hover:bg-surface-3',
                  )}
                >
                  <Icon className="size-[18px]" aria-hidden />
                </span>
                <span className="text-xs leading-tight font-semibold sm:text-sm">{t.relationships[rel]}</span>
                {on && (
                  <span className="absolute end-1.5 top-1.5 grid size-4 sm:top-1/2 sm:-translate-y-1/2 sm:end-2.5 place-items-center rounded-full bg-action text-action-foreground">
                    <Check className="size-2.5" strokeWidth={3.5} aria-hidden />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {error && (
          <p id={errorId} role="alert" className="flex items-center gap-1.5 text-xs font-semibold text-danger-ink">
            <CircleAlert className="size-3.5 shrink-0" aria-hidden />
            {error}
          </p>
        )}
      </div>

      <MrzCard onMrz={onMrz} />
    </div>
  );
}

/** The fast lane: paste the two machine-readable lines and every step is filled. */
function MrzCard({ onMrz }: { onMrz: (text: string) => boolean }) {
  const t = useT(messages);
  const [text, setText] = useState('');
  const [invalid, setInvalid] = useState(false);
  const id = useId();

  const submit = (value: string) => {
    const ok = onMrz(value);
    setInvalid(!ok);
  };

  return (
    <section aria-labelledby={`${id}-title`} className="rounded-2xl border border-border bg-surface-2 p-4 sm:p-5">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <h4 id={`${id}-title`} className="flex items-center gap-2 text-sm font-bold text-brand-ink">
            <span className="grid size-7 place-items-center rounded-lg bg-action-soft text-action-ink">
              <ScanLine className="size-4" aria-hidden />
            </span>
            {t.mrz.title}
          </h4>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{t.mrz.body}</p>
        </div>
        <PassportArt focus="mrz" className="hidden sm:flex" />
      </div>

      <label htmlFor={id} className="sr-only">
        {t.mrz.label}
      </label>
      <textarea
        id={id}
        dir="ltr"
        rows={2}
        value={text}
        spellCheck={false}
        autoCapitalize="characters"
        onChange={(e) => {
          setText(e.target.value);
          setInvalid(false);
        }}
        onPaste={(e) => {
          const pasted = e.clipboardData.getData('text');
          if (pasted.trim().split(/\r?\n/).length === 2) {
            e.preventDefault();
            setText(pasted);
            submit(pasted);
          }
        }}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-err` : undefined}
        placeholder={t.mrz.placeholder}
        className={cn(
          'mt-3 block w-full resize-none rounded-xl border bg-background px-3 py-2.5 font-mono text-[12px] leading-relaxed tracking-wide text-ink uppercase shadow-xs outline-none placeholder:text-ink-subtle placeholder:normal-case sm:text-[13px]',
          'focus:border-action focus:ring-4 focus:ring-action/15',
          invalid ? 'border-danger' : 'border-border-strong',
        )}
      />
      {invalid && (
        <p id={`${id}-err`} role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-danger-ink">
          <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
          {t.mrz.invalid}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <button
          type="button"
          disabled={!text.trim()}
          onClick={() => submit(text)}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-border-strong bg-background px-4 text-sm font-semibold text-action-ink shadow-xs transition-colors outline-none hover:bg-action-soft focus-visible:ring-4 focus-visible:ring-action/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ScanLine className="size-4" aria-hidden />
          {t.mrz.fill}
        </button>
        <button
          type="button"
          onClick={() => {
            setText(SAMPLE_MRZ);
            submit(SAMPLE_MRZ);
          }}
          className="inline-flex h-11 cursor-pointer items-center rounded-lg px-2 text-sm font-semibold text-action-ink underline decoration-action/40 underline-offset-4 outline-none hover:decoration-action focus-visible:ring-2 focus-visible:ring-action/50"
        >
          {t.mrz.example}
        </button>
        <span className="text-xs text-ink-subtle">{t.mrz.or}</span>
      </div>
    </section>
  );
}
