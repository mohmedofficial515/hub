/**
 * The lab-only bar above the page: which piece, which case, signed in or guest, and a way to open a closed window
 * again. It is not part of the site, so it is drawn plainly and stays usable while a dialog is open.
 */
import { RotateCcw } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';

export const PIECES = ['leave', 'save', 'checking', 'changes', 'gone', 'account', 'banner'] as const;
export type Piece = (typeof PIECES)[number];

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="text-ink-muted shrink-0 text-xs font-bold">{label}</span>
      <div role="radiogroup" aria-label={label} className="no-scrollbar bg-surface-3 flex min-w-0 gap-1 overflow-x-auto rounded-lg p-1">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className={cn(
                'focus-visible:ring-secondary/40 min-h-9 shrink-0 cursor-pointer rounded-md px-3 text-xs font-bold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:outline-none',
                active ? 'bg-card text-brand-ink shadow-xs' : 'text-ink-muted hover:text-ink',
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface StoryboardProps {
  piece: Piece;
  onPiece: (piece: Piece) => void;
  cases: Array<{ value: string; label: string }>;
  caseValue: string;
  onCase: (value: string) => void;
  guest: boolean;
  onGuest: (guest: boolean) => void;
  showAccount: boolean;
  onReplay?: () => void;
}

export function Storyboard({ piece, onPiece, cases, caseValue, onCase, guest, onGuest, showAccount, onReplay }: StoryboardProps) {
  const t = useT(messages).board;
  return (
    <div data-storyboard className="border-border bg-card relative z-[60] border-b">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-2.5 px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="bg-brand text-brand-foreground rounded-md px-2 py-0.5 text-2xs font-bold tracking-wide uppercase">{t.label}</span>
          <span className="text-brand-ink text-sm font-bold">{t.concept}</span>
        </div>
        <div role="tablist" aria-label={t.pieceLabel} className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
          {PIECES.map((value, index) => {
            const active = value === piece;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onPiece(value)}
                className={cn(
                  'focus-visible:ring-secondary/40 flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3 text-xs font-bold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:outline-none',
                  active ? 'border-secondary bg-secondary text-white' : 'border-border text-ink hover:border-border-strong',
                )}
              >
                <span
                  className={cn(
                    'flex size-5 items-center justify-center rounded-full text-2xs tabular-nums',
                    active ? 'text-secondary bg-white' : 'bg-surface-3 text-ink-muted',
                  )}
                >
                  {index + 1}
                </span>
                {t.pieces[value]}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {cases.length > 0 && <Segmented label={t.scenarioLabel} options={cases} value={caseValue} onChange={onCase} />}
          {showAccount && (
            <Segmented
              label={t.accountLabel}
              options={[
                { value: 'in', label: t.signedIn },
                { value: 'guest', label: t.guest },
              ]}
              value={guest ? 'guest' : 'in'}
              onChange={(value) => onGuest(value === 'guest')}
            />
          )}
          {onReplay && (
            <button
              type="button"
              onClick={onReplay}
              className="text-secondary focus-visible:ring-secondary/40 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-bold hover:underline focus-visible:ring-2 focus-visible:outline-none"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              {t.replay}
            </button>
          )}
        </div>
        <p className="text-ink-muted text-xs leading-relaxed">
          {t.captions[piece]} <span className="text-ink-subtle">{t.reuses}</span>{' '}
          <bdi dir="ltr" className="text-ink font-mono text-[11px]">
            {t.reuse[piece]}
          </bdi>
        </p>
      </div>
    </div>
  );
}
