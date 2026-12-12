import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Popover } from 'radix-ui';
import { Check, ChevronDown, Info } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { Flag, completion, fill, type TravellerValues } from '../../kit';
import { messages } from '../i18n';
import { PassportCard, type FieldKey } from './passport-card';

type CheckKey = 'givenName' | 'familyName' | 'dateOfBirth' | 'gender' | 'document';

/** The facts `completion()` counts (nationality is optional and not among them), in the order the form asks them. */
export function checks(v: TravellerValues): { key: CheckKey; done: boolean; field: FieldKey }[] {
  const list: { key: CheckKey; done: boolean; field: FieldKey }[] = [
    { key: 'givenName', done: Boolean(v.givenName), field: 'givenName' },
    { key: 'familyName', done: Boolean(v.familyName), field: 'familyName' },
    { key: 'dateOfBirth', done: Boolean(v.dateOfBirth), field: 'dateOfBirth' },
    { key: 'gender', done: Boolean(v.gender), field: 'gender' },
  ];
  if (v.documentNumber || v.issuingCountry || v.expiresOn) {
    const field: FieldKey = !v.documentNumber ? 'documentNumber' : !v.issuingCountry ? 'issuingCountry' : 'expiresOn';
    list.push({ key: 'document', done: Boolean(v.documentNumber && v.issuingCountry && v.expiresOn), field });
  }
  return list;
}

interface PaneProps {
  values: TravellerValues;
  active: FieldKey | null;
  onJump: (field: FieldKey) => void;
}

/** The required facts as one wrapping row of small ticks; each jumps to its field. */
function Checklist({ values, onJump }: Omit<PaneProps, 'active'>) {
  const t = useT(messages);
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label={t.preview.checklist}>
      {checks(values).map((item) => (
        <li key={item.key}>
          <button
            type="button"
            onClick={() => onJump(item.field)}
            aria-pressed={item.done}
            className={cn(
              'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border ps-1.5 pe-3 text-xs font-semibold transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-action/50',
              item.done ? 'border-transparent bg-success-soft text-success-ink' : 'border-border-strong bg-card text-ink-muted hover:text-ink',
            )}
          >
            <span
              className={cn(
                'grid size-5 shrink-0 place-items-center rounded-full',
                item.done ? 'bg-success text-success-foreground' : 'border-[1.5px] border-dashed border-border-strong',
              )}
              aria-hidden
            >
              {item.done && <Check className="size-3" strokeWidth={3} />}
            </span>
            {t.preview.checks[item.key]}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** "Why we ask" folded into a small popover, so the pane stays calm and fits. */
function WhyPopover() {
  const t = useT(messages);
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={t.preview.whyTitle}
        className="-me-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-ink-muted transition-colors outline-none hover:bg-surface-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/50 data-[state=open]:bg-surface-3 data-[state=open]:text-ink"
      >
        <Info className="size-[18px]" aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="end"
          sideOffset={6}
          collisionPadding={16}
          className="z-[150] w-72 rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none"
        >
          <p className="text-sm font-bold text-brand-ink">{t.preview.whyTitle}</p>
          <p className="mt-1 text-xs leading-relaxed font-medium text-ink-muted">{t.preview.why}</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** Desktop: the preview column. Built to fit 1280×800 without scrolling. */
export function PreviewPane(props: PaneProps) {
  const t = useT(messages);
  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-2xs font-bold tracking-[0.18em] text-action-ink uppercase">{t.preview.label}</p>
          <h3 className="text-sm leading-6 font-bold text-brand-ink">{t.preview.heading}</h3>
        </div>
        <WhyPopover />
      </div>
      <PassportCard {...props} />
      <section aria-label={t.preview.checklist} className="space-y-2">
        <p className="text-xs font-semibold text-ink-muted">{t.preview.checklist}</p>
        <Checklist values={props.values} onJump={props.onJump} />
      </section>
    </div>
  );
}

/** A small ring with the count (header on desktop, strip on phones). */
export function ProgressRing({ done, total, className }: { done: number; total: number; className?: string }) {
  const t = useT(messages);
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <span className={cn('relative grid size-10 shrink-0 place-items-center', className)} role="img" aria-label={fill(t.footer.progress, { done, total })}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle cx="18" cy="18" r={r} fill="none" stroke="currentColor" strokeWidth="3" className="text-surface-3" />
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - done / total)}
          className={cn('transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none', done === total ? 'text-success' : 'text-action')}
        />
      </svg>
      <span className="text-[11px] font-bold text-brand-ink tabular-nums" aria-hidden>
        {done}/{total}
      </span>
    </span>
  );
}

/** Phones and tablets: a strip above the form (outside its scroll) that opens into the card and the ticks. */
export function PreviewStrip(props: PaneProps) {
  const t = useT(messages);
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const id = useId();
  const v = props.values;
  const name = [v.title, v.givenName, v.familyName].filter(Boolean).join(' ');
  const { done, total } = completion(v);

  const jump = (field: FieldKey) => {
    setOpen(false);
    props.onJump(field);
  };

  return (
    <div className="shrink-0 border-b border-border bg-surface-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 py-2 text-start outline-none focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-inset sm:px-6"
      >
        <ProgressRing done={done} total={total} />
        <span className="min-w-0 flex-1">
          <span className="block text-2xs font-bold tracking-[0.16em] text-action-ink uppercase">{t.preview.label}</span>
          <span className="flex min-w-0 items-center gap-2">
            {v.nationality && <Flag code={v.nationality} />}
            {name ? (
              <span dir="ltr" className="truncate font-mono text-sm font-semibold tracking-wider text-brand-ink">
                {name}
              </span>
            ) : (
              <span className="truncate text-sm font-semibold text-ink-muted">{t.preview.newTraveller}</span>
            )}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-card px-3 py-1.5 text-xs font-semibold text-ink shadow-xs">
          <span className="hidden min-[400px]:inline">{open ? t.preview.collapse : t.preview.expand}</span>
          <span className="sr-only min-[400px]:hidden">{open ? t.preview.collapse : t.preview.expand}</span>
          <ChevronDown className={cn('size-4 transition-transform duration-200 motion-reduce:transition-none', open && 'rotate-180')} aria-hidden />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            key="body"
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.24, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="mx-auto max-w-md space-y-3 px-4 pb-4">
              <PassportCard values={v} active={props.active} onJump={jump} />
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <Checklist values={v} onJump={jump} />
                </div>
                <WhyPopover />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

