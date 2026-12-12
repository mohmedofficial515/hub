import { useId, useRef, useState } from 'react';
import { Popover } from 'radix-ui';
import { CircleAlert, CircleCheck, ScanLine, X } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { SAMPLE_MRZ, fill, parseMrz, type TravellerValues } from '../../kit';
import { messages } from '../i18n';
import { SAMPLE_TD1 } from './mrz';

type Status = { kind: 'idle' } | { kind: 'invalid' } | { kind: 'badDigits' };

const FIELD_ORDER = ['name', 'dateOfBirth', 'gender', 'nationality', 'documentNumber', 'issuingCountry', 'expiresOn'] as const;

/** The right shape for a passport (2 × 44, starts with P) or an ID card (3 × 30, starts with I, A or C). */
function wellShaped(raw: string): boolean {
  const lines = raw.toUpperCase().replace(/ /g, '').split(/\r?\n/).filter(Boolean);
  return (
    (lines.length === 2 && lines.every((l) => l.length === 44) && lines[0][0] === 'P') ||
    (lines.length === 3 && lines.every((l) => l.length === 30) && /^[IAC]/.test(lines[0]))
  );
}

/**
 * The fast lane as one header action: a small popover takes the pasted machine-readable lines (TD3 2 × 44 or
 * TD1 3 × 30, the port calls `useParseMrz`) and fills the form, so it never costs the form any height. On success
 * it closes at once, so the customer sees the filled fields light up; the footer says what was filled.
 */
export function MrzPopover({ onFill, idCard = false }: { onFill: (patch: Partial<TravellerValues>, summary: string) => void; idCard?: boolean }) {
  const t = useT(messages);
  const rtl = useLocale() === 'ar';
  const id = useId();
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [filled, setFilled] = useState(false);

  const read = (raw: string) => {
    setText(raw);
    if (!raw.trim()) return setStatus({ kind: 'idle' });
    const lines = raw.split(/\r?\n/).filter((l) => l.trim());
    // Wait for the last line before judging: 2 lines of 44 (passport) or 3 lines of 30 (ID card), either mode.
    const shortLines = lines.length > 0 && lines[0].replace(/\s/g, '').length <= 30;
    if (lines.length < 2 || (shortLines && lines.length < 3)) return setStatus({ kind: 'idle' });
    const patch = parseMrz(raw);
    // The right shape but no result: the check digits failed, so a character was mistyped.
    if (!patch) return setStatus({ kind: wellShaped(raw) ? 'badDigits' : 'invalid' });
    const has = (k: keyof TravellerValues) => Boolean(patch[k]);
    const fields = FIELD_ORDER.filter((k) => (k === 'name' ? has('givenName') || has('familyName') : has(k)));
    setStatus({ kind: 'idle' });
    setText('');
    setFilled(true);
    setOpen(false);
    onFill(patch, fill(t.mrz.filled, { fields: fields.map((k) => t.mrz.fields[k]).join(t.mrz.separator) }));
  };

  const label = idCard ? t.mrz.idTrigger : t.mrz.trigger;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={label}
          className={cn(
            'inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-2.5 text-sm font-semibold text-brand-ink transition-colors outline-none sm:border sm:border-border-strong sm:px-4',
            'hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50 aria-expanded:bg-surface-2',
          )}
        >
          {filled ? (
            <CircleCheck className="size-[18px] shrink-0 text-success-ink" aria-hidden />
          ) : (
            <ScanLine className="size-[18px] shrink-0 text-action" aria-hidden />
          )}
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
            areaRef.current?.focus();
          }}
          className={cn(
            'z-[70] w-[min(32rem,calc(100vw-32px))] rounded-2xl border border-border bg-card p-5 text-ink shadow-xl outline-none',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] motion-reduce:animate-none',
          )}
        >
          <p className="text-sm leading-6 font-bold text-brand-ink">{idCard ? t.mrz.idTitle : t.mrz.title}</p>
          <p className="mt-1 text-sm leading-6 text-ink-muted">{idCard ? t.mrz.idLead : t.mrz.lead}</p>

          <div className="relative mt-4" dir="ltr">
            <label htmlFor={id} className="sr-only">
              {idCard ? t.mrz.idLabel : t.mrz.label}
            </label>
            <textarea
              ref={areaRef}
              id={id}
              dir="ltr"
              rows={idCard ? 3 : 2}
              value={text}
              onChange={(e) => read(e.target.value)}
              placeholder={idCard ? t.mrz.idPlaceholder : t.mrz.placeholder}
              spellCheck={false}
              autoCapitalize="characters"
              autoComplete="off"
              aria-invalid={status.kind === 'invalid' || undefined}
              aria-describedby={status.kind === 'idle' ? undefined : `${id}-note`}
              className={cn(
                'block w-full resize-none rounded-xl border border-border-strong bg-background py-3 ps-3.5 pe-12 font-mono text-[12px] leading-relaxed tracking-[0.04em] text-ink uppercase shadow-xs outline-none',
                'placeholder:text-ink-muted placeholder:normal-case [overflow-wrap:anywhere]',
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

          {status.kind !== 'idle' && (
            <p
              id={`${id}-note`}
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl bg-danger-soft px-3 py-2.5 text-[13px] leading-5 font-semibold text-danger-ink"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {status.kind === 'badDigits' ? t.mrz.badDigits : idCard ? t.mrz.idInvalid : t.mrz.invalid}
            </p>
          )}

          <div className="mt-3 flex items-center justify-start gap-3">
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
