import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import { fmtDate, GUIDE_CATEGORIES, GUIDES, type GuideCategory } from '@lab/mocks/seo';
import { focusRing } from '@lab/ui/seo-chrome';
import { fill, type Messages } from '../i18n';

/** Question-first index: the search box is the hero, topics are big tiles that filter, results are one-line answers. */
export function Hub({ t, scenario, onOpen, crumbs }: { t: Messages; scenario: string; onOpen: () => void; crumbs: React.ReactNode }) {
  const locale = useLocale();
  const h = t.hub;
  const [cat, setCat] = useState<GuideCategory | null>(null);
  const [q, setQ] = useState('');
  const all = scenario === 'empty' ? [] : GUIDES;
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return all.filter((g) => (!cat || g.category === cat) && (!n || (g.title[locale] + ' ' + g.summary[locale]).toLowerCase().includes(n)));
  }, [all, cat, q, locale]);
  const popular = all.slice(0, 3);

  if (all.length === 0) {
    return (
      <div className="mx-auto mt-12 max-w-xl rounded-[22px] border border-dashed border-(--border-strong) p-8 text-center">
        <h1 className="text-2xl font-bold text-(--brand-ink)">{h.emptyTitle}</h1>
        <p className="mt-2 text-base text-(--ink-muted)">{h.emptyBody}</p>
        <a href="#top" className={cn('mt-5 inline-flex min-h-11 items-center rounded-lg bg-(--action) px-6 font-bold text-(--action-foreground) hover:bg-(--action-hover)', focusRing)}>{h.emptyCta}</a>
      </div>
    );
  }
  return (
    <>
      <div className="bg-(--surface-brand) text-(--on-brand)">
        <div className="mx-auto w-full max-w-[80rem] px-4 pt-2 pb-10 sm:px-6 sm:pb-14 lg:px-8">
          {crumbs}
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mt-6 text-[1.875rem] leading-[1.3] font-bold text-balance sm:text-5xl sm:leading-[1.2]">{h.title}</h1>
            <p className="mx-auto mt-3 max-w-xl text-base text-(--on-brand-muted) sm:text-lg">{h.lead}</p>
            <div role="search" className="relative mx-auto mt-6 max-w-xl">
              <label htmlFor="hub-q" className="sr-only">{h.search}</label>
              <Search aria-hidden className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-(--ink-muted)" />
              <input
                id="hub-q"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={h.placeholder}
                className="min-h-14 w-full rounded-xl border border-(--line-on-brand) bg-(--card) ps-12 pe-4 text-lg text-(--ink) outline-none placeholder:text-(--ink-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--on-brand)"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[80rem] px-4 py-10 sm:px-6 lg:px-8">
        <section aria-labelledby="topics">
          <h2 id="topics" className="mb-3 text-sm font-bold text-(--ink-muted)">{h.topics}</h2>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            {GUIDE_CATEGORIES.map((c) => {
              const n = all.filter((g) => g.category === c.id).length;
              const on = cat === c.id;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setCat(on ? null : c.id)}
                    className={cn('flex min-h-24 w-full flex-col items-start justify-between rounded-[18px] border p-4 text-start', on ? 'border-(--brand-ink) bg-(--brand-ink) text-(--brand-foreground)' : 'border-(--line) bg-(--surface-2) text-(--brand-ink) hover:bg-(--surface-3)', focusRing)}
                  >
                    <span className="text-base leading-snug font-bold">{c.label[locale]}</span>
                    <span className={cn('text-sm tabular-nums', on ? 'text-(--brand-foreground)' : 'text-(--ink-muted)')}>{n}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {!cat && !q && (
          <section aria-labelledby="popular" className="mt-10">
            <h2 id="popular" className="mb-3 text-sm font-bold text-(--ink-muted)">{h.popular}</h2>
            <ol className="grid gap-3 md:grid-cols-3">
              {popular.map((g, i) => (
                <li key={g.slug}>
                  <a href={`#${g.slug}`} onClick={(e) => { e.preventDefault(); onOpen(); }} className={cn('flex h-full gap-3 rounded-[18px] border border-(--line) p-4 hover:bg-(--surface-2)', focusRing)}>
                    <span aria-hidden className="text-2xl leading-none font-bold text-(--action-text) tabular-nums">{i + 1}</span>
                    <span className="text-base leading-snug font-bold text-(--brand-ink)">{g.title[locale]}</span>
                  </a>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section aria-labelledby="results" className="mt-10" aria-live="polite">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <h2 id="results" className="text-xl font-bold text-(--brand-ink)">{cat ? GUIDE_CATEGORIES.find((c) => c.id === cat)!.label[locale] : h.results}</h2>
            <p className="text-sm text-(--ink-muted)">{fill(h.count, { n: rows.length })}</p>
          </div>
          {rows.length === 0 ? (
            <div className="rounded-[18px] border border-dashed border-(--border-strong) p-8 text-center">
              <p className="text-lg font-bold text-(--brand-ink)">{h.noResultsTitle}</p>
              <p className="mt-1 text-base text-(--ink-muted)">{h.noResultsBody}</p>
              <button type="button" onClick={() => { setQ(''); setCat(null); }} className={cn('mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-(--border-strong) px-4 text-sm font-bold text-(--ink)', focusRing)}>
                <X aria-hidden className="size-4" />
                {h.clear}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-(--line) border-y border-(--line)">
              {rows.map((g) => (
                <li key={g.slug}>
                  <a href={`#${g.slug}`} onClick={(e) => { e.preventDefault(); onOpen(); }} className={cn('group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4', focusRing)}>
                    <span className="min-w-0">
                      <span className="block text-lg leading-snug font-bold text-(--brand-ink) group-hover:underline">{g.title[locale]}</span>
                      <span className="mt-1 block max-w-[65ch] text-base text-(--ink-muted)">{g.summary[locale]}</span>
                      <span className="mt-1 flex flex-wrap gap-x-3 text-xs text-(--ink-muted)">
                        <span className="font-bold">{g.kind === 'guide' ? h.guide : h.question}</span>
                        <span>{GUIDE_CATEGORIES.find((c) => c.id === g.category)!.label[locale]}</span>
                        <span>{fill(h.updated, { date: fmtDate(g.updatedAt, locale) })}</span>
                      </span>
                    </span>
                    <ArrowRight aria-hidden className="size-5 text-(--ink-muted) transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 motion-reduce:transition-none" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
