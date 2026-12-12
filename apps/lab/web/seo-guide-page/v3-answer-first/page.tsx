/**
 * v3-answer-first: the guide answers before it explains. The short answer sits in a panel right under the title,
 * a sticky chip bar with a reading-progress line replaces the sidebar, the allowance table becomes four number-first
 * cards, and on phones a bottom bar keeps "search this route" within reach. The hub is question-first: the search box
 * is the hero, topics are tiles that filter, results read as one-line answers.
 * `?view=hub`, `?scenario=sparse` (answer + two paragraphs only) and `?scenario=empty` (hub with no guides).
 */
import './tokens.css';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion';
import { ArrowRight, Search } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { articleScenario, city, fmtDate, GUIDE_CATEGORIES, guideBySlug, seoScenarioFromHash } from '@lab/mocks/seo';
import { Breadcrumbs, FaqList, SearchForm, SiteHeader, focusRing } from '@lab/ui/seo-chrome';
import { cn } from '@lab/utils';
import { fill, messages } from './i18n';
import { Prose } from './parts/blocks';
import { ChipBar, useSpy } from './parts/chip-bar';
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
  const reduce = useReducedMotion();
  const [view, setView] = useState(initialView);
  const article = useMemo(() => articleScenario(scenario === 'sparse' ? 'sparse' : 'default'), [scenario]);
  const sections = article.blocks
    .filter((b) => b.t === 'h2')
    .map((b) => ({ id: (b as { id: string }).id, label: (b as { text: { ar: string; en: string } }).text[locale] }));
  const items = [
    ...sections,
    ...(article.faq.length ? [{ id: 'faq', label: t.article.faq }] : []),
    { id: 'search', label: t.form.search },
  ];
  const active = useSpy(items.map((i) => i.id), view === 'article');
  const [pastIntro, setPastIntro] = useState(false);
  useEffect(() => {
    const on = () => setPastIntro(window.scrollY > 520);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const go = (v: 'article' | 'hub') => {
    setView(v);
    window.scrollTo({ top: 0 });
  };
  const from = city(article.route.from, locale);
  const to = city(article.route.to, locale);
  const crumbHub = [{ label: t.crumbs.home, href: '#top' }, { label: t.crumbs.guides }];
  const crumbArticle = [{ label: t.crumbs.home, href: '#top' }, { label: t.crumbs.guides, onClick: () => go('hub') }, { label: article.title[locale] }];

  return (
    <div className="gv-seo min-h-dvh overflow-x-clip" id="top">
      <a href="#content" className="sr-only z-50 rounded-md bg-(--card) px-4 py-2 font-semibold text-(--brand-ink) focus:not-sr-only focus:absolute focus:start-4 focus:top-4">{t.skip}</a>

      <div className="bg-(--surface-brand) text-(--on-brand)">
        <SiteHeader t={t.header} current="guides" />
      </div>

      <main id="content">
        {view === 'hub' ? (
          <Hub t={t} scenario={scenario} onOpen={() => go('article')} crumbs={<Breadcrumbs onBrand label={t.breadcrumbs} items={crumbHub} />} />
        ) : (
          <article>
            <div className="mx-auto w-full max-w-[46rem] px-4 pt-2 sm:px-6">
              <Breadcrumbs label={t.breadcrumbs} items={crumbArticle} />
              <header className="mt-4">
                <p className="text-sm font-bold text-(--action-text)">{GUIDE_CATEGORIES.find((c) => c.id === article.category)!.label[locale]}</p>
                <h1 className="mt-2 text-[1.875rem] leading-[1.35] font-bold text-balance text-(--brand-ink) sm:text-[2.5rem] sm:leading-[1.3]">{article.title[locale]}</h1>
                <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-(--ink-muted)">
                  <span className="font-semibold text-(--ink)">{fill(t.article.by, { author: article.author[locale] })}</span>
                  <span aria-hidden>·</span>
                  <span>{fill(t.article.updated, { date: fmtDate(article.updatedAt, locale) })}</span>
                  <span aria-hidden>·</span>
                  <span>{fill(t.article.read, { n: article.readMin })}</span>
                </p>
              </header>

              <motion.section
                aria-labelledby="answer-label"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-6 rounded-[22px] bg-(--action-soft) p-5 sm:p-7"
              >
                <h2 id="answer-label" className="text-sm font-bold text-(--action-text)">{t.article.answer}</h2>
                <p className="mt-2 text-lg leading-[1.7] font-semibold text-(--brand-ink) sm:text-xl">{article.answer[locale]}</p>
                <p className="mt-3 text-sm text-(--ink-muted)">{fill(t.article.verified, { date: fmtDate(article.updatedAt, locale) })}</p>
              </motion.section>
            </div>

            {sections.length > 1 && (
              <div className="mt-6">
                <ChipBar label={t.article.jump} progressLabel={t.article.progress} items={items} active={active} />
              </div>
            )}

            <div className="mx-auto w-full max-w-[46rem] px-4 pb-28 sm:px-6 lg:pb-16">
              <Prose blocks={article.blocks} t={t.article} />

              {article.faq.length > 0 && (
                <section id="faq" aria-labelledby="faq-title" className="mt-12 scroll-mt-32">
                  <h2 id="faq-title" className="mb-3 text-2xl font-bold text-(--brand-ink)">{t.article.faq}</h2>
                  <FaqList items={article.faq.map((f) => ({ q: f.q[locale], a: f.a[locale] }))} />
                </section>
              )}

              <section id="search" aria-labelledby="search-title" className="mt-12 scroll-mt-32 rounded-[22px] border border-(--line) bg-(--surface-2) p-5 sm:p-7">
                <h2 id="search-title" className="text-xl font-bold text-(--brand-ink) sm:text-2xl">{fill(t.article.cta.title, { from, to })}</h2>
                <p className="mt-1 mb-4 text-base text-(--ink-muted)">{t.article.cta.body}</p>
                <SearchForm t={t.form} locale={locale} from={article.route.from} to={article.route.to} idPrefix="cta" />
              </section>

              {article.related.length > 0 && (
                <section aria-labelledby="next-title" className="mt-12">
                  <h2 id="next-title" className="mb-1 text-xl font-bold text-(--brand-ink)">{t.article.next}</h2>
                  <ul className="divide-y divide-(--line) border-y border-(--line)">
                    {article.related.map((slug) => {
                      const g = guideBySlug(slug)!;
                      return (
                        <li key={slug}>
                          <a href={`#${slug}`} className={cn('group flex min-h-14 items-center justify-between gap-4 py-3', focusRing)}>
                            <span>
                              <span className="block text-base leading-snug font-bold text-(--brand-ink) group-hover:underline">{g.title[locale]}</span>
                              <span className="text-sm text-(--ink-muted)">{GUIDE_CATEGORIES.find((c) => c.id === g.category)!.label[locale]} · {fill(t.article.read, { n: g.readMin })}</span>
                            </span>
                            <ArrowRight aria-hidden className="size-5 shrink-0 text-(--ink-muted) rtl:rotate-180" />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>

            {/* phones: the route search stays one tap away once the reader is past the answer */}
            <AnimatePresence>
              {pastIntro && (
                <motion.div
                  initial={reduce ? false : { y: 72 }}
                  animate={{ y: 0 }}
                  exit={reduce ? undefined : { y: 72 }}
                  transition={{ duration: 0.22 }}
                  className="fixed inset-x-0 bottom-0 z-30 border-t border-(--line) bg-(--background) p-3 lg:hidden"
                >
                  <a href="#search" className={cn('flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-(--action) px-4 text-base font-bold text-(--action-foreground) hover:bg-(--action-hover)', focusRing)}>
                    <Search aria-hidden className="size-5" />
                    {fill(t.article.stickyCta, { from, to })}
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </article>
        )}
      </main>
    </div>
  );
}
