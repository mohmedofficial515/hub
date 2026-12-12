import { UserPlus, Users } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { Flag, type TravellerValues } from '../../kit';
import { messages } from '../i18n';

/** The account page the dialog opens over (as on /account/profile), kept simple: it is dimmed behind the dialog. */
export function AccountBackdrop({ saved, onAdd }: { saved: TravellerValues[]; onAdd: () => void }) {
  const t = useT(messages);
  return (
    <div className="min-h-dvh bg-surface-2 text-ink">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <span dir="ltr" className="text-2xl font-bold tracking-tight text-brand-ink">
            goteav
          </span>
          <span className="size-9 rounded-full bg-surface-3" aria-hidden />
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav
          className="hidden rounded-2xl border border-border bg-card p-3 lg:block"
          aria-label={t.page.account}
        >
          {t.page.menu.map((item, i) => (
            <span
              key={item}
              className={cn(
                'block rounded-lg px-3 py-2.5 text-sm font-semibold',
                i === 1 ? 'bg-action-soft text-brand-ink' : 'text-ink-muted',
              )}
            >
              {item}
            </span>
          ))}
        </nav>
        <main className="rounded-2xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-brand-ink">{t.page.travellers}</h1>
              <p className="mt-1 text-sm text-ink-muted">{t.page.travellersHint}</p>
            </div>
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-action px-4 text-sm font-bold text-action-foreground transition-colors outline-none hover:bg-action-hover focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <UserPlus className="size-4" aria-hidden />
              {t.page.add}
            </button>
          </div>
          {saved.length === 0 ? (
            <div className="mt-6 grid place-items-center gap-2 rounded-xl border border-dashed border-border-strong py-12 text-sm text-ink-muted">
              <Users className="size-6 text-ink-subtle" aria-hidden />
              {t.page.empty}
            </div>
          ) : (
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {saved.map((s, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 rounded-xl border border-border bg-background p-4"
                >
                  {s.nationality && <Flag code={s.nationality} />}
                  <span
                    dir="ltr"
                    className="truncate font-mono text-sm font-semibold tracking-wider text-brand-ink"
                  >
                    {[s.title, s.givenName, s.familyName].filter(Boolean).join(' ')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </main>
      </div>
    </div>
  );
}
