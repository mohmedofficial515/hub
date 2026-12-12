/**
 * The field kit look (components/shared/form: Field + TextField): a bold label, the 48 px surface with a soft focus
 * halo, one note line under it, an optional counter at the label's end. Copied by class, not imported: the real kit
 * reads next-intl.
 */
import { useId, type ReactNode } from 'react';
import { cn } from '@lab/utils';

export const SURFACE = cn(
  'relative flex h-12 w-full items-center gap-2 rounded-xl border border-border-strong bg-background px-3.5',
  'text-sm font-medium text-ink shadow-xs transition-[border-color,box-shadow,background-color] duration-150',
  'hover:border-ink-muted focus-within:border-action focus-within:ring-4 focus-within:ring-action/15',
  'has-[[aria-invalid=true]]:border-danger has-[[aria-invalid=true]]:focus-within:ring-danger/15',
);

export function Field({
  label,
  note,
  error,
  aside,
  children,
  className,
}: {
  label: ReactNode;
  note?: ReactNode;
  error?: ReactNode;
  aside?: ReactNode;
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
  className?: string;
}) {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-end justify-between gap-2">
        <label htmlFor={id} className="text-ink text-sm font-bold">
          {label}
        </label>
        {aside}
      </div>
      {children({ id, describedBy: note || error ? noteId : undefined, invalid: Boolean(error) })}
      {(error || note) && (
        <div
          id={noteId}
          role={error ? 'alert' : undefined}
          className={cn('px-0.5 text-xs leading-5 font-medium', error ? 'text-danger-ink' : 'text-ink-muted')}
        >
          {error ?? note}
        </div>
      )}
    </div>
  );
}

/** The kit's counter, red at the limit. */
export function Counter({ n, max }: { n: number; max: number }) {
  return (
    <span dir="ltr" className={cn('text-xs font-semibold tabular-nums', n >= max ? 'text-danger-ink' : 'text-ink-muted')}>
      {n} / {max}
    </span>
  );
}

/** Links are refused in user messages (contract: message ≤280, no links). */
export const hasLink = (text: string) => /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|me|ly|sa|tr)\b)/i.test(text);

/** The site's checkbox (custom-checkbox look): teal square with a white tick. */
export function Checkbox({
  checked,
  onChange,
  children,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <label className={cn('flex min-h-11 cursor-pointer items-center gap-2.5 text-sm', disabled && 'cursor-not-allowed opacity-60')}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className={cn(
          'peer-focus-visible:ring-secondary/40 flex size-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors peer-focus-visible:ring-4',
          checked ? 'border-action bg-action text-white' : 'border-border-strong bg-card',
        )}
      >
        {checked && (
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M3.5 8.5l3 3 6-7" />
          </svg>
        )}
      </span>
      <span className="text-ink font-medium">{children}</span>
    </label>
  );
}
