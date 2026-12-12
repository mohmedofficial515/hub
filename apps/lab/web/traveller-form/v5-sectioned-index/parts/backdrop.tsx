import { CircleCheck, Plus, UserRound } from 'lucide-react';
import { cn } from '@lab/utils';
import type { Messages } from '../i18n';

interface BackdropProps {
  t: Messages['page'];
  inert: boolean;
  savedName: string | null;
  onOpen: () => void;
}

/** The account page the dialog opens over, kept plain so the dialog is judged in its real context. */
export function AccountBackdrop({ t, inert, savedName, onOpen }: BackdropProps) {
  return (
    <div className="min-h-dvh bg-surface-2 text-ink" aria-hidden={inert || undefined} inert={inert || undefined}>
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <span className="text-2xl font-black tracking-tight text-brand-ink">{t.brand}</span>
          <span className="flex items-center gap-2 text-sm font-semibold text-ink-muted">
            <span className="grid size-9 place-items-center rounded-full bg-action-soft text-action-ink">
              <UserRound className="size-4" aria-hidden />
            </span>
            {t.account}
          </span>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-[220px_1fr]">
        <nav className="hidden rounded-2xl border border-border bg-card p-2 md:block">
          {t.nav.map((item, i) => (
            <span
              key={item}
              className={cn(
                'block rounded-xl px-3 py-2.5 text-sm font-semibold',
                i === 1 ? 'bg-action-soft text-action-ink' : 'text-ink-muted',
              )}
            >
              {item}
            </span>
          ))}
        </nav>
        <main className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-border bg-card p-5">
            <div>
              <h1 className="text-xl font-bold text-brand-ink">{t.title}</h1>
              <p className="mt-1 text-sm text-ink-muted">{t.lead}</p>
            </div>
            <button
              type="button"
              onClick={onOpen}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-action px-4 text-sm font-bold text-action-foreground outline-none hover:bg-action-hover focus-visible:ring-2 focus-visible:ring-action/60 focus-visible:ring-offset-2"
            >
              <Plus className="size-4" aria-hidden />
              {t.add}
            </button>
          </div>
          {savedName && (
            <p role="status" className="flex items-center gap-2 rounded-2xl bg-success-soft p-4 text-sm font-semibold text-success-ink">
              <CircleCheck className="size-4 shrink-0" aria-hidden />
              <span dir="auto" className="font-bold">{savedName}</span> · {t.saved}
            </p>
          )}
          {[0, 1].map((i) => (
            <div key={i} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <span className="size-11 rounded-full bg-surface-3" />
              <span className="flex-1 space-y-2">
                <span className="block h-3 w-40 max-w-full rounded-full bg-surface-3" />
                <span className="block h-2.5 w-24 rounded-full bg-surface-3" />
              </span>
            </div>
          ))}
        </main>
      </div>
    </div>
  );
}
