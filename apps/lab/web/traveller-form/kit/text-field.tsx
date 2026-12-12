import { useState, type InputHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { ClearButton, controlSurface, documentValue, Field, type Appearance } from './field';
import { fill, kitMessages } from './i18n';

/** Latin letters, spaces, hyphens and apostrophes: what the backend accepts for a passport name. */
const NOT_PASSPORT_NAME = /[^A-Za-z\s'-]/g;
/** Letters and digits of a document number. */
const NOT_DOCUMENT = /[^A-Za-z0-9]/g;

export type TextMode = 'text' | 'passport-name' | 'document-number';

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'id'> {
  /** `document`: printed on a travel document (see `Appearance`); no icon, counter or clear button. */
  appearance?: Appearance;
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon?: LucideIcon;
  hint?: string;
  error?: string;
  optional?: boolean;
  /**
   * `passport-name`: upper case, Latin only; other letters are dropped as you type and a hint says why.
   * `document-number`: upper case letters and digits; spaces and hyphens dropped.
   */
  mode?: TextMode;
  /** Shows "n / max" next to the label. */
  max?: number;
  className?: string;
}

export function TextField({
  appearance = 'field',
  label,
  value,
  onChange,
  icon: Icon,
  hint,
  error,
  optional,
  mode = 'text',
  max,
  className,
  ...input
}: TextFieldProps) {
  const t = useT(kitMessages);
  const [dropped, setDropped] = useState(false);

  const clean = (raw: string) => {
    if (mode === 'passport-name') {
      const next = raw.replace(NOT_PASSPORT_NAME, '').replace(/\s{2,}/g, ' ').toUpperCase();
      setDropped(next.length < raw.replace(/\s{2,}/g, ' ').length);
      return next;
    }
    if (mode === 'document-number') return raw.replace(NOT_DOCUMENT, '').toUpperCase();
    return raw;
  };
  const latin = mode !== 'text';

  if (appearance === 'document') {
    return (
      <Field appearance="document" label={label} optional={optional} hint={dropped ? t.latinOnly : hint} error={error} className={className}>
        {({ id, describedBy, invalid }) => (
          <input
            {...input}
            id={id}
            value={value}
            onChange={(e) => onChange(clean(e.target.value))}
            onBlur={(e) => {
              setDropped(false);
              input.onBlur?.(e);
            }}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            maxLength={max}
            dir={latin ? 'ltr' : input.dir}
            spellCheck={latin ? false : input.spellCheck}
            autoCapitalize={latin ? 'characters' : input.autoCapitalize}
            className={cn(documentValue, !latin && 'font-sans tracking-normal normal-case')}
          />
        )}
      </Field>
    );
  }

  return (
    <Field
      label={label}
      optional={optional}
      hint={dropped ? t.latinOnly : hint}
      error={error}
      className={className}
      aside={
        max ? (
          <span className={cn('text-[11px] font-semibold tabular-nums', value.length > max ? 'text-danger-ink' : 'text-ink-muted')}>
            {fill(t.chars, { n: value.length, max })}
          </span>
        ) : undefined
      }
    >
      {({ id, describedBy, invalid }) => (
        <div className={controlSurface}>
          {Icon && <Icon className="size-4 shrink-0 text-ink-muted" aria-hidden />}
          <input
            {...input}
            id={id}
            value={value}
            onChange={(e) => onChange(clean(e.target.value))}
            onBlur={(e) => {
              setDropped(false);
              input.onBlur?.(e);
            }}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            maxLength={max}
            dir={latin ? 'ltr' : input.dir}
            spellCheck={latin ? false : input.spellCheck}
            autoCapitalize={latin ? 'characters' : input.autoCapitalize}
            className={cn(
              'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:font-normal placeholder:text-ink-muted',
              latin && 'font-semibold tracking-wide rtl:text-end',
            )}
          />
          {value && !input.disabled && <ClearButton label={t.clear} onClick={() => onChange('')} />}
        </div>
      )}
    </Field>
  );
}
