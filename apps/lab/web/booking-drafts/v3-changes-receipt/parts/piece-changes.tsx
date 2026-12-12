import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, CheckCircle2, Lock } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { CheckoutScene, ExtrasStep, LINES_SAVED, WizardFooter, type PriceLines } from './checkout-scene';
import { RUH_IST, day, money } from './data';
import { SavedBookingCard } from './saved-booking-card';
import { ACTION_BUTTON, CARD, DIALOG_SECONDARY, Money, Notice, StatusPill, TEXT_ACTION, type PillTone } from './ui';

export type ChangeScenario = 'same' | 'mixed' | 'brand' | 'down';

type Tag = 'needsOk' | 'info' | 'lower';

interface DiffRow {
  label: string;
  before: ReactNode;
  after: ReactNode;
  /** Text after the new value (the difference, "same day"). */
  note?: string;
  tag: Tag;
  /** Conditions that differ under a fare-type change. */
  details?: Array<{ label: string; before: string; after: string }>;
}

interface Receipt {
  rows: DiffRow[];
  unchanged: string;
  needsApproval: boolean;
  acceptLabel?: string;
  after: PriceLines;
  sub: string;
  seatGone?: boolean;
}

/**
 * Piece 4: on resume, the saved booking card opens into a receipt of differences. Old value struck through beside
 * the new one, approval written in words, one accept button inside the card. The step under it is inert and dimmed
 * until an approval that is needed has been given; then the card folds into one line.
 */
export function ChangesPiece({ scenario, onOtherFlights }: { scenario: ChangeScenario; onOtherFlights: () => void }) {
  const t = useT(messages);
  const locale = useLocale();
  const reduce = useReducedMotion();
  const [done, setDone] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [sameClosed, setSameClosed] = useState(false);
  const b = RUH_IST;
  const m = (amount: number) => <Money>{money(amount, locale)}</Money>;

  if (scenario === 'same') {
    return (
      <CheckoutScene step={2}>
        {!sameClosed && (
          <Notice className="mb-6" onClose={() => setSameClosed(true)} closeLabel={t.changes.close}>
            {t.changes.same(money(b.seenTotal, locale))}
          </Notice>
        )}
        <ExtrasStep footer={<WizardFooter nextLabel={t.checkout.next} />} />
      </CheckoutScene>
    );
  }

  const receipt = receiptOf(scenario, t, locale, m);
  const count = t.card.status.changes(receipt.rows.length);
  const locked = receipt.needsApproval && !done;
  const lines: PriceLines = done || !receipt.needsApproval ? { ...receipt.after, previous: LINES_SAVED.total } : LINES_SAVED;
  const motionProps = {
    initial: reduce ? false : { opacity: 0, height: 0 },
    animate: { opacity: 1, height: 'auto' },
    exit: reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, height: 0 },
    transition: { duration: 0.22, ease: [0.25, 1, 0.5, 1] as const },
  };
  const showCard = !done || expanded;

  return (
    <CheckoutScene step={2} lines={lines}>
      <AnimatePresence initial={false} mode="popLayout">
        {done && (
          <motion.div key="line" {...motionProps} className="mb-3 overflow-hidden">
            <div className={cn(CARD, 'flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2')}>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-success-soft text-success-ink">
                <CheckCircle2 className="size-4.5" aria-hidden />
              </span>
              <p role="status" className="min-w-0 flex-1 text-sm font-semibold text-ink">
                {receipt.needsApproval ? t.changes.accepted(count, money(receipt.after.total, locale)) : t.changes.noted(count)}
              </p>
              <button type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)} className={TEXT_ACTION}>
                {expanded ? t.changes.hide : t.changes.show}
              </button>
            </div>
          </motion.div>
        )}
        {showCard && (
          <motion.div key="card" {...motionProps} className="mb-6 overflow-hidden">
            <SavedBookingCard
              booking={b}
              density="compact"
              facts={false}
              labelledBy="changes-card-title"
              status={<StatusPill tone={receipt.needsApproval ? 'warning' : 'info'}>{count}</StatusPill>}
            >
              <section aria-labelledby="changes-title" className="border-t border-border px-4 py-4 sm:px-5">
                <h3 id="changes-title" className="text-base font-bold text-brand-ink">
                  {t.changes.title(count, day(b.savedAt, locale, false))}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-ink-muted">{receipt.sub}</p>
                <ul className="mt-3 divide-y divide-border rounded-xl border border-border">
                  {receipt.rows.map((row) => (
                    <DiffItem key={row.label} row={row} />
                  ))}
                </ul>
                <p className="mt-3 flex items-start gap-2 text-xs font-medium text-ink-muted">
                  <Check className="mt-px size-3.5 shrink-0 text-success-ink" aria-hidden />
                  {receipt.unchanged}
                </p>
              </section>
              {!done && (
                <div className="flex flex-col gap-3 border-t border-border bg-surface-2/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <p className="text-xs font-medium text-ink-muted">{t.changes.noCharge}</p>
                  {receipt.needsApproval ? (
                    <div className="flex flex-col-reverse gap-2 sm:flex-row">
                      <button type="button" onClick={onOtherFlights} className={DIALOG_SECONDARY}>
                        {t.changes.other}
                      </button>
                      <button type="button" onClick={() => setDone(true)} className={ACTION_BUTTON}>
                        {receipt.acceptLabel}
                      </button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => setDone(true)} className={DIALOG_SECONDARY}>
                      {t.changes.gotIt}
                    </button>
                  )}
                </div>
              )}
            </SavedBookingCard>
          </motion.div>
        )}
      </AnimatePresence>

      {locked && (
        <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-ink-muted">
          <Lock className="size-3.5 shrink-0" aria-hidden />
          {t.checkout.locked}
        </p>
      )}
      <div inert={locked} aria-disabled={locked || undefined} className={cn('transition-opacity duration-200', locked && 'opacity-45 select-none')}>
        <ExtrasStep seatGone={receipt.seatGone} footer={<WizardFooter nextLabel={t.checkout.next} disabled={locked} />} />
      </div>
    </CheckoutScene>
  );
}

const TAG_TONE: Record<Tag, PillTone> = { needsOk: 'warning', info: 'neutral', lower: 'success' };

function DiffItem({ row }: { row: DiffRow }) {
  const t = useT(messages);
  const tagText = row.tag === 'needsOk' ? t.changes.needsOk : row.tag === 'lower' ? t.changes.lower : t.changes.info;
  return (
    <li className="grid gap-x-4 gap-y-1.5 px-4 py-3 sm:grid-cols-[minmax(7rem,10rem)_1fr_auto] sm:items-center">
      <span className="text-xs font-bold text-ink-muted">{row.label}</span>
      <Change before={row.before} after={row.after} note={row.note} />
      <StatusPill tone={TAG_TONE[row.tag]} className="justify-self-start sm:justify-self-end">
        {tagText}
      </StatusPill>
      {row.details && (
        <ul className="mt-1 space-y-1.5 border-t border-dashed border-border pt-2.5 sm:col-span-3">
          {row.details.map((detail) => (
            <li key={detail.label} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs">
              <span className="font-semibold text-ink-muted">{detail.label}:</span>
              <Change before={detail.before} after={detail.after} small />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function Change({ before, after, note, small }: { before: ReactNode; after: ReactNode; note?: string; small?: boolean }) {
  const t = useT(messages);
  return (
    <span className={cn('flex flex-wrap items-baseline gap-x-2 gap-y-0.5', small ? 'text-xs' : 'text-sm')}>
      <s className="font-medium text-ink-muted">
        <span className="sr-only">{t.summary.was} </span>
        {before}
      </s>
      <ArrowRight className="size-3.5 shrink-0 self-center text-ink-muted rtl:rotate-180" aria-hidden />
      <strong className="font-bold text-brand-ink">{after}</strong>
      {note && <span className="text-xs font-semibold text-ink-muted">{note}</span>}
    </span>
  );
}

function receiptOf(
  scenario: Exclude<ChangeScenario, 'same'>,
  t: (typeof messages)['ar'],
  locale: 'ar' | 'en',
  m: (amount: number) => ReactNode,
): Receipt {
  const b = RUH_IST;
  const diff = (amount: number) => `(${amount > 0 ? '+' : '−'}${money(Math.abs(amount), locale)})`;
  if (scenario === 'mixed') {
    return {
      rows: [
        { label: t.changes.price, before: m(1240), after: m(1310), note: diff(70), tag: 'needsOk' },
        { label: t.changes.departure(b.flight), before: '15:45', after: '16:20', note: t.changes.sameDay, tag: 'info' },
        { label: t.changes.seat, before: m(45), after: t.changes.seatGone, tag: 'info' },
      ],
      unchanged: t.changes.unchanged,
      needsApproval: true,
      acceptLabel: t.changes.accept(money(1310, locale)),
      after: { fare: 1000, taxes: 190, extras: 120, total: 1310 },
      sub: t.changes.sub,
      seatGone: true,
    };
  }
  if (scenario === 'brand') {
    return {
      rows: [
        {
          label: t.changes.fare,
          before: b.fareBrand[locale],
          after: t.changes.brandNew,
          tag: 'needsOk',
          details: [
            { label: t.changes.changeFee, before: t.changes.changeBefore, after: t.changes.changeAfter },
            { label: t.changes.refund, before: t.changes.refundBefore, after: t.changes.refundAfter },
          ],
        },
        { label: t.changes.price, before: m(1240), after: m(1295), note: diff(55), tag: 'needsOk' },
      ],
      unchanged: t.changes.unchangedBrand,
      needsApproval: true,
      acceptLabel: t.changes.acceptBrand(t.changes.brandNew, money(1295, locale)),
      after: { fare: 940, taxes: 190, extras: 165, total: 1295 },
      sub: t.changes.sub,
    };
  }
  return {
    rows: [{ label: t.changes.price, before: m(1240), after: m(1195), note: diff(-45), tag: 'lower' }],
    unchanged: t.changes.unchangedDown,
    needsApproval: false,
    after: { fare: 840, taxes: 190, extras: 165, total: 1195 },
    sub: t.changes.subDown,
  };
}
