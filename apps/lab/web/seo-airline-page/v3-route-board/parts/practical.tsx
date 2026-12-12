import { Check } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import type { Airline } from '@lab/mocks/seo';
import type { Messages } from '../i18n';

export function Practical({ airline, t }: { airline: Airline; t: Messages['baggage'] }) {
  const locale = useLocale();
  const b = airline.baggage;
  const c = airline.checkIn;
  return (
    <section id="baggage" aria-labelledby="baggage-title" className="scroll-mt-28">
      <h2 id="baggage-title" className="mb-5 text-xl font-bold text-(--brand-ink) sm:text-2xl">{t.title}</h2>
      <div className={b && c ? 'grid gap-6 lg:grid-cols-2' : 'grid gap-6'}>
        {b && (
          <div className="rounded-[18px] border border-(--line) bg-(--surface-2) p-5">
            <dl className="space-y-4">
              <div>
                <dt className="text-sm font-semibold text-(--ink-muted)">{t.cabin}</dt>
                <dd className="mt-0.5 text-lg font-bold text-(--brand-ink)">{b.carryOn[locale]}</dd>
              </div>
              <div className="border-t border-(--line) pt-4">
                <dt className="text-sm font-semibold text-(--ink-muted)">{t.checked}</dt>
                <dd className="mt-0.5 text-lg font-bold text-(--brand-ink)">{b.checked[locale]}</dd>
              </div>
            </dl>
            <p className="mt-4 text-sm text-(--ink-muted)">{b.note[locale]}</p>
          </div>
        )}
        {c && (
          <div className="rounded-[18px] border border-(--line) p-5">
            <h3 className="mb-3 text-lg font-bold text-(--brand-ink)">{c.title[locale]}</h3>
            <ul className="space-y-3">
              {c.items.map((it, i) => (
                <li key={i} className="flex gap-3 text-base text-(--ink)">
                  <Check aria-hidden className="mt-1 size-4 shrink-0 text-(--action-text)" />
                  <span>{it[locale]}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
