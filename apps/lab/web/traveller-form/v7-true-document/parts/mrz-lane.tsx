import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, CircleAlert, CircleCheck, ScanLine, X } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { EMPTY_TRAVELLER, SAMPLE_MRZ, fill, parseMrz, type TravellerValues } from '../../kit';
import { buildTd1 } from './mrz';
import { messages } from '../i18n';

type Status = { kind: 'idle' } | { kind: 'filled'; fields: string[] } | { kind: 'invalid' };

/** An ID card example for "try an example" in ID mode, built with real check digits (the kit only ships a TD3 one). */
const SAMPLE_TD1 = buildTd1({
  ...EMPTY_TRAVELLER,
  familyName: 'HASSAN',
  givenName: 'OMAR KHALED',
  documentNumber: 'X12345678',
  issuingCountry: 'EG',
  nationality: 'EG',
  dateOfBirth: '1988-03-12',
  gender: 'M',
  expiresOn: '2031-05-21',
  documentType: 'NATIONAL_ID',
}).join('\n');

const FIELD_ORDER = ['name', 'dateOfBirth', 'gender', 'nationality', 'documentNumber', 'issuingCountry', 'expiresOn'] as const;

/**
 * The fast lane, folded to one row until wanted: paste the two machine-readable lines and the form fills itself
 * (the port calls `useParseMrz`). The note says exactly what was filled, or why nothing was.
 */
export function MrzLane({ onFill, idCard = false }: { onFill: (patch: Partial<TravellerValues>) => void; idCard?: boolean }) {
  const t = useT(messages);
  const reduce = useReducedMotion();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const read = (raw: string) => {
    setText(raw);
    const lines = raw.split(/\r?\n/).filter((l) => l.trim());
    if (!raw.trim()) return setStatus({ kind: 'idle' });
    // Wait for the second line before judging, unless one line is already far too long.
    // Wait for the last line before judging: 2 lines of 44 (passport) or 3 lines of 30 (ID card), either mode.
    const shortLines = lines.length > 0 && lines[0].replace(/\s/g, '').length <= 30;
    if (lines.length < 2 || (shortLines && lines.length < 3)) return setStatus({ kind: 'idle' });
    const patch = parseMrz(raw);
    if (!patch) return setStatus({ kind: 'invalid' });
    onFill(patch);
    const has = (k: keyof TravellerValues) => Boolean(patch[k]);
    const fields = FIELD_ORDER.filter((k) => (k === 'name' ? has('givenName') || has('familyName') : has(k)));
    setStatus({ kind: 'filled', fields: fields.map((k) => t.mrz.fields[k]) });
  };

  return (
    <section className="rounded-2xl border border-border bg-surface-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-body`}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-start outline-none focus-visible:ring-2 focus-visible:ring-action/50"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-action-soft text-action-ink" aria-hidden>
          <ScanLine className="size-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm leading-5 font-bold text-brand-ink">{idCard ? t.mrz.idTitle : t.mrz.title}</span>
          <span className="block truncate text-xs leading-5 font-medium text-ink-muted">
            {status.kind === 'filled' && !open ? fill(t.mrz.filled, { fields: status.fields.join(t.mrz.separator) }) : idCard ? t.mrz.idShort : t.mrz.short}
          </span>
        </span>
        {status.kind === 'filled' && <CircleCheck className="size-5 shrink-0 text-success-ink" aria-hidden />}
        <ChevronDown className={cn('size-5 shrink-0 text-ink-muted transition-transform duration-200 motion-reduce:transition-none', open && 'rotate-180')} aria-hidden />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-body`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-3 px-3 pb-3">
              <div className="flex items-center justify-between gap-3 px-1">
                <p className="text-xs leading-5 font-medium text-ink-muted">{idCard ? t.mrz.idLead : t.mrz.lead}</p>
                <button
                  type="button"
                  onClick={() => read(idCard ? SAMPLE_TD1 : SAMPLE_MRZ)}
                  className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg px-2 text-sm font-semibold text-brand-ink underline decoration-action underline-offset-4 transition-colors outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-action/50"
                >
                  {t.mrz.example}
                </button>
              </div>
              <div className="relative" dir="ltr">
                <label htmlFor={id} className="sr-only">
                  {t.mrz.label}
                </label>
                <textarea
                  id={id}
                  dir="ltr"
                  rows={idCard ? 3 : 2}
                  value={text}
                  onChange={(e) => read(e.target.value)}
                  placeholder={t.mrz.placeholder}
                  spellCheck={false}
                  autoCapitalize="characters"
                  autoComplete="off"
                  aria-invalid={status.kind === 'invalid' || undefined}
                  aria-describedby={status.kind === 'idle' ? undefined : `${id}-note`}
                  className={cn(
                    'block w-full resize-none rounded-xl border border-border-strong bg-background px-3.5 py-2.5 pe-12 font-mono text-[12px] leading-relaxed tracking-[0.06em] text-ink uppercase shadow-xs outline-none',
                    'placeholder:tracking-[0.06em] placeholder:text-ink-muted placeholder:normal-case',
                    'focus:border-action focus:ring-4 focus:ring-action/15 aria-[invalid=true]:border-danger [overflow-wrap:anywhere]',
                  )}
                />
                {text && (
                  <button
                    type="button"
                    onClick={() => read('')}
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
                  role={status.kind === 'invalid' ? 'alert' : 'status'}
                  className={cn(
                    'flex items-start gap-2 rounded-xl px-3 py-2 text-xs leading-5 font-semibold',
                    status.kind === 'filled' ? 'bg-success-soft text-success-ink' : 'bg-danger-soft text-danger-ink',
                  )}
                >
                  {status.kind === 'filled' ? <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden /> : <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />}
                  {status.kind === 'filled' ? fill(t.mrz.filled, { fields: status.fields.join(t.mrz.separator) }) : t.mrz.invalid}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

