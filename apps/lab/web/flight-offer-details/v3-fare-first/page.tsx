import './tokens.css';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { MotionConfig } from 'framer-motion';
import { ArrowLeft, ArrowRight, BellRing, Bookmark, Share2 } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from './i18n';
import { AlertDialog, ShareDialog } from '../_shared/dialogs';
import { LabPreview, useLabState } from '../_shared/lab-state';
import { DIRECTIONS, FARES, OFFER, PRICE_CHANGE, SEARCH } from '../_shared/mock';
import { applyPriceChange, dateOf, fareById } from '../_shared/model';
import { focusRing } from '../_shared/ui';
import { useHold } from '../_shared/use-hold';
import { Dock, TrustStrip } from './parts/dock';
import { FareCards } from './parts/fare-cards';
import { RouteBars } from './parts/route-bar';
import { ErrorState, ExpiredState, LoadingState, PriceChangedBanner, SoldOutState } from './parts/states';
import { FlightsTab, PriceTab, RulesTab } from './parts/tabs';

type Tab = 'flights' | 'rules' | 'price';
const TABS: Tab[] = ['flights', 'rules', 'price'];
const toolBtn = cn('inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border-strong bg-card px-3.5 text-sm font-semibold text-ink hover:bg-surface-2', focusRing);

/**
 * v3-fare-first: the fare decision comes first. Top: the whole trip to scale; then the three fares as cards; then a
 * tab area (Flights / Bags and rules / Price) that always describes the selected fare; one booking dock stays at the
 * bottom of the screen at every width. No side rail.
 */
export default function Page() {
  const t = useT(messages);
  const locale = useLocale();
  const [labState, setLabState] = useLabState();
  const [fareId, setFareId] = useState(OFFER.pickedFareId);
  const [tab, setTab] = useState<Tab>('flights');
  const [accepted, setAccepted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [alertOn, setAlertOn] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const shareRef = useRef<HTMLButtonElement>(null);
  const alertRef = useRef<HTMLButtonElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const { endsAt, left } = useHold(OFFER.holdSeconds, labState !== 'ready' && labState !== 'changed');
  useEffect(() => setAccepted(false), [labState]);

  const changed = labState === 'changed';
  const fares = applyPriceChange(FARES, changed);
  const fare = fares.find((f) => f.id === fareId) ?? fares[0];
  const blocked = changed && !accepted && fare.id === PRICE_CHANGE.fareId;
  const expired = labState === 'expired' || (labState === 'ready' && left === 0);
  const soldOut = labState === 'soldout';
  const takeover = expired || soldOut;
  const live = !takeover && (labState === 'ready' || changed);
  const out = DIRECTIONS[0].segments[0];
  const back = DIRECTIONS[1].segments[0];
  const BackArrow = locale === 'ar' ? ArrowRight : ArrowLeft;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const dir = (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * (locale === 'ar' ? -1 : 1);
    if (!dir) return;
    e.preventDefault();
    const next = TABS[(i + dir + TABS.length) % TABS.length];
    setTab(next);
    tabsRef.current?.querySelector<HTMLButtonElement>(`#tab-${next}`)?.focus();
  };

  const showPrice = () => {
    setTab('price');
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className={cn('fr min-h-dvh', live && 'pb-44 md:pb-32')}>
        <div className="mx-auto w-full max-w-[64rem] px-4 py-6 sm:px-6 md:py-8">
          <a href="#results" className={cn('mb-4 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-semibold text-ink hover:text-brand-ink', focusRing)}>
            <BackArrow className="size-4" aria-hidden />
            {t.back}
          </a>

          <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-muted">{t.pageTitle}</p>
              <h1 className="text-2xl leading-tight font-semibold text-brand-ink md:text-3xl">{t.route}</h1>
              <p className="mt-1 text-sm text-ink-muted">
                {dateOf(out.departingAt, locale)} – {dateOf(back.departingAt, locale)} · {t.travellers(SEARCH.passengers.length)} · {t.cabin} · {t.via}
              </p>
            </div>
            {live && (
              <div className="flex flex-wrap gap-2">
                <button ref={shareRef} type="button" onClick={() => setShareOpen(true)} aria-haspopup="dialog" className={toolBtn}>
                  <Share2 className="size-4" aria-hidden />
                  {t.actions.share}
                </button>
                <button type="button" onClick={() => setSaved((v) => !v)} aria-pressed={saved} className={toolBtn}>
                  <Bookmark className={cn('size-4', saved && 'fill-current')} aria-hidden />
                  {saved ? t.actions.saved : t.actions.save}
                </button>
                <button ref={alertRef} type="button" onClick={() => setAlertOpen(true)} aria-haspopup="dialog" className={toolBtn}>
                  <BellRing className={cn('size-4', alertOn && 'text-success-ink')} aria-hidden />
                  {alertOn ? t.actions.alertOn : t.actions.alert}
                </button>
                <p role="status" className="sr-only">{saved ? t.actions.savedToast : ''}</p>
              </div>
            )}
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
                <div className="space-y-6">
                  <RouteBars />
                  <FareCards fares={fares} value={fareId} onChange={setFareId} />

                  <section className="rounded-2xl border border-border bg-card">
                    <div ref={tabsRef} role="tablist" aria-label={t.tabs.label} className="flex gap-1 overflow-x-auto border-b border-border px-2 pt-2 sm:px-4">
                      {TABS.map((id, i) => {
                        const on = tab === id;
                        return (
                          <button
                            key={id}
                            id={`tab-${id}`}
                            role="tab"
                            type="button"
                            aria-selected={on}
                            aria-controls={`panel-${id}`}
                            tabIndex={on ? 0 : -1}
                            onClick={() => setTab(id)}
                            onKeyDown={(e) => onKey(e, i)}
                            className={cn(
                              'relative min-h-11 shrink-0 cursor-pointer rounded-t-lg px-4 text-sm font-semibold',
                              focusRing,
                              on ? 'text-brand-ink' : 'text-ink-muted hover:text-ink',
                            )}
                          >
                            {t.tabs[id]}
                            {on && <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-brand-ink" />}
                          </button>
                        );
                      })}
                    </div>
                    <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0} className={cn('p-4 sm:p-6', focusRing)}>
                      {tab === 'flights' && <FlightsTab />}
                      {tab === 'rules' && <RulesTab fare={fare} />}
                      {tab === 'price' && <PriceTab fare={fare} />}
                    </div>
                  </section>

                  <TrustStrip />
                </div>
              )}
              {live && <Dock fare={fare} endsAt={endsAt} left={left} blocked={blocked} oldTotal={changed && fare.id === PRICE_CHANGE.fareId ? PRICE_CHANGE.oldTotal : undefined} onDetails={showPrice} />}
            </>
          )}

          <ShareDialog t={t} open={shareOpen} onOpenChange={setShareOpen} fareId={fare.id} returnRef={shareRef} />
          <AlertDialog t={t} open={alertOpen} onOpenChange={setAlertOpen} total={fare.price.total} currency={fare.price.currency} active={alertOn} onActive={setAlertOn} returnRef={alertRef} />
          <LabPreview value={labState} onChange={setLabState} />
        </div>
      </main>
    </MotionConfig>
  );
}
