import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import { fmtDate, GUIDE_CATEGORIES, GUIDES, type GuideCategory } from '@lab/mocks/seo';
import { focusRing } from '@lab/ui/seo-chrome';
import { fill, type Messages } from '../i18n';

export function Hub({ t, scenario, onOpen }: { t: Messages; scenario: string; onOpen: () => void }) {
  const locale = useLocale();
  const [cat, setCat] = useState<GuideCategory | 'all'>('all');
  const [q, setQ] = useState('');
  const all = scenario === 'empty' ? [] : GUIDES;
  const h = t.hub;
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return all.filter((g) => (cat === 'all' || g.category === cat) && (!needle || (g.title[locale] + ' ' + g.summary[locale]).toLowerCase().includes(needle)));
  }, [all, cat, q, locale]);
  const groups = GUIDE_CATEGORIES.map((c) => ({ c, items: rows.filter((g) => g.category === c.id) })).filter((g) => g.items.length);
  const featured = rows.find((g) => g.featured && cat === 'all' && !q);

  if (all.length === 0) {
    return (
      <div className="mx-auto mt-10 max-w-xl rounded-[22px] border border-dashed border-(--border-strong) p-8 text-center">
        <h1 className="text-2xl font-bold text-(--brand-ink)">{h.emptyTitle}</h1>
        <p className="mt-2 text-base text-(--ink-muted)">{h.emptyBody}</p>
        <a href="#top" className={cn('mt-5 inline-flex min-h-11 items-center rounded-lg bg-(--action) px-6 font-bold text-(--action-foreground) hover:bg-(--action-hover)', focusRing)}>{h.emptyCta}</a>
      </div>
    );
  }

  return (
    <div className="mt-4 lg:mt-8">
      <header className="max-w-3xl">
        <h1 className="text-[1.875rem] leading-[1.3] font-bold text-(--brand-ink) sm:text-4xl lg:text-[2.5rem]">{h.title}</h1>
        <p className="mt-3 text-lg leading-relaxed text-(--ink-muted)">{h.lead}</p>
      </header>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <aside className="min-w-0 lg:sticky lg:top-4 lg:self-start">
          <div role="search" className="relative">
            <label htmlFor="hub-q" className="sr-only">{h.search}</label>
            <Search aria-hidden className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-(--ink-muted)" />
            <input
              id="hub-q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={h.placeholder}
              className={cn('min-h-11 w-full rounded-lg border border-(--border-strong) bg-(--card) ps-10 pe-3 text-base text-(--ink) placeholder:text-(--ink-muted)', focusRing)}
            />
          </div>
          <nav aria-label={h.categories} className="mt-4">
            <ul className="flex gap-2 overflow-x-auto pb-1 lg:block lg:space-y-0.5 lg:overflow-visible lg:pb-0">
              {[{ id: 'all' as const, label: h.all }, ...GUIDE_CATEGORIES.map((c) => ({ id: c.id, label: c.label[locale] }))].map((c) => {
                const n = c.id === 'all' ? all.length : all.filter((g) => g.category === c.id).length;
                const on = cat === c.id;
                return (
                  <li key={c.id} className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setCat(c.id)}
                      className={cn('flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 text-start text-base whitespace-nowrap', on ? 'bg-(--surface-3) font-bold text-(--brand-ink)' : 'text-(--ink-muted) hover:bg-(--surface-2) hover:text-(--ink)', focusRing)}
                    >
                      {c.label}
                      <span className="text-sm tabular-nums">{n}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0" aria-live="polite">
          {rows.length === 0 ? (
            <div className="rounded-[18px] border border-dashed border-(--border-strong) p-8 text-center">
              <p className="text-lg font-bold text-(--brand-ink)">{h.noResultsTitle}</p>
              <p className="mt-1 text-base text-(--ink-muted)">{h.noResultsBody}</p>
              <button type="button" onClick={() => { setQ(''); setCat('all'); }} className={cn('mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-(--border-strong) px-4 text-sm font-bold text-(--ink)', focusRing)}>
                <X aria-hidden className="size-4" />
                {h.clear}
              </button>
            </div>
          ) : (
            <>
              <p className="sr-only">{fill(h.count, { n: rows.length })}</p>
              {featured && (
                <a href="#featured" onClick={(e) => { e.preventDefault(); onOpen(); }} className={cn('mb-10 block rounded-[22px] bg-(--surface-brand) p-6 text-(--on-brand) sm:p-8', focusRing, 'focus-visible:outline-(--ring)')}>
                  <span className="text-sm font-bold text-(--highlight)">{h.featured}</span>
                  <span className="mt-2 block max-w-2xl text-2xl leading-snug font-bold text-balance sm:text-3xl">{featured.title[locale]}</span>
                  <span className="mt-2 block max-w-xl text-base text-(--on-brand-muted)">{featured.summary[locale]}</span>
                  <span className="mt-4 block text-sm text-(--on-brand-muted)">{fill(t.article.read, { n: featured.readMin })}</span>
                </a>
              )}
              <div className="space-y-10">
                {groups.map(({ c, items }) => (
                  <section key={c.id} aria-labelledby={`g-${c.id}`}>
                    <h2 id={`g-${c.id}`} className="mb-1 text-xl font-bold text-(--brand-ink)">{c.label[locale]}</h2>
                    <ul className="divide-y divide-(--line) border-y border-(--line)">
                      {items.map((g) => (
                        <li key={g.slug}>
                          <a href={`#${g.slug}`} onClick={(e) => { e.preventDefault(); onOpen(); }} className={cn('group flex flex-col gap-1 py-4 hover:bg-(--surface-2) sm:px-3', focusRing)}>
                            <span className="flex items-center gap-2 text-xs font-bold text-(--ink-muted)">
                              <span className="rounded-md border border-(--line) px-1.5 py-0.5">{g.kind === 'guide' ? h.guide : h.question}</span>
                              <span className="font-normal">{fill(h.updated, { date: fmtDate(g.updatedAt, locale) })}</span>
                            </span>
                            <span className="text-lg leading-snug font-bold text-(--brand-ink) group-hover:underline">{g.title[locale]}</span>
                            <span className="max-w-[65ch] text-base text-(--ink-muted)">{g.summary[locale]}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
