import { AlertTriangle, Info, Lightbulb } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import { BAGGAGE_ROWS, type Block } from '@lab/mocks/seo';
import type { Messages } from '../i18n';

const TONE = {
  note: { icon: Info, ink: 'text-(--info-ink)' },
  warn: { icon: AlertTriangle, ink: 'text-(--warning-ink)' },
  tip: { icon: Lightbulb, ink: 'text-(--success-ink)' },
} as const;

/** A flat panel: neutral border, the tone lives only in the small icon and the label. */
export function Callout({ tone, title, children }: { tone: keyof typeof TONE; title: string; children: React.ReactNode }) {
  const T = TONE[tone];
  return (
    <aside className="my-8 rounded-[14px] border border-(--border-strong) bg-(--card) p-4 sm:p-5">
      <p className={cn('flex items-center gap-2 text-base font-bold', T.ink)}>
        <T.icon aria-hidden className="size-5 shrink-0" />
        {title}
      </p>
      <p className="mt-2 text-base leading-relaxed text-(--ink)">{children}</p>
    </aside>
  );
}

/** The allowance table as four cards: the number you came for is the biggest thing on each. */
export function Compare({ t }: { t: Messages['article'] }) {
  const locale = useLocale();
  return (
    <section aria-label={t.compare} className="my-8">
      <p className="mb-3 text-sm font-bold text-(--ink-muted)">{t.compare}</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {BAGGAGE_ROWS.map((r) => (
          <li key={r.airline} className="rounded-[18px] border border-(--line) bg-(--surface-2) p-4 sm:p-5">
            <p className="text-base font-bold text-(--brand-ink)">{r.name[locale]}</p>
            <dl className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <dt className="text-xs font-semibold text-(--ink-muted)">{t.table.cabin}</dt>
                <dd className="text-2xl leading-tight font-bold text-(--brand-ink)">{r.cabin[locale]}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-(--ink-muted)">{t.table.checked}</dt>
                <dd className="text-lg leading-tight font-bold text-(--brand-ink)">{r.checked[locale]}</dd>
              </div>
            </dl>
            <p className="mt-3 border-t border-(--line) pt-3 text-sm text-(--ink-muted)">{r.excess[locale]}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Prose({ blocks, t }: { blocks: Block[]; t: Messages['article'] }) {
  const locale = useLocale();
  return (
    <div>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'h2':
            return (
              <h2 key={i} id={b.id} className="mt-12 mb-3 scroll-mt-32 text-2xl leading-snug font-bold text-(--brand-ink)">
                {b.text[locale]}
              </h2>
            );
          case 'p':
            return <p key={i} className="my-4 text-[1.0625rem] leading-[1.85] text-(--ink)">{b.text[locale]}</p>;
          case 'list':
            return (
              <ul key={i} className="my-4 list-disc space-y-2 ps-6 text-[1.0625rem] leading-[1.8] text-(--ink) marker:text-(--ink-muted)">
                {b.items.map((it, j) => <li key={j}>{it[locale]}</li>)}
              </ul>
            );
          case 'callout':
            return <Callout key={i} tone={b.tone} title={b.title[locale]}>{b.text[locale]}</Callout>;
          case 'table':
            return <Compare key={i} t={t} />;
        }
      })}
    </div>
  );
}
