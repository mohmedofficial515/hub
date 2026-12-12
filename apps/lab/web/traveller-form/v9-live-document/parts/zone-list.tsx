import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight, CircleAlert, CircleCheck, ClipboardPaste } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { DOC, messages } from '../i18n';
import type { Side, ZoneKey } from './doc-bits';

interface Props {
  order: { key: ZoneKey; side: Side }[];
  captionOf: (key: ZoneKey) => keyof typeof DOC;
  /** The value as words ('' when empty) and as printed (Latin), and the note a date carries. */
  text: (key: ZoneKey) => string;
  printed: (key: ZoneKey) => ReactNode;
  note: (key: ZoneKey) => ReactNode;
  error: (key: ZoneKey) => string | undefined;
  optional: (key: ZoneKey) => boolean;
  /** Filled for the customer, not yet confirmed: shown as "Suggested", not as done. */
  suggested: (key: ZoneKey) => boolean;
  active: ZoneKey | null;
  onOpen: (key: ZoneKey) => void;
}

/**
 * Phones: the document's lines as large rows, in the document's order (face, then back). Each row shows the caption
 * in the page language, the value as it will print (or "Empty"), and its state; it opens the line in the editor.
 * Its accessible name says all three.
 */
export function ZoneList({ order, captionOf, text, printed, note, error, optional, suggested, active, onOpen }: Props) {
  const t = useT(messages);
  const rtl = useLocale() === 'ar';
  const Chevron = rtl ? ChevronLeft : ChevronRight;
  const sides: Side[] = ['front', 'back'];
  return (
    <div className="space-y-4">
      {sides.map((side) => (
        <section key={side} aria-labelledby={`rows-${side}`}>
          <h3 id={`rows-${side}`} className="mb-1.5 px-1 text-xs font-bold text-ink-muted">
            {side === 'front' ? t.sheet.onFront : t.sheet.onBack}
          </h3>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {order
              .filter((o) => o.side === side)
              .map(({ key }) => {
                const c = DOC[captionOf(key)];
                const caption = rtl ? c.ar : c.en;
                const value = text(key);
                const problem = error(key);
                const empty = key === 'mrz' ? t.list.paste : optional(key) ? `${t.list.empty} · ${t.list.optional}` : t.list.empty;
                const guess = suggested(key);
                const name = [caption, value || empty, guess ? t.suggested : '', problem].filter(Boolean).join(rtl ? '، ' : ', ');
                return (
                  <li key={key}>
                    <button
                      type="button"
                      data-row={key}
                      onClick={() => onOpen(key)}
                      aria-label={name}
                      className={cn(
                        'flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-start outline-none transition-colors',
                        'hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-inset',
                        active === key && 'bg-action-soft',
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs leading-5 font-semibold text-ink-muted">{caption}</span>
                        {key === 'mrz' ? (
                          <span className="flex items-center gap-1.5 text-sm leading-6 font-semibold text-brand-ink">
                            <ClipboardPaste className="size-4 shrink-0 text-action-ink" aria-hidden />
                            {t.list.paste}
                          </span>
                        ) : value ? (
                          <span className="flex min-w-0 items-center gap-2">
                            <span dir="ltr" className="min-w-0 truncate font-mono text-[15px] leading-6 font-semibold tracking-wide text-brand-ink uppercase">
                              {printed(key)}
                            </span>
                            <span className="shrink-0 text-[15px] [&>span]:text-xs">{note(key)}</span>
                          </span>
                        ) : (
                          <span className="block text-sm leading-6 font-medium text-ink-muted">{empty}</span>
                        )}
                        {problem && <span className="block text-xs leading-5 font-semibold text-danger-ink">{problem}</span>}
                      </span>
                      {problem ? (
                        <CircleAlert className="size-5 shrink-0 text-danger-ink" aria-hidden />
                      ) : guess ? (
                        <span className="shrink-0 rounded-full bg-info-soft px-2 py-0.5 text-xs font-bold text-info-ink" aria-hidden>
                          {t.suggested}
                        </span>
                      ) : value ? (
                        <CircleCheck className="size-5 shrink-0 text-success-ink" aria-hidden />
                      ) : null}
                      <Chevron className="size-4 shrink-0 text-ink-muted" aria-hidden />
                    </button>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
