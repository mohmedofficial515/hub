import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import type { TravellerValues } from '../../kit';

export type FieldKey = keyof TravellerValues;

/** False inside the phone sheet and the full-screen viewer: there the whole document is one "view larger" target. */
export const DocInteractive = createContext(true);

/**
 * `both`: the caption is printed "English / العربية", as on the real page (the desktop pane). `local`: only the page
 * language, half as long, so the small phone sheet and the viewer can print captions large enough to read.
 */
export const DocCaptions = createContext<'both' | 'local'>('both');

/**
 * Smallest caption / value size in px, whatever the document's scale (set by the frame as `--doc-cap-min` and
 * `--doc-val-min`): 10 / 11 px in the desktop pane, 12 / 14 px in the viewer.
 */
const capSize = (mmSize: string) => `max(var(--doc-cap-min, 10px), ${mmSize})`;
const valSize = (mmSize: string) => `max(var(--doc-val-min, 11px), ${mmSize})`;
export { capSize, valSize };

/**
 * Both documents are laid out in millimetres, exactly as the physical object: `mm(n)` turns a length on the
 * document into container-query width units of the document itself, so the whole page scales as one piece and the
 * aspect ratio never changes.
 */
export type Mm = (n: number) => string;
export const mmOf = (widthMm: number): Mm => (n) => `${((n / widthMm) * 100).toFixed(4)}cqw`;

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
  const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
  return `${String(d).padStart(2, '0')} ${month.toUpperCase().slice(0, 3)} ${y}`;
}

export const maskNumber = (n: string) => (n.length <= 4 ? n : `${'•'.repeat(n.length - 4)}${n.slice(-4)}`);

/** An empty value: a calm dashed rule, never a shimmer. */
export function Blank({ w }: { w: string }) {
  return <span className="inline-block border-b border-dashed border-border-strong align-middle" style={{ width: w, height: '0.7em' }} aria-hidden />;
}

/**
 * A printed value. v7 faded each new value in with a keyed AnimatePresence; that swapped DOM nodes whenever focus moved
 * (the number unmasks on focus), and a node removed while focus is in flight makes Radix's focus trap pull focus back
 * to the dialog. So the value is updated in place: no remount, no exit node (`k` stays for the call sites).
 */
export function Live({ children, className }: { k: string; children: ReactNode; className?: string }) {
  return <span className={cn('block min-w-0 truncate', className)}>{children}</span>;
}

interface DocFieldProps {
  mm: Mm;
  at: [x: number, y: number, w: number, h: number];
  field: FieldKey;
  caption: { en: string; ar: string };
  /** Caption and value sizes in mm on the document. */
  sizes: { caption: number; value: number };
  active: FieldKey | null;
  onJump: (field: FieldKey) => void;
  /** Kept for the call sites; the button is named by its visible caption and value. */
  label?: string;
  children: ReactNode;
}

/**
 * One printed field: the bilingual caption (English / Arabic, as on real data pages) over the value. The whole
 * field is a button that jumps to its form control; the field being typed in is lit.
 */
export function DocField({ mm, at, field, caption, sizes, active, onJump, children }: DocFieldProps) {
  const interactive = useContext(DocInteractive);
  const captions = useContext(DocCaptions);
  const locale = useLocale();
  const Tag = interactive ? 'button' : 'div';
  const on = active === field;
  return (
    <Tag
      // No aria-label: the button is named by what it shows ("Surname / اسم العائلة ABDELRAHMAN"), so the name starts
      // with the visible caption (axe label-content-name-mismatch) and says the value too.
      {...(interactive ? { type: 'button' as const, onClick: () => onJump(field), tabIndex: -1 } : {})}
      data-doc-field={field}
      data-active={on || undefined}
      style={{ ...box(mm, ...at), paddingInline: mm(0.8), marginInline: mm(-0.8), boxSizing: 'content-box' }}
      className={cn(
        'flex flex-col justify-center rounded-[0.35em] text-start transition-[background-color,box-shadow] duration-150 outline-none',
        interactive && 'cursor-pointer hover:bg-surface-2 dark:hover:bg-surface-3',
        // The line being edited: a soft wash and a hairline ring, so it reads as "here" without shouting.
        on && 'bg-action-soft shadow-[inset_0_0_0_1px_var(--color-action)] hover:bg-action-soft',
      )}
    >
      <span className="block truncate leading-[1.15] font-medium text-ink-muted" style={{ fontSize: capSize(mm(sizes.caption)) }}>
        {captions === 'local' ? (
          <span lang={locale}>{locale === 'ar' ? caption.ar : caption.en}</span>
        ) : (
          <>
            {caption.en} / <span lang="ar">{caption.ar}</span>
          </>
        )}
      </span>
      <span className="block w-full leading-[1.25] font-semibold text-brand-ink" style={{ fontSize: valSize(mm(sizes.value)) }}>
        {children}
      </span>
    </Tag>
  );
}

/**
 * The machine-readable zone as a fixed character grid: every character sits in a cell of the OCR-B pitch
 * (2.54 mm, 10 characters per inch), so a 44- or 30-character line spans exactly its printed width whatever the
 * monospace font the browser picks, and can never wrap.
 */
export function MrzLines({ mm, lines, x, top, lineHeight, gap, fontMm, dim }: { mm: Mm; lines: string[]; x: number; top: number; lineHeight: number; gap: number; fontMm: number; dim?: boolean }) {
  const PITCH = 2.54;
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

export function Portrait({ initials, photoLabel, fontMm, mm }: { initials: string; photoLabel: string; fontMm: number; mm: Mm }) {
  return (
    <div
      className={cn('grid size-full place-items-center overflow-hidden rounded-[0.4em] border bg-surface-2 dark:bg-surface-3', initials ? 'border-border-strong' : 'border-dashed border-border-strong')}
      style={{ fontSize: mm(fontMm) }}
    >
      {initials ? (
        <svg viewBox="0 0 32 40" className="size-full text-ink-subtle" aria-hidden>
          {/* A quiet silhouette with the initials, never a real face. */}
          <circle cx="16" cy="15" r="7" fill="currentColor" opacity="0.18" />
          <path d="M3 40c1.5-8.5 7-12.5 13-12.5S27.5 31.5 29 40z" fill="currentColor" opacity="0.18" />
          <text x="16" y="17.6" textAnchor="middle" fontSize="6.4" fontWeight="700" className="fill-brand-ink font-mono" letterSpacing="0.6">
            {initials}
          </text>
        </svg>
      ) : (
        <span className="font-semibold text-ink-muted">{photoLabel}</span>
      )}
    </div>
  );
}
