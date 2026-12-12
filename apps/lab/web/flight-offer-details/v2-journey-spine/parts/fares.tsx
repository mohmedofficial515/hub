import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import type { Fare } from '../../_shared/mock';
import { factRows, toneClass } from '../../_shared/facts';
import { Amount, compareDecimal, formatMoney } from '../../_shared/money';
import { subDecimal } from '../../_shared/model';

const ROWS = 6;

/**
 * The fares of this itinerary side by side. One column per fare, the rows are the same questions for each (bags,
 * changes, refund, seat, meal) so the eye compares across, not down. The chosen column wears an outline that slides
 * to the new pick; the whole column is one native radio, so keyboard and screen readers get a plain radio group.
 * On phones the fares stack; only the chosen one lists every row (the others show the three that decide).
 */
export function FareCompare({ fares, value, onChange }: { fares: Fare[]; value: string; onChange: (id: string) => void }) {
  const t = useT(messages);
  const locale = useLocale();
  const cheapest = [...fares].sort((a, b) => compareDecimal(a.price.total, b.price.total))[0];
  const labels = factRows(fares[0], t, locale);

  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{t.sec.fares}</legend>
      <div className="grid gap-3 md:grid-cols-[8.5rem_repeat(3,minmax(0,1fr))] md:gap-0">
        {/* Row labels (md+): one cell per question, aligned with every column by subgrid. */}
        <div aria-hidden className="hidden md:grid md:row-span-7 md:grid-rows-subgrid">
          <div />
          {labels.map((r) => (
            <p key={r.key} className="flex items-center gap-2 border-t border-border py-3 pe-2 text-sm font-semibold text-ink">
              <r.icon className="size-4 shrink-0 text-ink-muted" aria-hidden />
              {r.label}
            </p>
          ))}
        </div>

        {fares.map((fare) => {
          const selected = fare.id === value;
          const rows = factRows(fare, t, locale);
          const diff = subDecimal(fare.price.total, cheapest.price.total);
          const isCheapest = fare.id === cheapest.id;
          return (
            <label
              key={fare.id}
              className={cn(
                'relative grid cursor-pointer rounded-2xl p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background md:row-span-7 md:grid-rows-subgrid md:gap-0 md:rounded-2xl md:px-4 md:py-4',
                selected ? 'bg-surface-2' : 'bg-card hover:bg-surface-2/60',
                'border border-border md:border-0',
              )}
            >
              <input type="radio" name="fare" value={fare.id} checked={selected} onChange={() => onChange(fare.id)} className="peer sr-only" aria-describedby={`fare-desc-${fare.id}`} />
              {selected && (
                <motion.span
                  layoutId="fare-outline"
                  aria-hidden
                  transition={{ type: 'spring', stiffness: 420, damping: 38 }}
                  className="pointer-events-none absolute inset-0 rounded-2xl outline-2 -outline-offset-2 outline-brand-ink"
                />
              )}

              <span id={`fare-desc-${fare.id}`} className="flex items-start justify-between gap-3 pb-3">
                <span className="min-w-0">
                  <span className="block text-base font-semibold text-brand-ink">{fare.name}</span>
                  <span className="mt-0.5 block text-xl leading-7 font-semibold text-ink">
                    <Amount amount={fare.price.total} currency={fare.price.currency} locale={locale} />
                  </span>
                  <span className="block text-sm text-ink-muted">
                    {isCheapest ? t.fare.from : t.fareCol.diffFrom(formatMoney(diff, fare.price.currency, locale))}
                  </span>
                </span>
                <span
                  aria-hidden
                  className={cn('grid size-6 shrink-0 place-items-center rounded-full border-2', selected ? 'border-brand-ink bg-brand-ink text-brand-foreground' : 'border-border-strong bg-card')}
                >
                  {selected && <Check className="size-4" strokeWidth={3} />}
                </span>
                {selected && <span className="sr-only">{t.fare.selected}</span>}
              </span>

              {rows.map((r, i) => (
                <span
                  key={r.key}
                  className={cn(
                    'flex items-start gap-2 border-t border-border py-3 text-sm text-ink md:items-center',
                    i < ROWS && !selected && ['cabin', 'seat', 'meal'].includes(r.key) && 'max-md:hidden',
                  )}
                >
                  <r.icon className={cn('mt-0.5 size-4 shrink-0 md:hidden', toneClass[r.tone])} aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-ink-muted md:hidden">{r.label}</span>
                    <span className="flex items-center gap-1.5">
                      <r.icon className={cn('hidden size-4 shrink-0 md:block', toneClass[r.tone])} aria-hidden />
                      <span className={cn(r.unknown && 'text-ink-muted')}>{r.value}</span>
                    </span>
                  </span>
                </span>
              ))}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
