import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';

export const PIECES = ['leave', 'save', 'checking', 'changes', 'gone', 'account', 'banner'] as const;
export type Piece = (typeof PIECES)[number];

/** Read the starting state from the frame's hash query (`#/…?piece=changes&change=brand`), for review links. */
export function hashParam(name: string): string | null {
  const query = new URLSearchParams(window.location.hash.split('?')[1] ?? '');
  return query.get(name);
}

export interface ToggleGroup {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}

/** Lab chrome, not part of the site: the piece switcher, its scenarios and a one-line note. */
export function Storyboard({ piece, onPiece, groups }: { piece: Piece; onPiece: (piece: Piece) => void; groups: ToggleGroup[] }) {
  const t = useT(messages);
  const locale = useLocale();
  const index = PIECES.indexOf(piece);
  const Prev = locale === 'ar' ? ChevronRight : ChevronLeft;
  const Next = locale === 'ar' ? ChevronLeft : ChevronRight;
  const arrow =
    'flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border bg-card text-ink transition hover:bg-surface-2 disabled:cursor-default disabled:opacity-40 focus-visible:ring-4 focus-visible:ring-secondary/30 focus-visible:outline-none';

  return (
    <div className="border-b border-border bg-surface-2 text-foreground">
      <div className="container mx-auto space-y-2.5 px-4 py-3">
        <div className="flex items-center gap-2">
          <p className="hidden shrink-0 text-xs font-bold text-ink-muted md:block">{t.board.label}</p>
          <button type="button" className={arrow} disabled={index === 0} onClick={() => onPiece(PIECES[index - 1])} aria-label={t.board.prev}>
            <Prev className="size-4" aria-hidden />
          </button>
          <div role="tablist" className="no-scrollbar flex min-w-0 flex-1 gap-1 overflow-x-auto rounded-md border border-border/90 bg-surface-3/90 p-1">
            {PIECES.map((value, i) => {
              const active = value === piece;
              return (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onPiece(value)}
                  className={cn(
                    'flex shrink-0 cursor-pointer items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-secondary/40 focus-visible:outline-none',
                    active ? 'bg-card text-foreground shadow-xs ring-1 ring-border/80' : 'text-ink-muted hover:text-foreground',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-5 items-center justify-center rounded-full text-2xs tabular-nums',
                      active ? 'bg-secondary text-white' : 'bg-border/80 text-ink-muted',
                    )}
                  >
                    {i + 1}
                  </span>
                  {t.board.pieces[value]}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className={arrow}
            disabled={index === PIECES.length - 1}
            onClick={() => onPiece(PIECES[index + 1])}
            aria-label={t.board.next}
          >
            <Next className="size-4" aria-hidden />
          </button>
        </div>
        {groups.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {groups.map((group) => (
              <div key={group.label} role="radiogroup" aria-label={group.label} className="flex max-w-full items-center gap-2">
                <span className="shrink-0 text-2xs font-bold text-ink-muted">{group.label}</span>
                <div className="no-scrollbar flex min-w-0 gap-1 overflow-x-auto">
                  {group.options.map((option) => {
                    const active = option.value === group.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => group.onChange(option.value)}
                        className={cn(
                          'shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-secondary/40 focus-visible:outline-none',
                          active
                            ? 'border-secondary bg-secondary/10 text-secondary dark:text-action-ink'
                            : 'border-border bg-card text-ink hover:border-border-strong',
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="max-w-4xl text-xs leading-relaxed text-ink-muted">{t.board.notes[piece]}</p>
      </div>
    </div>
  );
}
