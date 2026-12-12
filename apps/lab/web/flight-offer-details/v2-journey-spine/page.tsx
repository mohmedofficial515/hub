import './tokens.css';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { ArrowLeft, ArrowRight, Bookmark, Share2 } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from './i18n';
import { AlertDialog, ShareDialog, SheetDialog } from '../_shared/dialogs';
import { LabPreview, useLabState } from '../_shared/lab-state';
import { DIRECTIONS, FARES, OFFER, PRICE_CHANGE, SEARCH } from '../_shared/mock';
import { applyPriceChange, dateOf, fareById, travellerCount } from '../_shared/model';
import { useHold } from '../_shared/use-hold';
import { focusRing } from '../_shared/ui';
import { BookingPanel, MobileBar, Trust } from './parts/booking';
import { FareCompare } from './parts/fares';
import { PriceLedger, PriceLines } from './parts/price';
import { BaggageAndRules } from './parts/rules';
import { ErrorState, ExpiredState, LoadingState, PriceChangedBanner, SoldOutState } from './parts/states';
import { DirectionSpine } from './parts/timeline';

const toolBtn = cn('inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border-strong bg-card px-4 text-sm font-semibold text-ink hover:bg-surface-2', focusRing);

function Section({ id, title, hint, children }: { id: string; title: string; hint?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-h`} className="scroll-mt-6">
      <h2 id={`${id}-h`} className="text-xl font-semibold text-brand-ink md:text-2xl">{title}</h2>
      {hint && <p className="mt-1 text-sm text-ink-muted">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/**
 * v2-journey-spine: the details page as one narrative column (flights as a spine, fares side by side, bags and
 * rules, the price ledger) with the booking panel sticky beside it; on phones the panel becomes a bottom bar.
 */
export default function Page() {
  const t = useT(messages);
  const locale = useLocale();
  const [labState, setLabState] = useLabState();
  const [fareId, setFareId] = useState(OFFER.pickedFareId);
  const [accepted, setAccepted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [alertOn, setAlertOn] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const shareRef = useRef<HTMLButtonElement>(null);
  const alertRef = useRef<HTMLButtonElement>(null);
  const { endsAt, left } = useHold(OFFER.holdSeconds, labState !== 'ready' && labState !== 'changed');

  useEffect(() => setAccepted(false), [labState]);

  const changed = labState === 'changed';
  const fares = applyPriceChange(FARES, changed);
  const fare = fares.find((f) => f.id === fareId) ?? fares[0];
  const blocked = changed && !accepted && fare.id === PRICE_CHANGE.fareId;
  const expired = labState === 'expired' || (labState === 'ready' && left === 0);
  const soldOut = labState === 'soldout';
  const takeover = expired || soldOut;
  const out = DIRECTIONS[0].segments[0];
  const back = DIRECTIONS[1].segments[0];
  const BackArrow = locale === 'ar' ? ArrowRight : ArrowLeft;

  const booking = {
    fare,
    endsAt,
    left,
    blocked,
    oldTotal: changed && fare.id === PRICE_CHANGE.fareId ? PRICE_CHANGE.oldTotal : undefined,
    alertOn,
    onAlert: () => setAlertOpen(true),
    onDetails: () => setSheetOpen(true),
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className={cn('fr min-h-dvh', !takeover && labState !== 'loading' && labState !== 'error' && 'pb-32 lg:pb-0')}>
        <div className="mx-auto w-full max-w-[72rem] px-4 py-6 sm:px-6 md:py-8">
          <a href="#results" className={cn('mb-4 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-semibold text-ink hover:text-brand-ink', focusRing)}>
            <BackArrow className="size-4" aria-hidden />
            {t.back}
          </a>

          <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-muted">{t.pageTitle}</p>
              <h1 className="text-2xl leading-tight font-semibold text-brand-ink md:text-3xl">{t.route}</h1>
              <p className="mt-1 text-sm text-ink-muted">
                {dateOf(out.departingAt, locale)} – {dateOf(back.departingAt, locale)}
                <span aria-hidden> · </span>
                {t.travellers(SEARCH.passengers.length)}
                <span aria-hidden> · </span>
                {t.cabin}
                <span aria-hidden> · </span>
                {t.via}
              </p>
            </div>
            {!takeover && (labState === 'ready' || labState === 'changed') ? (
              <div className="flex flex-wrap gap-2">
                <button ref={shareRef} type="button" onClick={() => setShareOpen(true)} aria-haspopup="dialog" className={toolBtn}>
                  <Share2 className="size-4" aria-hidden />
                  {t.actions.share}
                </button>
                <button type="button" onClick={() => setSaved((v) => !v)} aria-pressed={saved} className={toolBtn}>
                  <Bookmark className={cn('size-4', saved && 'fill-current')} aria-hidden />
                  {saved ? t.actions.saved : t.actions.save}
                </button>
                <p role="status" className="sr-only">{saved ? t.actions.savedToast : ''}</p>
              </div>
            ) : null}
          </header>

          {labState === 'loading' ? (
            <LoadingState />
          ) : labState === 'error' ? (
            <ErrorState onRetry={() => setLabState('ready')} />
          ) : (
            <>
              {changed && !accepted && (
                <PriceChangedBanner oldTotal={PRICE_CHANGE.oldTotal} newTotal={PRICE_CHANGE.newTotal} currency={fare.price.currency} onAccept={() => setAccepted(true)} />
              )}
              {soldOut && <SoldOutState currency={fare.price.currency} />}
              {expired && <ExpiredState lastTotal={fareById(fareId).price.total} currency={fare.price.currency} />}

              {!takeover && (
                <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start xl:gap-10">
                  <div className="min-w-0 space-y-10">
                    <Section id="itinerary" title={t.sec.itinerary} hint={t.sec.itineraryHint}>
                      <div className="space-y-4">
                        {DIRECTIONS.map((d) => (
                          <DirectionSpine key={d.id} direction={d} />
                        ))}
                      </div>
                    </Section>
                    <Section id="fares" title={t.sec.fares} hint={t.sec.faresHint}>
                      <FareCompare fares={fares} value={fareId} onChange={setFareId} />
                    </Section>
                    <Section id="rules" title={t.sec.rules}>
                      <BaggageAndRules fare={fare} />
                    </Section>
                    <Section id="price" title={t.sec.price} hint={t.sec.priceHint}>
                      <PriceLedger fare={fare} />
                      <p className="mt-2 text-sm text-ink-muted">{t.price.charged(fare.price.currency)}</p>
                    </Section>
                    <Trust className="lg:hidden" />
                  </div>
                  <aside aria-label={t.panel.selectedFare} className="hidden lg:sticky lg:top-6 lg:block">
                    <BookingPanel {...booking} />
                  </aside>
                </div>
              )}
              {!takeover && <MobileBar {...booking} />}
            </>
          )}

          <ShareDialog t={t} open={shareOpen} onOpenChange={setShareOpen} fareId={fare.id} returnRef={shareRef} />
          <AlertDialog t={t} open={alertOpen} onOpenChange={setAlertOpen} total={fare.price.total} currency={fare.price.currency} active={alertOn} onActive={setAlertOn} returnRef={alertRef} />
          <SheetDialog open={sheetOpen} onOpenChange={setSheetOpen} title={t.actions.priceDetails} description={`${fare.name} · ${t.travellers(travellerCount(fare))}`} closeLabel={t.actions.close}>
            <PriceLines fare={fare} />
            <p className="mt-3 text-xs leading-5 text-ink-muted">{t.price.charged(fare.price.currency)}</p>
            <button
              type="button"
              onClick={() => {
                setSheetOpen(false);
                setAlertOpen(true);
              }}
              className={cn('mt-4', toolBtn)}
            >
              {alertOn ? t.actions.alertOn : t.alertHint}
            </button>
          </SheetDialog>

          <LabPreview value={labState} onChange={setLabState} />
        </div>
      </main>
    </MotionConfig>
  );
}
