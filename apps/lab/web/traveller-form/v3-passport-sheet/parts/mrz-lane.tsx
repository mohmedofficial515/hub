import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CircleAlert, CircleCheck, ScanLine, X } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { SAMPLE_MRZ, fill, parseMrz, type TravellerValues } from '../../kit';
import { messages } from '../i18n';

type Status = { kind: 'idle' } | { kind: 'filled'; fields: string[] } | { kind: 'invalid' };

const FIELD_ORDER = ['name', 'dateOfBirth', 'gender', 'nationality', 'documentNumber', 'issuingCountry', 'expiresOn'] as const;

/**
 * The fast lane: paste the two machine-readable lines and the form fills itself (the port calls `useParseMrz`).
 * Parsing runs as soon as two lines are present; the note says exactly what was filled, or why nothing was.
 */
export function MrzLane({ onFill }: { onFill: (patch: Partial<TravellerValues>) => void }) {
  const t = useT(messages);
  const reduce = useReducedMotion();
  const id = useId();
  const [text, setText] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const read = (raw: string) => {
    setText(raw);
    const lines = raw.split(/\r?\n/).filter((l) => l.trim());
    if (!raw.trim()) return setStatus({ kind: 'idle' });
    // Wait for the second line before judging, unless one line is already far too long.
    if (lines.length < 2 && raw.replace(/\s/g, '').length < 60) return setStatus({ kind: 'idle' });
    const patch = parseMrz(raw);
    if (!patch) return setStatus({ kind: 'invalid' });
    onFill(patch);
    const has = (k: keyof TravellerValues) => Boolean(patch[k]);
    const fields = FIELD_ORDER.filter((k) => (k === 'name' ? has('givenName') || has('familyName') : has(k)));
    setStatus({ kind: 'filled', fields: fields.map((k) => t.mrz.fields[k]) });
  };

  return (
    <section className="rounded-2xl border border-border bg-surface-2 p-4 sm:p-5" aria-labelledby={`${id}-title`}>
      <div className="flex flex-wrap items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-action-soft text-action-ink" aria-hidden>
          <ScanLine className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={`${id}-title`} className="text-sm font-bold text-brand-ink">
            {t.mrz.title}
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed font-medium text-ink-muted">{t.mrz.lead}</p>
        </div>
        <button
          type="button"
          onClick={() => read(SAMPLE_MRZ)}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg px-2 text-sm font-semibold text-action-ink underline decoration-action/40 underline-offset-4 transition-colors outline-none hover:decoration-action focus-visible:ring-2 focus-visible:ring-action/50"
        >
          {t.mrz.example}
        </button>
      </div>

      <div className="relative mt-3">
        <label htmlFor={id} className="sr-only">
          {t.mrz.label}
        </label>
        <textarea
          id={id}
          dir="ltr"
          rows={2}
          value={text}
          onChange={(e) => read(e.target.value)}
          placeholder={t.mrz.placeholder}
          spellCheck={false}
          autoCapitalize="characters"
          autoComplete="off"
          aria-invalid={status.kind === 'invalid' || undefined}
          aria-describedby={status.kind === 'idle' ? undefined : `${id}-note`}
          className={cn(
            'block w-full resize-none rounded-xl border border-border-strong bg-background px-3.5 py-3 pe-11 font-mono text-[12px] leading-relaxed tracking-[0.06em] text-ink uppercase shadow-xs outline-none sm:text-[13px]',
            'placeholder:tracking-[0.06em] placeholder:text-ink-subtle placeholder:normal-case',
            'focus:border-action focus:ring-4 focus:ring-action/15',
            'aria-[invalid=true]:border-danger',
            '[overflow-wrap:anywhere]',
          )}
        />
        {text && (
          <button
            type="button"
            onClick={() => read('')}
            aria-label={t.mrz.clear}
            className="absolute end-1.5 top-1.5 grid size-9 cursor-pointer place-items-center rounded-lg text-ink-subtle transition-colors outline-none hover:bg-surface-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/50"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <AnimatePresence initial={false} mode="wait">
        {status.kind !== 'idle' && (
          <motion.p
            key={status.kind}
            id={`${id}-note`}
            role={status.kind === 'invalid' ? 'alert' : 'status'}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.2 }}
            className={cn(
              'mt-3 flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs leading-relaxed font-semibold',
              status.kind === 'filled' ? 'bg-success-soft text-success-ink' : 'bg-danger-soft text-danger-ink',
            )}
          >
            {status.kind === 'filled' ? <CircleCheck className="mt-px size-4 shrink-0" aria-hidden /> : <CircleAlert className="mt-px size-4 shrink-0" aria-hidden />}
            {status.kind === 'filled' ? fill(t.mrz.filled, { fields: status.fields.join(t.mrz.separator) }) : t.mrz.invalid}
          </motion.p>
        )}
      </AnimatePresence>
    </section>
  );
}
