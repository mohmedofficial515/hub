/**
 * v2-reading-room: the guide as a quiet reading room. A 68-character column with generous leading, a sticky table
 * of contents beside it that follows the reader, callouts as soft panels, and the search call to action only where the
 * article ends. The hub is a ruled index grouped by topic with a topic rail. Both views live in one page:
 * `?view=hub`, `?scenario=sparse` (a short article with no TOC, FAQ or related) and `?scenario=empty` (hub with no guides).
 */
import './tokens.css';
import { useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { articleScenario, fmtDate, GUIDE_CATEGORIES, guideBySlug, seoScenarioFromHash } from '@lab/mocks/seo';
import { Breadcrumbs, FaqList, SearchForm, SiteHeader, focusRing } from '@lab/ui/seo-chrome';
import { cn } from '@lab/utils';
import { fill, messages } from './i18n';
import { Prose } from './parts/blocks';
import { Toc, useSpy } from './parts/toc';
import { Hub } from './parts/hub';

export default function Page() {
  const scenario = seoScenarioFromHash();
  const view = new URLSearchParams(location.hash.split('?')[1] ?? '').get('view') === 'hub' ? 'hub' : 'article';
  return (
    <MotionConfig reducedMotion="user">
      <Guides key={scenario ?? 'd'} scenario={scenario === 'sparse' ? 'sparse' : scenario === 'empty' ? 'empty' : 'default'} initialView={view} />
    </MotionConfig>
  );
}

function Guides({ scenario, initialView }: { scenario: 'default' | 'sparse' | 'empty'; initialView: 'article' | 'hub' }) {
  const t = useT(messages);
  const locale = useLocale();
  const [view, setView] = useState(initialView);
  const article = useMemo(() => articleScenario(scenario === 'sparse' ? 'sparse' : 'default'), [scenario]);
  const toc = article.blocks.filter((b) => b.t === 'h2').map((b) => ({ id: (b as { id: string }).id, label: (b as { text: { ar: string; en: string } }).text[locale] }));
  const active = useSpy(toc.map((x) => x.id), view === 'article');
  const go = (v: 'article' | 'hub') => {
    setView(v);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="gv-seo min-h-dvh overflow-x-clip" id="top">
      <a href="#content" className="sr-only z-50 rounded-md bg-(--card) px-4 py-2 font-semibold text-(--brand-ink) focus:not-sr-only focus:absolute focus:start-4 focus:top-4">{t.skip}</a>
      <div className="bg-(--surface-brand) text-(--on-brand)">
        <SiteHeader t={t.header} current="guides" />
      </div>
      <main id="content" className="mx-auto w-full max-w-[80rem] px-4 pb-16 sm:px-6 lg:px-8">
        <div className="pt-2">
          <Breadcrumbs
            label={t.breadcrumbs}
            items={
              view === 'hub'
                ? [{ label: t.crumbs.home, href: '#top' }, { label: t.crumbs.guides }]
                : [{ label: t.crumbs.home, href: '#top' }, { label: t.crumbs.guides, onClick: () => go('hub') }, { label: article.title[locale] }]
            }
          />
        </div>

        {view === 'hub' ? (
          <Hub t={t} scenario={scenario} onOpen={() => go('article')} />
        ) : (
          <article className="mt-6 lg:mt-10">
            <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[15rem_minmax(0,44rem)] lg:justify-center lg:gap-12">
              {toc.length > 0 && (
                <Toc items={toc} active={active} t={t.article} cta={fill(t.article.railCta, { from: city(article.route.from, locale), to: city(article.route.to, locale) })} />
              )}
              <div className={cn('min-w-0', toc.length === 0 && 'lg:col-span-2 lg:max-w-[44rem] lg:justify-self-center')}>
            <header className="mb-8">
              <p className="text-sm font-bold text-(--action-text)">{GUIDE_CATEGORIES.find((c) => c.id === article.category)!.label[locale]}</p>
              <h1 className="mt-2 text-[1.875rem] leading-[1.35] font-bold text-balance text-(--brand-ink) sm:text-4xl lg:text-[2.5rem] lg:leading-[1.3]">{article.title[locale]}</h1>
              <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-(--ink-muted)">
                <span className="font-semibold text-(--ink)">{fill(t.article.by, { author: article.author[locale] })}</span>
                <span aria-hidden>·</span>
                <span>{fill(t.article.updated, { date: fmtDate(article.updatedAt, locale) })}</span>
                <span aria-hidden>·</span>
                <span>{fill(t.article.read, { n: article.readMin })}</span>
              </p>
            </header>

                <Prose blocks={article.blocks} t={t.article} />

                {article.faq.length > 0 && (
                  <section aria-labelledby="faq" className="mt-12 max-w-[68ch]">
                    <h2 id="faq" className="mb-3 scroll-mt-24 text-2xl font-bold text-(--brand-ink)">{t.article.faq}</h2>
                    <FaqList items={article.faq.map((f) => ({ q: f.q[locale], a: f.a[locale] }))} />
                  </section>
                )}

                <section aria-labelledby="cta-title" className="mt-12 rounded-[22px] bg-(--surface-brand) p-5 text-(--on-brand) sm:p-7">
                  <h2 id="cta-title" className="text-xl font-bold sm:text-2xl">{fill(t.article.cta.title, { from: city(article.route.from, locale), to: city(article.route.to, locale) })}</h2>
                  <p className="mt-1 mb-5 text-base text-(--on-brand-muted)">{t.article.cta.body}</p>
                  <div className="rounded-[14px] bg-(--card) p-4 text-(--ink)">
                    <SearchForm t={t.form} locale={locale} from={article.route.from} to={article.route.to} idPrefix="cta" />
                  </div>
                </section>

                {article.related.length > 0 && (
                  <section aria-labelledby="rel" className="mt-12">
                    <h2 id="rel" className="mb-3 text-2xl font-bold text-(--brand-ink)">{t.article.related}</h2>
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {article.related.map((slug) => {
                        const g = guideBySlug(slug)!;
                        return (
                          <li key={slug}>
                            <a href={`#${slug}`} className={cn('flex h-full flex-col rounded-[14px] border border-(--line) p-4 hover:bg-(--surface-2)', focusRing)}>
                              <span className="text-xs font-bold text-(--action-text)">{GUIDE_CATEGORIES.find((c) => c.id === g.category)!.label[locale]}</span>
                              <span className="mt-1 text-base leading-snug font-bold text-(--brand-ink)">{g.title[locale]}</span>
                              <span className="mt-1 text-sm text-(--ink-muted)">{fill(t.article.read, { n: g.readMin })}</span>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                )}
              </div>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}

import { city } from '@lab/mocks/seo';
