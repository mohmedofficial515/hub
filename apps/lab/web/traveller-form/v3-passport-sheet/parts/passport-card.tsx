import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { Flag, ageCategory, countryName, passportValidity, type TravellerValues } from '../../kit';
import { fill } from '../../kit';
import { messages } from '../i18n';
import { Guilloche } from './guilloche';
import { buildMrz, iso3 } from './mrz';

export type FieldKey = keyof TravellerValues;

/** `18 JUL 1993`: the way a passport prints a date, in Latin whatever the page language. */
export function passportDate(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
  return `${String(d).padStart(2, '0')} ${month.toUpperCase().slice(0, 3)} ${y}`;
}

export const maskDocument = (n: string) => (n.length <= 4 ? n : `${'•'.repeat(n.length - 4)}${n.slice(-4)}`);

/** An empty value: a calm dashed rule the width of a typical value, never a shimmer. */
function Blank({ w = 'w-24' }: { w?: string }) {
  return <span className={cn('inline-block h-3.5 translate-y-0.5 border-b border-dashed border-border-strong', w)} aria-hidden />;
}

/** Fades a value in when it changes, so the eye follows what was just typed. */
function Live({ value, children, className }: { value: string; children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={value}
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0.01 : 0.18, ease: 'easeOut' }}
        className={cn('block min-w-0', className)}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );
}

interface CardProps {
  values: TravellerValues;
  /** The form field that has focus: its row is lit and the document number is shown in full. */
  active: FieldKey | null;
  onJump: (field: FieldKey) => void;
}

/** The live data page: what the airline will read, filling as the customer types. */
export function PassportCard({ values: v, active, onJump }: CardProps) {
  const t = useT(messages);
  const locale = useLocale();
  const p = t.preview;
  const issuer = v.issuingCountry || v.nationality;
  const category = ageCategory(v.dateOfBirth);
  const validity = passportValidity(v.expiresOn);
  const initials = `${v.givenName.trim()[0] ?? ''}${v.familyName.trim()[0] ?? ''}`;
  const mrz = buildMrz(v);
  const isPassport = v.documentType === 'PASSPORT';
  // The MRZ carries the first 9 characters of the number; hide all but the last four of them, as the row does.
  const hidden = Math.max(0, Math.min(9, v.documentNumber.length) - 4);

  const row = (field: FieldKey, label: string, content: ReactNode, className?: string) => (
    <button
      type="button"
      onClick={() => onJump(field)}
      aria-label={fill(p.editField, { field: label })}
      className={cn(
        'group/row relative -mx-2 flex w-[calc(100%+1rem)] min-h-11 min-w-0 cursor-pointer flex-col items-start justify-center rounded-lg px-2 py-1 text-start transition-colors duration-150 outline-none',
        'hover:bg-surface-2/80 focus-visible:ring-2 focus-visible:ring-action/50',
        active === field && 'bg-action-soft',
        className,
      )}
    >
      <span className="text-2xs font-semibold tracking-wide text-ink-muted uppercase">{label}</span>
      {content}
    </button>
  );

  const mono = 'font-mono text-[15px] leading-6 font-semibold tracking-[0.08em] text-brand-ink';

  return (
    <article className="relative overflow-hidden rounded-2xl border border-border-strong bg-card shadow-sm" aria-label={p.heading}>
      <Guilloche className="pointer-events-none absolute inset-0 size-full text-brand-ink opacity-[0.07] dark:opacity-[0.1]" />

      <header className="relative flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <p className="text-2xs font-bold tracking-[0.2em] text-ink-muted uppercase">{p.docKind[v.documentType]}</p>
          <p className="truncate text-xs font-semibold text-ink">{issuer ? countryName(issuer, locale) : <Blank w="w-20" />}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-background/80 py-1 ps-1.5 pe-2.5">
          {issuer ? <Flag code={issuer} className="h-3.5 w-5 rounded-[2px] object-cover" /> : <span className="h-3.5 w-5 rounded-[2px] bg-surface-3" aria-hidden />}
          <span dir="ltr" className="font-mono text-xs font-bold tracking-widest text-brand-ink">
            {iso3(issuer) || '···'}
          </span>
        </div>
      </header>

      <div className="relative grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-4 px-4 pt-4">
        {/* Photo slot: initials in the passport face, the title under it. */}
        <div className="flex flex-col items-center gap-2">
          <div
            className={cn(
              'grid aspect-[3/4] w-full place-items-center rounded-lg border bg-surface-2',
              initials ? 'border-border-strong' : 'border-dashed border-border-strong',
            )}
          >
            {initials ? (
              <span dir="ltr" className="font-mono text-xl font-bold tracking-widest text-brand-ink">
                {initials}
              </span>
            ) : (
              <span className="text-2xs font-semibold text-ink-subtle">{p.photo}</span>
            )}
          </div>
          <span
            dir="ltr"
            className={cn(
              'rounded-full px-2 py-0.5 font-mono text-2xs font-bold tracking-widest',
              v.title ? 'bg-brand-ink text-background' : 'border border-dashed border-border-strong text-ink-subtle',
            )}
          >
            {v.title || '—'}
          </span>
        </div>

        <div className="min-w-0 space-y-0.5">
          {row(
            'familyName',
            p.surname,
            <Live value={v.familyName} className={cn(mono, 'truncate text-base')}>
              <span dir="ltr">{v.familyName || <Blank w="w-32" />}</span>
            </Live>,

          )}
          {row(
            'givenName',
            p.givenNames,
            <Live value={v.givenName} className={cn(mono, 'truncate')}>
              <span dir="ltr">{v.givenName || <Blank w="w-40" />}</span>
            </Live>,

          )}
          {row(
            'nationality',
            p.nationality,
            <Live value={v.nationality} className="flex items-center gap-2 text-sm font-semibold text-ink">
              {v.nationality ? (
                <span className="flex min-w-0 items-center gap-2">
                  <Flag code={v.nationality} />
                  <span className="truncate">{countryName(v.nationality, locale)}</span>
                </span>
              ) : (
                <Blank w="w-28" />
              )}
            </Live>,

          )}
        </div>
      </div>

      <div className="relative grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-x-4 px-4 pt-1">
        {row(
          'dateOfBirth',
          p.dateOfBirth,
          <Live value={v.dateOfBirth} className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span dir="ltr" className={mono}>
              {passportDate(v.dateOfBirth) || <Blank w="w-24" />}
            </span>
            {category && <span className="rounded-full bg-info-soft px-2 py-0.5 text-2xs font-bold text-info-ink">{t.age[category]}</span>}
          </Live>,
        )}
        {row(
          'gender',
          p.sex,
          <Live value={v.gender} className={cn(mono, 'uppercase')}>
            {v.gender ? <span>{v.gender === 'M' ? t.male : t.female}</span> : <Blank w="w-12" />}
          </Live>,
        )}
        {row(
          'documentNumber',
          p.number,
          <Live value={active === 'documentNumber' ? `open-${v.documentNumber}` : `mask-${v.documentNumber}`} className={cn(mono, 'truncate')}>
            <span dir="ltr">
              {v.documentNumber ? (active === 'documentNumber' ? v.documentNumber : maskDocument(v.documentNumber)) : <Blank w="w-24" />}
            </span>
          </Live>,
        )}
        {row(
          'expiresOn',
          p.expiry,
          <Live value={v.expiresOn} className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span dir="ltr" className={mono}>
              {passportDate(v.expiresOn) || <Blank w="w-24" />}
            </span>
            {validity && (
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-2xs font-bold',
                  validity === 'ok' && 'bg-success-soft text-success-ink',
                  validity === 'soon' && 'bg-warning-soft text-warning-ink',
                  validity === 'expired' && 'bg-danger-soft text-danger-ink',
                )}
              >
                {t.validity[validity]}
              </span>
            )}
          </Live>,
        )}
      </div>

      {isPassport ? (
        <figure className="relative mt-3 border-t border-dashed border-border-strong bg-surface-2/70 px-4 pt-2.5 pb-3">
          <figcaption className="mb-1 text-2xs font-semibold text-ink-muted">{p.mrzCaption}</figcaption>
          <div
            dir="ltr"
            className={cn(
              'overflow-hidden font-mono text-[10.5px] leading-[1.6] font-semibold tracking-[0.04em] whitespace-pre sm:text-[11px]',
              v.familyName || v.givenName ? 'text-ink' : 'text-ink-subtle',
            )}
          >
            <div className="truncate">{mrz[0]}</div>
            <div className="truncate">{active === 'documentNumber' ? mrz[1] : '•'.repeat(hidden) + mrz[1].slice(hidden)}</div>
          </div>
        </figure>
      ) : (
        <div className="h-4" />
      )}
    </article>
  );
}
