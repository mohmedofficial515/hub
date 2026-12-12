import { useId, useRef, useState } from 'react';
import { Popover } from 'radix-ui';
import { CircleAlert, CircleCheck, ScanLine, X } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { SAMPLE_MRZ, fill, type TravellerValues } from '../../kit';
import { messages } from '../i18n';
import { SAMPLE_TD1, readMrz, type MrzRead } from './mrz';

const FIELD_ORDER = ['name', 'dateOfBirth', 'gender', 'nationality', 'documentNumber', 'issuingCountry', 'expiresOn'] as const;

interface Props {
  /** Fills the form; `summary` is the sentence the footer announces. */
  onFill: (patch: Partial<TravellerValues>, summary: string) => void;
  /** Runs once the popover has closed after a fill (the page focuses the first filled field). */
  afterFill: () => void;
  /** The sentence to announce through the footer's live summary when the lines cannot be read (null clears it). */
  onProblem: (message: string | null) => void;
  idCard?: boolean;
}

/**
 * The fast lane as one header action. A small popover takes the printed lines of a passport (2 × 44) or an ID card
 * (3 × 30), whatever the document type chosen (the port calls `useParseMrz`). Garbage is named at once, a line being
 * typed shows its count, mismatching check digits fill nothing. A good read closes the popover, so the customer sees
 * the filled fields light up, and focus goes to the first of them.
 */
export function MrzPopover({ onFill, afterFill, onProblem, idCard = false }: Props) {
  const t = useT(messages);
  const rtl = useLocale() === 'ar';
  const id = useId();
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const filling = useRef(false);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [status, setStatus] = useState<MrzRead>({ kind: 'empty' });
  const [filled, setFilled] = useState(false);

  /** The sentence for lines that cannot be read; a failing check digit names its field and line when it can. */
  const message = (r: MrzRead): string | null => {
    if (r.kind === 'invalid') return idCard ? t.mrz.invalidId : t.mrz.invalid;
    if (r.kind !== 'badDigits') return null;
    if (r.part === 'whole') return t.mrz.badDigits;
    const part = r.part === 'number' ? (r.line === 1 ? t.idNumber : t.passportNumber) : t.mrz.parts[r.part];
    return fill(t.mrz.badPart, { part, line: t.mrz.lines[r.line] });
  };

  const read = (raw: string) => {
    setText(raw);
    const result = readMrz(raw);
    onProblem(message(result));
    if (result.kind !== 'ok') return setStatus(result);
    const patch = result.patch;
    const has = (k: keyof TravellerValues) => Boolean(patch[k]);
    const fields = FIELD_ORDER.filter((k) => (k === 'name' ? has('givenName') || has('familyName') : has(k)));
    setStatus({ kind: 'empty' });
    setText('');
    setFilled(true);
    filling.current = true;
    // The number is named as its field is labelled (رقم الجواز / رقم الهوية), after the type the lines set.
    const numberLabel = patch.documentType === 'NATIONAL_ID' ? t.idNumber : t.passportNumber;
    const names = fields.map((k) => (k === 'documentNumber' ? numberLabel : t.mrz.fields[k]));
    onFill(patch, fill(t.mrz.filled, { fields: names.join(t.mrz.separator) }));
    setOpen(false);
  };

  const label = idCard ? t.mrz.triggerId : t.mrz.trigger;
  const problem = status.kind === 'invalid' || status.kind === 'badDigits';

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={label}
          data-mrz-trigger
          className={cn(
            'inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-2.5 text-sm font-semibold text-brand-ink transition-colors outline-none sm:border sm:border-border-strong sm:px-4',
            'hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50 aria-expanded:bg-surface-2',
          )}
        >
          {filled ? <CircleCheck className="size-[18px] shrink-0 text-success-ink" aria-hidden /> : <ScanLine className="size-[18px] shrink-0 text-action" aria-hidden />}
          <span className="max-sm:sr-only">{label}</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align={rtl ? 'start' : 'end'}
          sideOffset={8}
          collisionPadding={16}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            requestAnimationFrame(() => areaRef.current?.focus());
          }}
          onCloseAutoFocus={(e) => {
            // After a fill, focus goes to the first filled field instead of back to this button.
            if (!filling.current) return;
            filling.current = false;
            e.preventDefault();
            afterFill();
          }}
          className={cn(
            'z-[70] w-[min(32rem,calc(100vw-32px))] rounded-2xl border border-border bg-card p-5 text-ink shadow-xl outline-none',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] motion-reduce:animate-none',
          )}
        >
          <p className="text-sm leading-6 font-bold text-brand-ink">{idCard ? t.mrz.titleId : t.mrz.title}</p>
          <p className="mt-1 text-sm leading-6 text-ink-muted">
            {idCard ? t.mrz.leadId : t.mrz.lead} <span className="text-xs">{t.mrz.aka}</span>
          </p>

          <div className="relative mt-4" dir="ltr">
            <label htmlFor={id} className="sr-only">
              {t.mrz.label}
            </label>
            <textarea
              ref={areaRef}
              id={id}
              dir="ltr"
              rows={idCard ? 3 : 2}
              value={text}
              onChange={(e) => read(e.target.value)}
              placeholder={t.mrz.placeholder}
              spellCheck={false}
              autoCapitalize="characters"
              autoComplete="off"
              aria-invalid={problem || undefined}
              aria-describedby={`${id}-note`}
              className={cn(
                'block w-full resize-none rounded-xl border border-ink-subtle bg-background py-3 ps-3.5 pe-12 font-mono text-[13px] leading-relaxed tracking-[0.04em] text-ink uppercase shadow-xs outline-none',
                'placeholder:font-sans placeholder:tracking-normal placeholder:text-ink-muted placeholder:normal-case [overflow-wrap:anywhere]',
                // The lines are LTR, but in the Arabic UI the Arabic hint sits on the reading side.
                rtl && 'placeholder:text-end',
                'focus:border-action focus:ring-4 focus:ring-action/15 aria-[invalid=true]:border-danger',
              )}
            />
            {text && (
              <button
                type="button"
                onClick={() => {
                  read('');
                  areaRef.current?.focus();
                }}
                aria-label={t.mrz.clear}
                className="absolute end-0 top-0 grid size-11 cursor-pointer place-items-center rounded-lg text-ink-muted transition-colors outline-none hover:bg-surface-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/50"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </div>

          {/* The note is read with the textarea (aria-describedby); the footer carries the one live summary. */}
          <div id={`${id}-note`} className="mt-3 min-h-5">
            {problem ? (
              <p data-mrz-note={status.kind} className="flex items-start gap-2 rounded-xl bg-danger-soft px-3 py-2.5 text-[13px] leading-5 font-semibold text-danger-ink">
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                {message(status)}
              </p>
            ) : status.kind === 'partial' ? (
              <p data-mrz-note="partial" className="px-1 text-xs leading-5 font-medium text-ink-muted tabular-nums">
                {fill(t.mrz.progress, { line: status.line, lines: status.lines, n: status.n, max: status.max })}
              </p>
            ) : null}
          </div>

          <div className="mt-1 flex items-center justify-start gap-3">
            <button
              type="button"
              onClick={() => read(idCard ? SAMPLE_TD1 : SAMPLE_MRZ)}
              className="-ms-2 inline-flex min-h-11 cursor-pointer items-center rounded-lg px-2 text-sm font-semibold text-brand-ink underline decoration-action underline-offset-4 transition-colors outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-action/50"
            >
              {t.mrz.example}
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
