import { cn } from '@lab/utils';

export type ArtFocus = 'names' | 'number' | 'mrz';

/**
 * A tiny drawing of a passport photo page that lights up where the asked-for fact is printed.
 * Always left-to-right: a passport is printed that way whatever the page language.
 */
export function PassportArt({ focus, className }: { focus: ArtFocus; className?: string }) {
  const on = (f: ArtFocus) => focus === f;
  const bar = (active: boolean, w: string) => (
    <span className={cn('block h-1.5 rounded-full', w, active ? 'bg-action' : 'bg-border-strong/70')} />
  );
  return (
    <div
      dir="ltr"
      aria-hidden
      className={cn('relative flex w-36 shrink-0 flex-col gap-1.5 rounded-lg border border-border bg-background p-2 shadow-xs', className)}
    >
      <div className="flex gap-2">
        <span className="grid h-11 w-9 shrink-0 place-items-end overflow-hidden rounded-[4px] bg-surface-3">
          <svg viewBox="0 0 24 24" className="size-8 text-ink-subtle">
            <circle cx="12" cy="9" r="4.5" fill="currentColor" />
            <path d="M3 24c0-5 4-8.5 9-8.5s9 3.5 9 8.5z" fill="currentColor" />
          </svg>
        </span>
        <span className="flex flex-1 flex-col gap-1 pt-0.5">
          <span className={cn('flex items-center justify-between gap-1 rounded px-0.5', on('number') && 'ring-2 ring-action/40')}>
            {bar(false, 'w-5')}
            {bar(on('number'), 'w-8')}
          </span>
          <span className={cn('flex flex-col gap-1 rounded px-0.5 py-0.5', on('names') && 'ring-2 ring-action/40')}>
            {bar(on('names'), 'w-14')}
            {bar(on('names'), 'w-11')}
          </span>
          {bar(false, 'w-9')}
          <span className={cn('rounded px-0.5', on('number') && 'ring-2 ring-action/40')}>{bar(on('number'), 'w-7')}</span>
        </span>
      </div>
      <span
        className={cn(
          'block rounded px-1 py-0.5 font-mono text-[6.5px] leading-[1.35] tracking-tight break-all',
          on('mrz') ? 'bg-action-soft text-action-ink ring-2 ring-action/40' : 'text-ink-subtle',
        )}
      >
        P&lt;EGYHASSAN&lt;&lt;OMAR&lt;&lt;&lt;&lt;&lt;
        <br />
        A123456780EGY880312&lt;&lt;
      </span>
    </div>
  );
}
