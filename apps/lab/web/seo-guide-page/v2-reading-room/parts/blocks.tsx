import { AlertTriangle, Info, Lightbulb } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import { BAGGAGE_ROWS, type Block } from '@lab/mocks/seo';
import type { Messages } from '../i18n';

const TONE = {
  note: { icon: Info, ink: 'text-(--info-ink)', soft: 'bg-(--info-soft)' },
  warn: { icon: AlertTriangle, ink: 'text-(--warning-ink)', soft: 'bg-(--warning-soft)' },
  tip: { icon: Lightbulb, ink: 'text-(--success-ink)', soft: 'bg-(--success-soft)' },
} as const;

export function Callout({ tone, title, children }: { tone: keyof typeof TONE; title: string; children: React.ReactNode }) {
  const T = TONE[tone];
  return (
    <aside className={cn('my-7 flex gap-3 rounded-[14px] p-4 sm:p-5', T.soft)}>
      <T.icon aria-hidden className={cn('mt-1 size-5 shrink-0', T.ink)} />
      <div>
        <p className={cn('text-base font-bold', T.ink)}>{title}</p>
        <p className="mt-1 text-base leading-relaxed text-(--ink)">{children}</p>
      </div>
    </aside>
  );
}

export function BaggageTable({ t }: { t: Messages['article']['table'] }) {
  const locale = useLocale();
  return (
    <div className="my-6">
      {/* phones: one small card per airline, nothing scrolls sideways */}
      <ul className="space-y-3 sm:hidden" aria-label={t.caption}>
        {BAGGAGE_ROWS.map((r) => (
          <li key={r.airline} className="rounded-[14px] border border-(--line) p-4">
            <p className="text-base font-bold text-(--brand-ink)">{r.name[locale]}</p>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-(--ink-muted)">{t.cabin}</dt>
              <dd className="font-semibold text-(--ink)">{r.cabin[locale]}</dd>
              <dt className="text-(--ink-muted)">{t.checked}</dt>
              <dd className="font-semibold text-(--ink)">{r.checked[locale]}</dd>
              <dt className="text-(--ink-muted)">{t.excess}</dt>
              <dd className="font-semibold text-(--ink)">{r.excess[locale]}</dd>
            </dl>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-hidden rounded-[14px] border border-(--line) sm:block">
        <table className="w-full text-start text-base">
          <caption className="sr-only">{t.caption}</caption>
          <thead className="bg-(--surface-2) text-sm text-(--ink-muted)">
            <tr>
              {[t.airline, t.cabin, t.checked, t.excess].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 text-start font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-(--line)">
            {BAGGAGE_ROWS.map((r) => (
              <tr key={r.airline}>
                <th scope="row" className="px-4 py-3 text-start font-bold text-(--brand-ink)">{r.name[locale]}</th>
                <td className="px-4 py-3 text-(--ink)">{r.cabin[locale]}</td>
                <td className="px-4 py-3 text-(--ink)">{r.checked[locale]}</td>
                <td className="px-4 py-3 text-(--ink)">{r.excess[locale]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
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
              <h2 key={i} id={b.id} className="mt-10 mb-3 scroll-mt-24 text-2xl leading-snug font-bold text-(--brand-ink)">
                {b.text[locale]}
              </h2>
            );
          case 'p':
            return <p key={i} className="my-4 max-w-[68ch] text-[1.0625rem] leading-[1.85] text-(--ink)">{b.text[locale]}</p>;
          case 'list':
            return (
              <ul key={i} className="my-4 max-w-[68ch] list-disc space-y-2 ps-6 text-[1.0625rem] leading-[1.8] text-(--ink) marker:text-(--ink-muted)">
                {b.items.map((it, j) => <li key={j}>{it[locale]}</li>)}
              </ul>
            );
          case 'callout':
            return <Callout key={i} tone={b.tone} title={b.title[locale]}>{b.text[locale]}</Callout>;
          case 'table':
            return <BaggageTable key={i} t={t.table} />;
        }
      })}
    </div>
  );
}
