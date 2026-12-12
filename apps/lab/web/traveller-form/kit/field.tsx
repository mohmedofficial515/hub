import { useId, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { kitMessages } from './i18n';

/**
 * The one surface every control of the kit draws: 48 px tall, 12 px radius, strong border, a soft focus halo.
 * `focus-within` so a wrapper holding an input and buttons lights up as one control.
 */
export const controlSurface = cn(
  // Between ink-subtle and ink-muted: the field edge reaches 3:1 against the page (WCAG 1.4.11) without looking heavy.
  'relative flex h-12 w-full items-center gap-2 rounded-xl border border-[color-mix(in_oklab,var(--ink-subtle),var(--ink-muted))] bg-background px-3.5',
  'text-sm font-medium text-ink shadow-xs transition-[border-color,box-shadow,background-color] duration-150',
  'hover:border-ink-muted',
  'focus-within:border-action focus-within:ring-4 focus-within:ring-action/15',
  'has-[[aria-invalid=true]]:border-danger has-[[aria-invalid=true]]:focus-within:ring-danger/15',
  'has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60',
);

/** For a trigger that is itself the focusable element (a button), not a wrapper. */
export const triggerSurface = cn(
  controlSurface,
  'cursor-pointer text-start outline-none',
  'focus-visible:border-action focus-visible:ring-4 focus-visible:ring-action/15',
  'aria-[invalid=true]:border-danger aria-expanded:border-action aria-expanded:ring-4 aria-expanded:ring-action/15',
);

/**
 * `field` (default): the 48 px control with its label above and its note below.
 * `document`: the control printed on a travel document. It fills the box its parent gives it, sizes its text from
 * the parent's font size (`em`), and draws the value on a dotted baseline under a small caption. The caption row
 * carries the error, and the hint floats under the box while it has focus, so the document's layout never moves.
 */
export type Appearance = 'field' | 'document';

/** The value line of the `document` appearance: Latin capitals on a dotted baseline, sized by the parent's font. */
export const documentValue = cn(
  'block h-[1.45em] w-full min-w-0 border-0 border-b border-dotted border-ink-subtle bg-transparent p-0',
  'font-mono text-[1em] leading-[1.45em] font-semibold tracking-[0.06em] text-brand-ink uppercase outline-none',
  'placeholder:text-[0.8em] placeholder:font-normal placeholder:tracking-[0.04em] placeholder:text-ink-muted',
);

export interface FieldProps {
  appearance?: Appearance;
  label: ReactNode;
  /** Shown after the label as a soft tag; required fields carry no tag, the error tells them. */
  optional?: boolean;
  /** Help under the control, replaced by the error while one shows. */
  hint?: ReactNode;
  error?: string;
  /** Right side of the label row (a counter, a small action). */
  aside?: ReactNode;
  className?: string;
  /** Renders the control with the ids it must carry. */
  children: (ids: { id: string; labelId: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
}

/** Label, control, then one line that is either the hint or the error, so the layout never jumps by two lines. */
export function Field({ appearance = 'field', label, optional, hint, error, aside, className, children }: FieldProps) {
  const t = useT(kitMessages);
  const rtl = useLocale() === 'ar';
  const id = useId();
  const noteId = `${id}-note`;
  const labelId = `${id}-label`;
  const hasNote = Boolean(error || hint);
  if (appearance === 'document') {
    // A bilingual caption "English / العربية" is printed whole, but names the control in the page language only.
    const [en, ar] = typeof label === 'string' && label.includes(' / ') ? label.split(' / ') : [null, null];
    return (
      <div
        data-appearance="document"
        className={cn(
          'group/doc @container relative -mx-[0.3em] flex h-full min-w-0 flex-col justify-center rounded-[0.3em] px-[0.3em]',
          'transition-[background-color,box-shadow] duration-150 hover:bg-action-soft',
          'focus-within:bg-action-soft focus-within:ring-2 focus-within:ring-action',
          'has-[[aria-invalid=true]]:outline-2 has-[[aria-invalid=true]]:outline-danger',
          className,
        )}
      >
        <div className="flex min-w-0 items-center gap-[0.4em]">
          <label id={labelId} htmlFor={id} className="min-w-0 flex-1 truncate text-[0.66em] leading-[1.35] font-medium text-ink-muted">
            {en !== null ? (
              <>
                <span aria-hidden={rtl || undefined}>{en}</span>
                <span aria-hidden> / </span>
                <span lang="ar" aria-hidden={!rtl || undefined}>
                  {ar}
                </span>
              </>
            ) : (
              label
            )}
            {optional && <span className="ms-[0.5em] font-normal">{' '}({t.optional})</span>}
          </label>
          {aside}
          {error && (
            <p
              id={noteId}
              
              dir="auto"
              title={error}
              className="flex max-w-[70%] shrink-0 items-center gap-[0.25em] rounded-full bg-danger-soft px-[0.45em] text-[max(10px,0.5em)] leading-[1.75] font-bold text-danger-ink"
            >
              <CircleAlert className="size-[1.1em] shrink-0" aria-hidden />
              {/* A narrow zone keeps only the icon (and the outline); the words stay readable to screen readers. */}
              <span className="truncate @max-[6.5em]:sr-only">{error}</span>
            </p>
          )}
        </div>
        {children({ id, labelId, describedBy: hasNote ? noteId : undefined, invalid: Boolean(error) })}
        {hint && !error && (
          <p
            id={noteId}
            dir="auto"
            // On a document the hint never floats over the next line: it is read with the control (aria-describedby),
            // and the page shows the focused zone's hint in one place of its own.
            data-doc-hint
            className="sr-only"
          >
            {hint}
          </p>
        )}
      </div>
    );
  }
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <div className="flex items-end justify-between gap-3 px-0.5">
        <label id={labelId} htmlFor={id} className="text-sm font-semibold text-brand-ink">
          {label}
          {optional && ' '}
          {optional && (
            <span className="ms-2 rounded-full border border-border px-2 py-0.5 align-middle text-[11px] font-semibold text-ink-muted">
              {t.optional}
            </span>
          )}
        </label>
        {aside}
      </div>
      {children({ id, labelId, describedBy: hasNote ? noteId : undefined, invalid: Boolean(error) })}
      {error ? (
        <p id={noteId} className="flex items-start gap-1.5 px-0.5 text-xs font-semibold text-danger-ink">
          <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <p id={noteId} className="px-0.5 text-xs leading-relaxed font-medium text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** A small round "clear" button inside a control. */
export function ClearButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="relative grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-ink-muted transition-colors before:absolute before:-inset-2.5 before:content-[''] hover:bg-surface-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/40 focus-visible:outline-none"
    >
      <svg viewBox="0 0 16 16" className="size-3" aria-hidden>
        <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </button>
  );
}
