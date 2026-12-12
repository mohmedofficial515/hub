import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, ShieldQuestion } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { Flag, completion, fill, type TravellerValues } from '../../kit';
import { messages } from '../i18n';
import { PassportCard, type FieldKey } from './passport-card';

type CheckKey = 'givenName' | 'familyName' | 'dateOfBirth' | 'gender' | 'nationality' | 'document';

/** The same facts `completion()` counts, named, in the order the form asks them. */
export function checks(v: TravellerValues): { key: CheckKey; done: boolean; field: FieldKey }[] {
  const list: { key: CheckKey; done: boolean; field: FieldKey }[] = [
    { key: 'givenName', done: Boolean(v.givenName), field: 'givenName' },
    { key: 'familyName', done: Boolean(v.familyName), field: 'familyName' },
    { key: 'dateOfBirth', done: Boolean(v.dateOfBirth), field: 'dateOfBirth' },
    { key: 'gender', done: Boolean(v.gender), field: 'gender' },
    { key: 'nationality', done: Boolean(v.nationality), field: 'nationality' },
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

function Checklist({ values, onJump }: Omit<PaneProps, 'active'>) {
  const t = useT(messages);
  const items = checks(values);
  const { done, total } = completion(values);
  return (
    <section aria-labelledby="v3-checklist" className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 id="v3-checklist" className="text-sm font-bold text-brand-ink">
          {t.preview.checklist}
        </h3>
        <span className="text-xs font-semibold text-ink-muted tabular-nums">{fill(t.footer.progress, { done, total })}</span>
      </div>
      <ul className="grid grid-cols-1 gap-0.5 sm:grid-cols-2 lg:grid-cols-2">
        {items.map((item) => (
          <li key={item.key}>
            <button
              type="button"
              onClick={() => onJump(item.field)}
              className="-mx-1.5 flex min-h-11 w-[calc(100%+0.75rem)] cursor-pointer items-center gap-2.5 rounded-lg px-1.5 text-start text-sm transition-colors outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50"
            >
              <span
                className={cn(
                  'grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-200',
                  item.done ? 'bg-success text-success-foreground' : 'border-[1.5px] border-dashed border-border-strong',
                )}
                aria-hidden
              >
                {item.done && <Check className="size-3" strokeWidth={3} />}
              </span>
              <span className={cn('font-medium', item.done ? 'text-ink' : 'text-ink-muted')}>{t.preview.checks[item.key]}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Why() {
  const t = useT(messages);
  return (
    <aside className="flex gap-3 rounded-2xl bg-info-soft p-4 text-info-ink">
      <ShieldQuestion className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div>
        <p className="text-sm font-bold">{t.preview.whyTitle}</p>
        <p className="mt-1 text-xs leading-relaxed font-medium">{t.preview.why}</p>
      </div>
    </aside>
  );
}

/** Desktop: the sticky column next to the form. */
export function PreviewPane(props: PaneProps) {
  const t = useT(messages);
  return (
    <div className="space-y-4 p-6">
      <div>
        <p className="text-2xs font-bold tracking-[0.18em] text-action-ink uppercase">{t.preview.label}</p>
        <h3 className="mt-0.5 text-base font-bold text-brand-ink">{t.preview.heading}</h3>
      </div>
      <PassportCard {...props} />
      <Checklist values={props.values} onJump={props.onJump} />
      <Why />
    </div>
  );
}

/** A small ring with the count, for the mobile strip. */
function ProgressRing({ done, total }: { done: number; total: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative grid size-10 shrink-0 place-items-center">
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
      <span className="text-[11px] font-bold text-brand-ink tabular-nums">
        {done}/{total}
      </span>
    </span>
  );
}

/** Phone and tablet: a sticky strip at the top of the sheet's body that opens into the full preview. */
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
    <div className="sticky top-0 z-10 border-b border-border bg-card/95 backdrop-blur-sm">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-inset"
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
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink">
          <span className="hidden min-[400px]:inline">{open ? t.preview.collapse : t.preview.expand}</span>
          <ChevronDown className={cn('size-4 transition-transform duration-200 motion-reduce:transition-none', open && 'rotate-180')} aria-hidden />
          <span className="sr-only min-[400px]:hidden">{open ? t.preview.collapse : t.preview.expand}</span>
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
            <div className="max-h-[70dvh] space-y-3 overflow-y-auto px-4 pb-4">
              <PassportCard values={v} active={props.active} onJump={jump} />
              <Checklist values={v} onJump={jump} />
              <Why />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
