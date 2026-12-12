import { Plus, UserRound } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';

/** The account page the dialog opens over, drawn simply so the dialog is seen in its real context. */
export function AccountBackdrop({ onAdd }: { onAdd: () => void }) {
  const t = useT(messages).backdrop;
  return (
    <div className="min-h-dvh bg-surface-2 text-ink">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <span className="text-2xl font-extrabold tracking-tight text-brand-ink">{t.brand}</span>
          <span className="grid size-9 place-items-center rounded-full bg-surface-3 text-ink-muted">
            <UserRound className="size-4" aria-hidden />
          </span>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-8">
        <aside className="hidden w-60 shrink-0 rounded-2xl border border-border bg-card p-3 lg:block">
          {t.nav.map((item, i) => (
            <div
              key={item}
              className={cn('rounded-xl px-3 py-2.5 text-sm font-semibold', i === 1 ? 'bg-action-soft text-action-ink' : 'text-ink-muted')}
            >
              {item}
            </div>
          ))}
        </aside>
        <main className="min-w-0 flex-1 rounded-2xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-brand-ink">{t.title}</h1>
              <p className="mt-1 text-sm text-ink-muted">{t.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-action px-4 text-sm font-semibold text-action-foreground hover:bg-action-hover"
            >
              <Plus className="size-4" aria-hidden />
              {t.add}
            </button>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {t.people.map((p) => (
              <li key={p.name} className="flex items-center gap-3 rounded-xl border border-border p-4">
                <span className="grid size-10 place-items-center rounded-full bg-surface-3 text-sm font-bold text-ink-muted" dir="ltr">
                  {p.name.split(' ').map((w) => w[0]).join('')}
                </span>
                <span className="min-w-0">
                  <span dir="ltr" className="block truncate text-sm font-bold text-ink">
                    {p.name}
                  </span>
                  <span className="block text-xs text-ink-muted">{p.meta}</span>
                </span>
              </li>
            ))}
          </ul>
        </main>
      </div>
    </div>
  );
}
