import { createContext, useContext, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@lab/utils';
import type { Appearance, TravellerValues } from '../../kit';
import { DOC } from '../i18n';
import { Guilloche } from './guilloche';

/** Every editable place on the documents: the traveller's fields plus the MRZ paste box. */
export type ZoneKey =
  | 'documentType'
  | 'issuingCountry'
  | 'documentNumber'
  | 'familyName'
  | 'givenName'
  | 'title'
  | 'nationality'
  | 'dateOfBirth'
  | 'gender'
  | 'expiresOn'
  | 'relationship'
  | 'mrz';
export type Side = 'front' | 'back';
export type DocKind = TravellerValues['documentType'];

/**
 * The reading order of each document, which is also the Tab order and the order of Next in the phone editor:
 * header → names → personal data → document data on the face, then the back.
 */
export const ORDER: Record<DocKind, { key: ZoneKey; side: Side }[]> = {
  PASSPORT: [
    ...(
      [
        'documentType',
        'issuingCountry',
        'documentNumber',
        'familyName',
        'givenName',
        'title',
        'nationality',
        'dateOfBirth',
        'gender',
        'expiresOn',
      ] as const
    ).map((key) => ({ key, side: 'front' as const })),
    { key: 'relationship', side: 'back' },
    { key: 'mrz', side: 'back' },
  ],
  NATIONAL_ID: [
    ...(
      [
        'documentType',
        'issuingCountry',
        'familyName',
        'givenName',
        'title',
        'gender',
        'nationality',
        'dateOfBirth',
        'expiresOn',
        'documentNumber',
      ] as const
    ).map((key) => ({ key, side: 'front' as const })),
    { key: 'relationship', side: 'back' },
    { key: 'mrz', side: 'back' },
  ],
};

/**
 * Both documents are laid out in millimetres, exactly as the physical object: `mm(n)` turns a length on the
 * document into container-query width units of the document itself, so the whole page scales as one piece.
 */
export type Mm = (n: number) => string;
export const mmOf =
  (widthMm: number): Mm =>
  (n) =>
    `${((n / widthMm) * 100).toFixed(4)}cqw`;

export const box = (mm: Mm, x: number, y: number, w: number, h: number): CSSProperties => ({
  position: 'absolute',
  left: mm(x),
  top: mm(y),
  width: mm(w),
  height: mm(h),
});

/** `18 JUL 1993`: the way a travel document prints a date, in Latin whatever the page language. */
export function docDate(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
  return `${String(d).padStart(2, '0')} ${month.toUpperCase().slice(0, 3)} ${y}`;
}

/** What the page tells each zone: how to draw it, and what to do on Enter. */
export interface DocContextValue {
  /** `inline`: every zone is a live control (desktop, tablet). `print`: the document is a picture (phone thumbnail, viewer). */
  mode: 'inline' | 'print';
  editor: (key: ZoneKey, appearance: Appearance) => ReactNode;
  display: (key: ZoneKey) => ReactNode;
  invalid: (key: ZoneKey) => boolean;
  /** Zone open in the phone editor, lit on the thumbnail. */
  active: ZoneKey | null;
  /** The first empty required zone, pulsed once to show where to start. */
  pulse: ZoneKey | null;
  next: (key: ZoneKey) => void;
  /** The MRZ reader's state, for the dialog's footer and its live summary. */
  mrzStatus: (status: import('./mrz-band').MrzStatus) => void;
  /** Localised names of the four pages, for their group labels. */
  pages: { passportFront: string; passportBack: string; idFront: string; idBack: string };
}
export const DocContext = createContext<DocContextValue | null>(null);
export const useDoc = () => {
  const ctx = useContext(DocContext);
  if (!ctx) throw new Error('DocContext missing');
  return ctx;
};

/** The bilingual caption printed on the document: English / العربية. */
export function Caption({ k }: { k: keyof typeof DOC }) {
  return (
    <>
      {DOC[k].en} / <span lang="ar">{DOC[k].ar}</span>
    </>
  );
}
export const captionText = (k: keyof typeof DOC) => `${DOC[k].en} / ${DOC[k].ar}`;

/** One gentle ring, twice, around the zone to start with (a CSS animation, so it runs once and is done). None with reduced motion. */
const PULSE_CSS = '@keyframes v9-pulse{0%,50%,100%{opacity:0}25%,75%{opacity:.9}}';
function Pulse() {
  return (
    <>
      <style>{PULSE_CSS}</style>
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-[0.35em] rounded-[0.4em] opacity-0 ring-2 ring-action motion-reduce:hidden"
        style={{ animation: 'v9-pulse 2.2s ease-in-out 0.6s 1 both' }}
      />
    </>
  );
}

interface ZoneProps {
  k: Exclude<ZoneKey, 'mrz'>;
  mm: Mm;
  at: [x: number, y: number, w: number, h: number];
  /** Value size in mm; the caption is 0.62 of it. */
  size: number;
  caption: keyof typeof DOC;
}

/**
 * One editable zone of the document. Inline, it holds the kit control in its `document` appearance, so the
 * printed line itself is the input; Enter in a typed line (or after a pick from its list) moves on. In print
 * (phone thumbnail, viewer) it is the printed value only.
 */
export function Zone({ k, mm, at, size, caption }: ZoneProps) {
  const doc = useDoc();
  const style: CSSProperties = { ...box(mm, ...at), fontSize: mm(size) };
  if (doc.mode === 'inline') {
    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key !== 'Enter') return;
      const target = e.target as HTMLElement;
      const zone = e.currentTarget;
      // A typed line: Enter is "done, next line".
      if (zone.contains(target) && target.tagName === 'INPUT') {
        e.preventDefault();
        doc.next(k);
        return;
      }
      // Enter in this zone's list (portalled, but its events bubble here): the kit picks the option first; once the
      // list has closed on a choice, move on as a typed line does. No choice (no match) keeps the caret here.
      const role = target.getAttribute('role');
      if (role === 'listbox' || role === 'searchbox') {
        window.setTimeout(() => {
          if (!zone.querySelector('[aria-expanded="true"]')) doc.next(k);
        }, 60);
      }
    };
    return (
      <div data-zone={k} style={style} onKeyDown={onKeyDown}>
        {doc.editor(k, 'document')}
        {doc.pulse === k && <Pulse />}
      </div>
    );
  }
  return (
    <div
      data-zone={k}
      style={style}
      className={cn(
        '-mx-[0.3em] flex flex-col justify-center rounded-[0.3em] px-[0.3em]',
        doc.active === k && 'bg-action-soft ring-2 ring-action',
        doc.invalid(k) && 'outline-2 outline-danger',
      )}
    >
      <span className="block w-full truncate text-[0.66em] leading-[1.3] font-medium text-ink-muted">
        <Caption k={caption} />
      </span>
      <span className="block w-full truncate border-b border-dotted border-ink-subtle font-mono leading-[1.45] font-semibold tracking-[0.05em] text-brand-ink uppercase">
        {doc.display(k)}
      </span>
    </div>
  );
}

/** A printed value nobody edits here (derived from other zones), with the same caption over it. */
export function StaticZone({
  mm,
  at,
  size,
  caption,
  children,
}: Omit<ZoneProps, 'k'> & { children: ReactNode }) {
  return (
    <div
      style={{ ...box(mm, ...at), fontSize: mm(size) }}
      className="flex min-w-0 flex-col justify-center"
    >
      <span className="block truncate text-[0.66em] leading-[1.35] font-medium text-ink-muted">
        <Caption k={caption} />
      </span>
      <span className="block h-[1.45em] truncate font-mono leading-[1.45em] font-semibold tracking-[0.06em] text-ink uppercase">
        {children}
      </span>
    </div>
  );
}

/** The paper itself: one surface (raised in dark), the security lines, the inner printed frame. */
export function Paper({
  mm,
  radius,
  inset,
  label,
  children,
  className,
}: {
  mm: Mm;
  radius: number;
  inset: number;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      dir="ltr"
      role="group"
      aria-label={label}
      // Not clipped: a zone's hint floats past the edge onto the desk when it must.
      className={cn(
        'absolute inset-0 border border-border-strong bg-card shadow-sm [container-type:inline-size] dark:bg-surface-2',
        className,
      )}
      style={{ borderRadius: mm(radius) }}
    >
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ borderRadius: mm(radius) }}
        aria-hidden
      >
        <Guilloche className="size-full text-brand-ink opacity-[0.05] dark:opacity-[0.07]" />
      </div>
      <div
        className="pointer-events-none absolute border border-border"
        style={{ inset: mm(inset), borderRadius: mm(Math.max(0.6, radius - inset)) }}
        aria-hidden
      />
      {children}
    </div>
  );
}

/**
 * The machine-readable zone as a fixed character grid: every character sits in a cell of the OCR-B pitch
 * (2.54 mm, 10 characters per inch), so a 44- or 30-character line spans exactly its printed width whatever the
 * monospace font the browser picks, and can never wrap.
 */
export const PITCH = 2.54;
export function MrzLines({
  mm,
  lines,
  x,
  top,
  lineHeight,
  gap,
  fontMm,
  dim,
}: {
  mm: Mm;
  lines: string[];
  x: number;
  top: number;
  lineHeight: number;
  gap: number;
  fontMm: number;
  dim?: boolean;
}) {
  return (
    <div aria-hidden className={cn('font-mono font-semibold', dim ? 'text-ink-subtle' : 'text-ink')}>
      {lines.map((line, i) => (
        <div
          key={i}
          data-mrz-line={i + 1}
          style={{
            ...box(mm, x, top + i * (lineHeight + gap), line.length * PITCH, lineHeight),
            display: 'grid',
            gridTemplateColumns: `repeat(${line.length}, minmax(0, 1fr))`,
            alignItems: 'center',
            fontSize: mm(fontMm),
            lineHeight: 1,
          }}
        >
          {[...line].map((c, j) => (
            <span key={j} className="text-center">
              {c}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** The photo place: a dashed frame while there is no name, then a quiet silhouette with the initials (never a face). */
export function Portrait({ initials, fontMm, mm }: { initials: string; fontMm: number; mm: Mm }) {
  return (
    <div
      className={cn(
        'grid size-full place-items-center overflow-hidden rounded-[0.4em] border bg-surface-2 dark:bg-surface-3',
        initials ? 'border-border-strong' : 'border-dashed border-border-strong',
      )}
      style={{ fontSize: mm(fontMm) }}
      aria-hidden
    >
      <svg viewBox="0 0 32 40" className="size-full text-ink-subtle">
        <circle cx="16" cy="15" r="7" fill="currentColor" opacity={initials ? 0.2 : 0.1} />
        <path
          d="M3 40c1.5-8.5 7-12.5 13-12.5S27.5 31.5 29 40z"
          fill="currentColor"
          opacity={initials ? 0.2 : 0.1}
        />
        <text
          x="16"
          y="17.6"
          textAnchor="middle"
          fontSize={initials ? 6.4 : 3.2}
          fontWeight="700"
          className={cn('font-mono', initials ? 'fill-brand-ink' : 'fill-ink-muted')}
          letterSpacing="0.6"
        >
          {initials || DOC.photo.en}
        </text>
      </svg>
    </div>
  );
}

/** The relationship to the account holder, inked on like an office stamp over the portrait's corner. */
export function Stamp({
  mm,
  at,
  relation,
  fontMm,
}: {
  mm: Mm;
  at: [number, number, number, number];
  relation: string;
  fontMm: number;
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute grid place-items-center rounded-[0.35em] border-2 border-double border-brand-ink/70 bg-card/80 text-center text-brand-ink dark:bg-surface-2/80"
      style={{ ...box(mm, ...at), fontSize: mm(fontMm), transform: 'rotate(-7deg)' }}
    >
      <span className="block leading-[1.1]">
        <span className="block text-[0.55em] font-semibold tracking-[0.08em] uppercase">
          {DOC.relationshipShort.en}
        </span>
        <span className="block font-mono font-bold tracking-[0.12em] uppercase">{relation}</span>
      </span>
    </div>
  );
}

/** A small annotation chip next to a value (age category, validity). Not printed on real documents. */
export function Chip({
  tone,
  children,
  className,
}: {
  tone: 'info' | 'success' | 'warning' | 'danger';
  children: ReactNode;
  /** Size: by default 0.6 of the value it annotates, never larger. */
  className?: string;
}) {
  const tones = {
    info: 'bg-info-soft text-info-ink',
    success: 'bg-success-soft text-success-ink',
    warning: 'bg-warning-soft text-warning-ink',
    danger: 'bg-danger-soft text-danger-ink',
  };
  return (
    <span
      dir="auto"
      className={cn(
        'inline-block rounded-full px-[0.6em] font-sans text-[0.6em] leading-[1.7] font-bold tracking-normal whitespace-nowrap normal-case',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
