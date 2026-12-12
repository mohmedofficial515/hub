import { Check } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import type { Airline } from '@lab/mocks/seo';
import type { Messages } from '../i18n';

export function BaggageBlock({ airline, t }: { airline: Airline; t: Messages['baggage'] }) {
  const locale = useLocale();
  const b = airline.baggage;
  return (
    <div className="space-y-6">
      {b && (
        <>
          <dl className="grid gap-px overflow-hidden rounded-[14px] border border-(--line) bg-(--line) sm:grid-cols-2">
            <div className="bg-(--card) p-4">
              <dt className="text-sm font-semibold text-(--ink-muted)">{t.cabin}</dt>
              <dd className="mt-1 text-base font-semibold text-(--ink)">{b.carryOn[locale]}</dd>
            </div>
            <div className="bg-(--card) p-4">
              <dt className="text-sm font-semibold text-(--ink-muted)">{t.checked}</dt>
              <dd className="mt-1 text-base font-semibold text-(--ink)">{b.checked[locale]}</dd>
            </div>
          </dl>
          <p className="text-sm text-(--ink-muted)">{b.note[locale]}</p>
        </>
      )}
      {airline.checkIn && (
        <div>
          <h3 className="mb-2 text-base font-bold text-(--brand-ink)">{airline.checkIn.title[locale]}</h3>
          <ul className="space-y-2">
            {airline.checkIn.items.map((it, i) => (
              <li key={i} className="flex gap-3 text-base text-(--ink)">
                <Check aria-hidden className="mt-1 size-4 shrink-0 text-(--action-text)" />
                <span className="max-w-[65ch]">{it[locale]}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
