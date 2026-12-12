import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import type { Fare } from '../../_shared/mock';
import { factRows, toneClass } from '../../_shared/facts';
import { Amount, compareDecimal, formatMoney } from '../../_shared/money';
import { subDecimal } from '../../_shared/model';

/**
 * Fare-first: the three fares are the top of the page, each a radio card with its price, the difference to the
 * cheapest and the three facts that decide (checked bag, changes, refund). The selected card's outline slides to the
 * new pick; everything below the cards (tabs, dock) follows the selected fare.
 */
export function FareCards({ fares, value, onChange }: { fares: Fare[]; value: string; onChange: (id: string) => void }) {
  const t = useT(messages);
  const locale = useLocale();
  const cheapest = [...fares].sort((a, b) => compareDecimal(a.price.total, b.price.total))[0];
  return (
    <fieldset>
      <legend className="text-lg font-semibold text-brand-ink md:text-xl">{t.fares.title}</legend>
      <p className="mt-1 text-sm text-ink-muted">{t.fares.hint}</p>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {fares.map((fare) => {
          const selected = fare.id === value;
          const rows = factRows(fare, t, locale).filter((r) => ['checked', 'change', 'refund'].includes(r.key));
          const diff = subDecimal(fare.price.total, cheapest.price.total);
          return (
            <label
              key={fare.id}
              className={cn(
                'relative flex cursor-pointer flex-col rounded-2xl border border-border p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background',
                selected ? 'bg-surface-2' : 'bg-card hover:bg-surface-2/60',
              )}
            >
              <input type="radio" name="fare" value={fare.id} checked={selected} onChange={() => onChange(fare.id)} className="sr-only" />
              {selected && (
                <motion.span
                  layoutId="fare-ring"
                  aria-hidden
                  transition={{ type: 'spring', stiffness: 420, damping: 38 }}
                  className="pointer-events-none absolute -inset-px rounded-2xl outline-2 outline-brand-ink"
                />
              )}
              <span className="flex items-start justify-between gap-3">
                <span className="text-base font-semibold text-brand-ink">{fare.name}</span>
                <span
                  aria-hidden
                  className={cn('grid size-6 shrink-0 place-items-center rounded-full border-2', selected ? 'border-brand-ink bg-brand-ink text-brand-foreground' : 'border-border-strong bg-card')}
                >
                  {selected && <Check className="size-4" strokeWidth={3} />}
                </span>
                {selected && <span className="sr-only">{t.fare.selected}</span>}
              </span>
              <span className="mt-1 text-2xl leading-8 font-semibold text-ink">
                <Amount amount={fare.price.total} currency={fare.price.currency} locale={locale} />
              </span>
              <span className="text-sm text-ink-muted">
                {fare.id === cheapest.id ? t.fare.from : <bdi dir="ltr" className="tnum">{t.fares.diff(formatMoney(diff, fare.price.currency, locale))}</bdi>}
              </span>
              <span className="mt-3 space-y-2 border-t border-border pt-3">
                {rows.map((r) => (
                  <span key={r.key} className="flex items-start gap-2 text-sm text-ink">
                    <r.icon className={cn('mt-0.5 size-4 shrink-0', toneClass[r.tone])} aria-hidden />
                    <span>
                      <span className="sr-only">{r.label}: </span>
                      {r.value}
                    </span>
                  </span>
                ))}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
