import { ArrowLeftRight, CircleCheck, CircleHelp, CircleX } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { DIRECTIONS, type Fare } from '../../_shared/mock';
import { checkedOnSegment } from '../../_shared/facts';
import { formatMoney } from '../../_shared/money';
import { pick } from '../../_shared/model';
import { Ltr } from '../../_shared/ui';

/** Baggage per flight for the chosen fare, then the change and refund rules in sentences. */
export function BaggageAndRules({ fare }: { fare: Fare }) {
  const t = useT(messages);
  const locale = useLocale();
  const money = (v: string) => formatMoney(v, fare.price.currency, locale);
  const segments = DIRECTIONS.flatMap((d) => d.segments);

  const change =
    fare.change.allowed === null
      ? { icon: CircleHelp, tone: 'text-ink-muted', text: t.rules.unknown }
      : fare.change.allowed === false
        ? { icon: CircleX, tone: 'text-danger-ink', text: t.rules.changeNo }
        : fare.change.fee && fare.change.fee !== '0.00'
          ? { icon: ArrowLeftRight, tone: 'text-ink-muted', text: t.rules.changeFee(money(fare.change.fee)) }
          : { icon: CircleCheck, tone: 'text-success-ink', text: t.rules.changeFree };
  const refund =
    fare.refund.allowed === null
      ? { icon: CircleHelp, tone: 'text-ink-muted', text: t.rules.unknown }
      : fare.refund.allowed === false
        ? { icon: CircleX, tone: 'text-danger-ink', text: t.rules.refundNo }
        : fare.refund.fee && fare.refund.fee !== '0.00'
          ? { icon: CircleCheck, tone: 'text-success-ink', text: t.rules.refundFee(money(fare.refund.fee)) }
          : { icon: CircleCheck, tone: 'text-success-ink', text: t.rules.refundFree };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <h3 className="text-base font-semibold text-brand-ink">{t.sec.baggageTitle}</h3>
        <p className="mt-0.5 text-sm text-ink-muted">
          {fare.name} · {t.bag.per}
        </p>
        <table className="mt-3 w-full text-start text-sm">
          <thead>
            <tr className="text-xs text-ink-muted">
              <th scope="col" className="py-2 pe-2 text-start font-semibold">{t.bag.flight}</th>
              <th scope="col" className="py-2 pe-2 text-start font-semibold">{t.bag.cabin}</th>
              <th scope="col" className="py-2 text-start font-semibold">{t.bag.checked}</th>
            </tr>
          </thead>
          <tbody>
            {segments.map((s) => (
              <tr key={s.id} className="border-t border-border align-top">
                <th scope="row" className="py-2.5 pe-2 text-start font-medium text-ink">
                  <Ltr>{s.flightNumber}</Ltr>
                  <span className="block text-xs font-normal text-ink-muted">
                    <Ltr>{s.origin.iata}</Ltr> {locale === 'ar' ? '←' : '→'} <Ltr>{s.destination.iata}</Ltr>
                  </span>
                </th>
                <td className="py-2.5 pe-2 text-ink">{fare.cabinBag.kg ? `${fare.cabinBag.kg} ${locale === 'ar' ? 'كغ' : 'kg'}` : '–'}</td>
                <td className={cn('py-2.5', fare.checked[s.id] ? 'text-ink' : 'text-danger-ink')}>{checkedOnSegment(fare, s, t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {fare.bagAddOn && <p className="mt-2 text-sm text-ink-muted">{t.fare.checkedAddOn(money(fare.bagAddOn))}</p>}
      </div>

      <div className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <h3 className="text-base font-semibold text-brand-ink">{t.sec.rulesTitle}</h3>
        <dl className="mt-3 space-y-4">
          {[
            { k: 'change', title: t.rules.changeTitle, ...change },
            { k: 'refund', title: t.rules.refundTitle, ...refund },
          ].map((r) => (
            <div key={r.k} className="flex items-start gap-3">
              <r.icon className={cn('mt-0.5 size-5 shrink-0', r.tone)} aria-hidden />
              <div className="min-w-0">
                <dt className="text-sm font-semibold text-ink">{r.title}</dt>
                <dd className="text-sm leading-6 text-ink-muted">{r.text}</dd>
              </div>
            </div>
          ))}
        </dl>
        <p className="mt-4 border-t border-border pt-3 text-xs leading-5 text-ink-muted">{t.rules.note}</p>
      </div>
    </div>
  );
}
