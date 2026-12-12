import { ArrowLeftRight, Armchair, Ban, BriefcaseBusiness, CircleCheck, CircleHelp, CircleX, Luggage, Utensils, type LucideIcon } from 'lucide-react';
import type { Locale } from '@lab/i18n';
import type { Common } from './copy';
import type { Fare, Segment } from './mock';
import { formatMoney } from './money';

export type Tone = 'good' | 'bad' | 'neutral';
export interface FactRow {
  key: 'cabin' | 'checked' | 'change' | 'refund' | 'seat' | 'meal';
  label: string;
  value: string;
  tone: Tone;
  /** The airline did not say (shown neutral, never as "no"). */
  unknown?: boolean;
  icon: LucideIcon;
}

/** The comparable rows of a fare. Checked bag is summarised over the whole trip (the segment table has the detail). */
export function factRows(fare: Fare, t: Common, locale: Locale): FactRow[] {
  const money = (v: string) => formatMoney(v, fare.price.currency, locale);
  const allowances = Object.values(fare.checked);
  const first = allowances[0];
  const checkedAll = allowances.every(Boolean);
  const checked: FactRow = !checkedAll
    ? {
        key: 'checked',
        label: t.fare.checkedBag,
        value: fare.bagAddOn ? `${t.fare.checkedNone}. ${t.fare.checkedAddOn(money(fare.bagAddOn))}` : t.fare.checkedNone,
        tone: 'bad',
        icon: Ban,
      }
    : { key: 'checked', label: t.fare.checkedBag, value: t.fare.checkedValue(first!.pieces, first!.kg), tone: 'good', icon: Luggage };

  const change: FactRow =
    fare.change.allowed === null
      ? { key: 'change', label: t.fare.change, value: t.fare.unknown, tone: 'neutral', unknown: true, icon: CircleHelp }
      : fare.change.allowed === false
        ? { key: 'change', label: t.fare.change, value: t.fare.changeNo, tone: 'bad', icon: ArrowLeftRight }
        : fare.change.fee && fare.change.fee !== '0.00'
          ? { key: 'change', label: t.fare.change, value: t.fare.changeFee(money(fare.change.fee)), tone: 'neutral', icon: ArrowLeftRight }
          : { key: 'change', label: t.fare.change, value: t.fare.changeFree, tone: 'good', icon: ArrowLeftRight };

  const refund: FactRow =
    fare.refund.allowed === null
      ? { key: 'refund', label: t.fare.refund, value: t.fare.unknown, tone: 'neutral', unknown: true, icon: CircleHelp }
      : fare.refund.allowed === false
        ? { key: 'refund', label: t.fare.refund, value: t.fare.refundNo, tone: 'bad', icon: CircleX }
        : fare.refund.fee && fare.refund.fee !== '0.00'
          ? { key: 'refund', label: t.fare.refund, value: t.fare.refundFee(money(fare.refund.fee)), tone: 'neutral', icon: CircleCheck }
          : { key: 'refund', label: t.fare.refund, value: t.fare.refundFree, tone: 'good', icon: CircleCheck };

  return [
    { key: 'cabin', label: t.fare.cabinBag, value: t.fare.cabinValue(fare.cabinBag.kg), tone: 'neutral', icon: BriefcaseBusiness },
    checked,
    change,
    refund,
    fare.seat === 'unknown'
      ? { key: 'seat', label: t.fare.seat, value: t.fare.unknown, tone: 'neutral', unknown: true, icon: Armchair }
      : { key: 'seat', label: t.fare.seat, value: fare.seat === 'free' ? t.fare.seatFree : t.fare.seatPaid, tone: fare.seat === 'free' ? 'good' : 'neutral', icon: Armchair },
    fare.meal === 'unknown'
      ? { key: 'meal', label: t.fare.meal, value: t.fare.unknown, tone: 'neutral', unknown: true, icon: Utensils }
      : { key: 'meal', label: t.fare.meal, value: fare.meal === 'included' ? t.fare.mealIncluded : t.fare.mealPaid, tone: fare.meal === 'included' ? 'good' : 'neutral', icon: Utensils },
  ];
}

export const toneClass: Record<Tone, string> = {
  good: 'text-success-ink',
  bad: 'text-danger-ink',
  neutral: 'text-ink-muted',
};

/** Checked allowance of a fare on one segment, as words. */
export function checkedOnSegment(fare: Fare, seg: Segment, t: Common) {
  const a = fare.checked[seg.id];
  return a ? t.fare.checkedValue(a.pieces, a.kg) : t.fare.checkedNone;
}
