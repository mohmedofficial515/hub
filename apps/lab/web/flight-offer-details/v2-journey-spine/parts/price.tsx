import { useLocale, useT } from '@lab/i18n';
import { messages } from '../i18n';
import type { Fare } from '../../_shared/mock';
import { Amount, formatMoney } from '../../_shared/money';
import { addDecimal, mulDecimal, travellerCount } from '../../_shared/model';
import { Ltr } from '../../_shared/ui';

/** Compact lines: base, taxes, Goteav fee, total. Used in the booking panel and the phone's price sheet. */
export function PriceLines({ fare }: { fare: Fare }) {
  const t = useT(messages);
  const locale = useLocale();
  const { currency, base, taxes, serviceFee, total } = fare.price;
  const n = travellerCount(fare);
  return (
    <dl className="space-y-2 text-sm">
      {[
        [t.price.base, base],
        [t.price.taxes, taxes],
        [t.price.fee, serviceFee],
      ].map(([label, v]) => (
        <div key={label} className="flex items-baseline justify-between gap-4">
          <dt className="text-ink-muted">{label}</dt>
          <dd className="font-medium text-ink tnum">
            <Ltr>{formatMoney(v, currency, locale)}</Ltr>
          </dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
        <dt className="font-semibold text-ink">{t.price.totalFor(n)}</dt>
        <dd className="text-lg font-semibold text-brand-ink">
          <Amount amount={total} currency={currency} locale={locale} />
        </dd>
      </div>
    </dl>
  );
}

/** The full ledger: a line per traveller type with unit and subtotal, then Goteav's fee and the total. */
export function PriceLedger({ fare }: { fare: Fare }) {
  const t = useT(messages);
  const locale = useLocale();
  const money = (v: string) => formatMoney(v, fare.price.currency, locale);
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full min-w-[30rem] text-sm">
        <thead>
          <tr className="text-xs text-ink-muted">
            <th scope="col" className="px-4 py-3 text-start font-semibold">{t.ledger.traveller}</th>
            <th scope="col" className="px-2 py-3 text-end font-semibold">{t.ledger.base}</th>
            <th scope="col" className="px-2 py-3 text-end font-semibold">{t.ledger.taxes}</th>
            <th scope="col" className="px-4 py-3 text-end font-semibold">{t.ledger.subtotal}</th>
          </tr>
        </thead>
        <tbody>
          {fare.price.lines.map((l) => {
            const unit = addDecimal(l.base, l.taxes);
            return (
              <tr key={l.type} className="border-t border-border">
                <th scope="row" className="px-4 py-3 text-start font-medium text-ink">
                  {t.price.traveller(l.type, l.count)}
                  {l.count > 1 && (
                    <span className="block text-xs font-normal text-ink-muted">
                      <Ltr>{money(unit)}</Ltr> {t.ledger.each}
                    </span>
                  )}
                </th>
                <td className="px-2 py-3 text-end text-ink"><Ltr>{money(mulDecimal(l.base, l.count))}</Ltr></td>
                <td className="px-2 py-3 text-end text-ink"><Ltr>{money(mulDecimal(l.taxes, l.count))}</Ltr></td>
                <td className="px-4 py-3 text-end font-medium text-ink"><Ltr>{money(mulDecimal(unit, l.count))}</Ltr></td>
              </tr>
            );
          })}
          <tr className="border-t border-border">
            <th scope="row" className="px-4 py-3 text-start font-medium text-ink">
              {t.price.fee}
              <span className="block text-xs font-normal text-ink-muted">{t.price.feeHint}</span>
            </th>
            <td colSpan={2} />
            <td className="px-4 py-3 text-end font-medium text-ink"><Ltr>{money(fare.price.serviceFee)}</Ltr></td>
          </tr>
        </tbody>
        <tfoot>
          <tr className="border-t border-border-strong bg-surface-2">
            <th scope="row" colSpan={3} className="px-4 py-4 text-start text-base font-semibold text-ink">
              {t.price.totalFor(travellerCount(fare))}
              <span className="block text-xs font-normal text-ink-muted">{t.price.includes}</span>
            </th>
            <td className="px-4 py-4 text-end text-xl font-semibold text-brand-ink">
              <Amount amount={fare.price.total} currency={fare.price.currency} locale={locale} />
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
