import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CircleAlert, CircleCheck, ScanLine, Sparkles } from 'lucide-react';
import { cn } from '@lab/utils';
import { parseMrz, SAMPLE_MRZ, type TravellerValues } from '../../kit';
import type { Messages } from '../i18n';

interface MrzLaneProps {
  t: Messages['mrz'];
  /** Called with the parsed values; returns how many fields were filled. */
  onFill: (values: Partial<TravellerValues>) => number;
}

/**
 * The fast lane at the top of Identity: a slim banner that opens an inline paste area for the two passport
 * lines (the real form calls `useParseMrz`; the lab uses the kit's stand-in reader).
 */
export function MrzLane({ t, onFill }: MrzLaneProps) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [result, setResult] = useState<{ ok: boolean; n?: number } | null>(null);
  const areaId = useId();
  const noteId = `${areaId}-note`;

  const run = (value = text) => {
    const parsed = parseMrz(value);
    if (!parsed) return setResult({ ok: false });
    setResult({ ok: true, n: onFill(parsed) });
    setOpen(false);
  };

  return (
    <div className="mb-5 rounded-xl border border-border bg-surface-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-2.5 ps-3.5">
        {result?.ok && !open ? (
          <p role="status" className="flex min-w-0 flex-1 items-center gap-2 text-[13px] font-semibold text-success-ink">
            <CircleCheck className="size-4 shrink-0" aria-hidden />
            {t.done(result.n ?? 0)}
          </p>
        ) : (
          <>
            <ScanLine className="size-4 shrink-0 text-action-ink" aria-hidden />
            <p className="min-w-0 flex-1 text-[13px] font-medium text-ink">{t.lead}</p>
          </>
        )}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={areaId}
          onClick={() => setOpen((o) => !o)}
          className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-background max-sm:w-full px-3.5 text-sm font-bold text-action-ink ring-1 ring-border transition-colors outline-none hover:bg-action-soft focus-visible:ring-2 focus-visible:ring-action/60"
        >
          {open ? t.hide : t.open}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={areaId}
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-border p-3.5">
              <label htmlFor={`${areaId}-text`} className="mb-1.5 block text-sm font-semibold text-brand-ink">
                {t.label}
              </label>
              <textarea
                id={`${areaId}-text`}
                dir="ltr"
                rows={2}
                value={text}
                spellCheck={false}
                autoCapitalize="characters"
                placeholder={t.placeholder}
                aria-describedby={noteId}
                aria-invalid={result?.ok === false || undefined}
                onChange={(e) => {
                  setText(e.target.value.toUpperCase());
                  setResult(null);
                }}
                className={cn(
                  'w-full resize-none rounded-xl border border-border-strong bg-background px-3 py-2.5 font-mono text-[13px] leading-6 tracking-wider text-ink',
                  'outline-none placeholder:text-ink-subtle focus:border-action focus:ring-4 focus:ring-action/15',
                  'aria-[invalid=true]:border-danger',
                )}
              />
              <p
                id={noteId}
                role={result ? 'status' : undefined}
                className={cn(
                  'mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed font-medium',
                  result?.ok === false ? 'font-semibold text-danger-ink' : result?.ok ? 'font-semibold text-success-ink' : 'text-ink-muted',
                )}
              >
                {result?.ok === false && <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />}
                {result?.ok && <CircleCheck className="mt-px size-3.5 shrink-0" aria-hidden />}
                {result?.ok === false ? t.bad : result?.ok ? t.done(result.n ?? 0) : t.help}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setText(SAMPLE_MRZ);
                    run(SAMPLE_MRZ);
                  }}
                  className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-ink-muted outline-none hover:bg-surface-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/60"
                >
                  <Sparkles className="size-4" aria-hidden />
                  {t.example}
                </button>
                <button
                  type="button"
                  disabled={!text.trim()}
                  onClick={() => run()}
                  className="inline-flex h-11 cursor-pointer items-center rounded-lg bg-action px-4 text-sm font-bold text-action-foreground outline-none hover:bg-action-hover focus-visible:ring-2 focus-visible:ring-action/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t.fill}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
