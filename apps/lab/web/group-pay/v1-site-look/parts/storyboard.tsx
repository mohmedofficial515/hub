/**
 * The owner's walk-through: a compact bar choosing the piece (1–9, the order people meet them), its scenario and two
 * switches (gifts enabled, sandbox). The choice lives in the frame's hash (`&piece=4&s=funded&o=gifts`) so a link or
 * a screenshot can name it.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { cn } from '@lab/utils';
import { useText } from './data';

export type ScenarioKey =
  | 'hold' | 'window' | 'guest' | 'code'
  | 'ready' | 'confirmStop'
  | 'open' | 'openWindow' | 'funded' | 'expired' | 'cancelled' | 'stopped' | 'loading'
  | 'guestReady' | 'guestFresh' | 'signedIn' | 'tooMuch'
  | 'paid' | 'pending' | 'failed'
  | 'list' | 'empty' | 'detail' | 'detailFunded' | 'detailCancelled'
  | 'up' | 'down';

export const SCENARIOS: Record<number, ScenarioKey[]> = {
  1: ['hold', 'window', 'guest'],
  2: ['hold', 'window', 'code'],
  3: ['ready', 'confirmStop'],
  4: ['open', 'openWindow', 'funded', 'expired', 'cancelled', 'stopped', 'loading'],
  5: ['open', 'funded', 'expired', 'stopped'],
  6: ['guestReady', 'guestFresh', 'signedIn', 'tooMuch'],
  7: ['paid', 'pending', 'failed'],
  8: ['list', 'empty', 'detail', 'detailFunded', 'detailCancelled'],
  9: ['up', 'down'],
};

export type OptionKey = 'gifts' | 'sandbox';

/** Which switches matter on which piece. */
export const OPTIONS: Record<number, OptionKey[]> = {
  1: [],
  2: ['gifts'],
  3: [],
  4: ['sandbox'],
  5: ['sandbox'],
  6: ['gifts', 'sandbox'],
  7: ['sandbox'],
  8: ['gifts'],
  9: [],
};

export interface Story {
  piece: number;
  scenario: ScenarioKey;
  options: OptionKey[];
  replay: number;
}

const PIECES = 9;

function readHash(): Story {
  const query = new URLSearchParams(location.hash.split('?')[1] ?? '');
  const piece = Math.min(PIECES, Math.max(1, Number(query.get('piece')) || 1));
  const list = SCENARIOS[piece];
  const wanted = query.get('s') as ScenarioKey | null;
  const scenario = wanted && list.includes(wanted) ? wanted : list[0];
  const options = (query.get('o') ?? '').split(',').filter((o): o is OptionKey => o === 'gifts' || o === 'sandbox');
  return { piece, scenario, options, replay: 0 };
}

function writeHash(story: Story) {
  const [path, raw = ''] = location.hash.split('?');
  const query = new URLSearchParams(raw);
  query.set('piece', String(story.piece));
  query.set('s', story.scenario);
  if (story.options.length) query.set('o', story.options.join(','));
  else query.delete('o');
  // replaceState: no hashchange, so the frame does not re-mount the version.
  history.replaceState(null, '', `${path}?${query.toString()}`);
}

export function useStory() {
  const [story, setStory] = useState<Story>(readHash);
  const update = useCallback((patch: Partial<Story>) => {
    setStory((prev) => {
      const next = { ...prev, ...patch };
      if (patch.piece && patch.piece !== prev.piece) next.scenario = SCENARIOS[patch.piece][0];
      next.replay = prev.replay + 1;
      writeHash(next);
      return next;
    });
  }, []);
  return [story, update] as const;
}

const CHIP =
  'inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-bold whitespace-nowrap transition-colors outline-none focus-visible:ring-4 focus-visible:ring-secondary/40';

const NOTE_KEYS = ['checkout', 'create', 'share', 'public', 'phone', 'contribute', 'thanks', 'owner', 'price'] as const;

export function StoryBar({ story, update, onHeight }: { story: Story; update: (patch: Partial<Story>) => void; onHeight: (px: number) => void }) {
  const { t } = useText();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(() => onHeight(node.offsetHeight));
    observer.observe(node);
    return () => observer.disconnect();
  }, [onHeight]);
  useEffect(() => {
    document.getElementById(`piece-${story.piece}`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [story.piece]);

  const scenarios = SCENARIOS[story.piece];
  const options = OPTIONS[story.piece];

  return (
    <div ref={ref} className="border-border bg-card/95 sticky top-0 z-[60] border-b backdrop-blur-md">
      <div className="container mx-auto flex flex-col gap-2 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <p className="text-brand-ink hidden shrink-0 text-xs font-bold lg:block">{t.sb.concept}</p>
          <div role="tablist" aria-label={t.sb.piecesLabel} className="no-scrollbar flex min-w-0 flex-1 gap-1.5 overflow-x-auto">
            {t.sb.pieces.map((label, index) => {
              const piece = index + 1;
              const active = piece === story.piece;
              return (
                <button
                  key={label}
                  id={`piece-${piece}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => update({ piece })}
                  className={cn(CHIP, active ? 'bg-brand text-brand-foreground' : 'border-border text-ink hover:bg-surface-2 border')}
                >
                  <span className={cn('flex size-5 items-center justify-center rounded-full text-[11px]', active ? 'bg-white/20' : 'bg-surface-3')}>
                    {piece}
                  </span>
                  {label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => update({})}
            title={t.sb.replay}
            aria-label={t.sb.replay}
            className="border-border text-ink hover:bg-surface-2 focus-visible:ring-secondary/40 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border outline-none focus-visible:ring-4"
          >
            <RotateCcw className="size-4 rtl:-scale-x-100" aria-hidden />
          </button>
        </div>
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
          <span className="text-ink-muted shrink-0 text-xs font-semibold">{t.sb.scenario}:</span>
          <div role="radiogroup" aria-label={t.sb.scenario} className="flex gap-1.5">
            {scenarios.map((key) => {
              const active = key === story.scenario;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => update({ scenario: key })}
                  className={cn(CHIP, active ? 'bg-secondary text-white' : 'bg-surface-3 text-ink hover:bg-surface-2')}
                >
                  {t.sb.s[key]}
                </button>
              );
            })}
          </div>
          {options.length > 0 && (
            <>
              <span className="text-ink-muted ms-2 shrink-0 text-xs font-semibold">{t.sb.add}:</span>
              {options.map((key) => {
                const on = story.options.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => update({ options: on ? story.options.filter((o) => o !== key) : [...story.options, key] })}
                    className={cn(
                      CHIP,
                      'border',
                      on ? 'border-secondary bg-secondary/10 text-secondary' : 'border-border text-ink hover:bg-surface-2',
                    )}
                  >
                    {on ? '✓ ' : '+ '}
                    {t.sb.s[key]}
                  </button>
                );
              })}
            </>
          )}
        </div>
        <p className="text-ink-muted text-xs leading-relaxed font-medium">{t.sb.notes[NOTE_KEYS[story.piece - 1]]}</p>
      </div>
    </div>
  );
}
