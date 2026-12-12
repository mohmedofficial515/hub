/**
 * The seven pieces of the storyboard, each in its page: the checkout (1–4), the results (5, 7), the account (6) and
 * the home page (1 after leaving, 7).
 */
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Loader2, X } from 'lucide-react';
import { cn } from '@lab/utils';
import { ACCOUNT_DRAFTS, DRAFT, RESULTS, BRAND, cityRoute, day, fill, money, resumeOf, useText, type ChangeScenario } from './data';
import {
  CheckoutFrame,
  MobileTotalBar,
  NextButton,
  PassengersStep,
  PriceLockBar,
  ReviewStep,
  SaveStatus,
  SummaryPane,
  WizardFooter,
  type SaveMode,
} from './checkout';
import { MarksProvider, ShowWhereButton } from './marks';
import { GoneNotice, ResultCard, ResultsFrame } from './results';
import { HomeBanner, HomeHero } from './home';
import { AccountFrame, MyBookingsCard, UnfinishedSection } from './account';
import {
  Amount,
  DIALOG_PRIMARY,
  DIALOG_SECONDARY,
  DialogStage,
  GATE_PRIMARY,
  GATE_SECONDARY,
  IconBadge,
  Notice,
  TEXT_BUTTON,
  ToastHost,
  type ToastSpec,
} from './ui';
import type { OptionKey, ScenarioKey } from './storyboard';

/* ───────────── 1. Leave dialog ───────────── */

function useToast() {
  const [toast, setToast] = useState<ToastSpec | null>(null);
  return { toast, setToast, clear: () => setToast(null) };
}

/** Where the customer lands after leaving a saved booking: home, the reminder, and the undo toast. */
function LeftSaved({ withToast }: { withToast: boolean }) {
  const { t, lang } = useText();
  const { toast, setToast, clear } = useToast();
  const [kept, setKept] = useState(true);
  const savedToast = (): ToastSpec => ({
    id: 'saved',
    tone: 'success',
    title: fill(t.toast.savedTitle, { route: cityRoute(DRAFT.from, DRAFT.to, lang) }),
    text: fill(t.toast.savedText, { date: day(DRAFT.keptUntil, lang, false) }),
    action: { label: t.toast.back, onClick: clear },
    cancel: {
      label: t.toast.discard,
      onClick: () => {
        setKept(false);
        setToast({ id: 'deleted', tone: 'default', title: t.toast.deleted, action: { label: t.toast.undo, onClick: () => { setKept(true); setToast(savedToast()); } } });
      },
    },
  });
  useEffect(() => {
    if (withToast) setToast(savedToast());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [withToast, lang]);
  return (
    <>
      <HomeHero banner={kept ? <HomeBanner variant="one" onHide={() => setKept(false)} /> : null} />
      <ToastHost toast={toast} onClose={clear} closeLabel={t.toast.close} />
    </>
  );
}

export function LeavePiece({ scenario, options }: { scenario: ScenarioKey; options: OptionKey[] }) {
  const { t, lang } = useText();
  const guest = scenario === 'guest';
  const hold = options.includes('hold');
  const limit = options.includes('limit');
  const [view, setView] = useState<'dialog' | 'stayed' | 'saved' | 'discarded'>(scenario === 'saved' ? 'saved' : 'dialog');
  const stayRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (view === 'dialog') stayRef.current?.focus({ preventScroll: true });
  }, [view]);

  if (view === 'saved' || view === 'discarded') return <LeftSaved withToast={view === 'saved'} />;

  const step = hold ? 3 : 1;
  const footer = <WizardFooter back={step > 1} next={<NextButton label={hold ? t.co.toPayment : t.co.next} />} />;
  return (
    <>
      <CheckoutFrame
        active={step}
        status={<SaveStatus state={{ mode: 'idle', guest, limit }} align={'end'} />}
        summary={<SummaryPane />}
        mobileBar={<MobileTotalBar />}
      >
        {hold ? <ReviewStep top={<PriceLockBar />} footer={footer} /> : <PassengersStep footer={footer} />}
      </CheckoutFrame>
      {view === 'dialog' && (
        <DialogStage labelledBy="leave-title" describedBy="leave-text" onClose={() => setView('stayed')} closeLabel={t.leave.close}>
          <div className="flex flex-col items-center gap-3 text-center">
            <IconBadge tone="info">
              <Bookmark className="size-6" />
            </IconBadge>
            <h2 id="leave-title" className="text-foreground text-lg leading-none font-semibold">
              {t.leave.title}
            </h2>
            <p id="leave-text" className="text-muted-foreground text-sm leading-relaxed">
              {guest ? t.leave.textGuest : t.leave.text}
            </p>
          </div>
          <p className="border-border bg-surface-2 text-ink rounded-md border px-4 py-2.5 text-center text-sm">
            <span className="text-brand-ink font-bold">{cityRoute(DRAFT.from, DRAFT.to, lang)}</span> · {day(DRAFT.departs, lang)} · {t.acc.pax2} ·{' '}
            <Amount className="font-bold">{money(DRAFT.seenTotal, lang)}</Amount>
          </p>
          {hold && <Notice tone="warning">{fill(t.leave.holdEnds, { time: '12:30' })}</Notice>}
          {limit && <p className="text-ink-muted text-center text-xs font-medium">{fill(t.leave.limit, { route: cityRoute('CAI', 'JED', lang) })}</p>}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
            <button ref={stayRef} id="leave-stay" type="button" onClick={() => setView('stayed')} className={DIALOG_SECONDARY}>
              {t.leave.stay}
            </button>
            <button id="leave-save" type="button" onClick={() => setView('saved')} className={DIALOG_PRIMARY}>
              {t.leave.save}
            </button>
          </div>
          <div className="-mt-1 flex flex-wrap items-center justify-center gap-x-6">
            {guest && (
              <button type="button" className={TEXT_BUTTON}>
                {t.leave.signIn}
              </button>
            )}
            <button type="button" onClick={() => setView('discarded')} className={cn(TEXT_BUTTON, 'text-danger-ink')}>
              {t.leave.discard}
            </button>
          </div>
        </DialogStage>
      )}
    </>
  );
}

/* ───────────── 2. Save control ───────────── */

export function SavePiece({ scenario }: { scenario: ScenarioKey }) {
  const { t } = useText();
  const guest = scenario === 'guest';
  const limit = scenario === 'limit';
  const [mode, setMode] = useState<SaveMode>(scenario === 'savedOk' ? 'saved' : scenario === 'error' ? 'error' : 'idle');
  const [open, setOpen] = useState(scenario === 'savedOk');
  const timer = useRef<number | undefined>(undefined);
  const { toast, setToast, clear } = useToast();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const save = (openAfter = true) => {
    setMode('saving');
    setOpen(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setMode('saved');
      setOpen(openAfter);
    }, 900);
  };
  const edit = () => {
    if (mode !== 'saved' && mode !== 'saving') return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => save(false), 600);
  };
  const remove = () => {
    setMode('idle');
    setOpen(false);
    setToast({ id: 'deleted', tone: 'default', title: t.toast.deleted, action: { label: t.toast.undo, onClick: () => { setMode('saved'); clear(); } } });
  };
  const state = { mode, guest, limit, open, onSave: () => save(true), onToggle: () => setOpen((o) => !o), onDelete: remove };
  const footer = <WizardFooter back={false} next={<NextButton label={t.co.next} />} />;
  return (
    <>
      <CheckoutFrame active={1} status={<SaveStatus state={state} align="end" />} summary={<SummaryPane />} mobileBar={<MobileTotalBar />}>
        <PassengersStep onEdit={edit} footer={footer} />
      </CheckoutFrame>
      <ToastHost toast={toast} onClose={clear} closeLabel={t.toast.close} />
    </>
  );
}

/* ───────────── 3. Checking ───────────── */

function CheckingLine() {
  const { t, lang } = useText();
  const still = useReducedMotion();
  return (
    <div role="status" aria-live="polite" className="border-border bg-card rounded-2xl border p-4">
      <div className="flex items-start gap-3">
        <Loader2 className="text-secondary mt-0.5 size-5 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden />
        <div className="min-w-0">
          <p className="text-brand-ink text-sm font-bold">{t.check.title}</p>
          <p className="text-ink-muted mt-0.5 text-xs leading-relaxed font-medium">{t.check.text}</p>
        </div>
      </div>
      <div className="bg-surface-3 mt-3 h-1.5 overflow-hidden rounded-full" role="progressbar" aria-label={t.check.title}>
        {still ? (
          <div className="bg-action h-full w-1/3 rounded-full" />
        ) : (
          <motion.div
            className="bg-action h-full w-1/3 rounded-full"
            animate={{ x: lang === 'ar' ? ['100%', '-300%'] : ['-100%', '300%'] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </div>
    </div>
  );
}

export function CheckingPiece({ scenario }: { scenario: ScenarioKey }) {
  const { t } = useText();
  const [failed, setFailed] = useState(scenario === 'failed');
  const footer = <WizardFooter next={<NextButton label={t.co.toPayment} />} />;
  return (
    <CheckoutFrame
      active={3}
      status={<SaveStatus state={{ mode: 'saved', when: t.save.savedOn }} align="end" />}
      summary={<SummaryPane checking />}
      mobileBar={<MobileTotalBar checking />}
    >
      <div className="space-y-8">
        {failed ? (
          <Notice tone="warning" role="alert">
            <p className="text-sm font-semibold">{t.check.failed}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" onClick={() => setFailed(false)} className={GATE_PRIMARY}>
                {t.check.retry}
              </button>
              <button type="button" className={GATE_SECONDARY}>
                {t.check.results}
              </button>
            </div>
          </Notice>
        ) : (
          <CheckingLine />
        )}
        {/* The saved booking, already drawn: nothing jumps when the answer comes. */}
        <div inert aria-busy={!failed} className="pointer-events-none opacity-60 select-none">
          <ReviewStep footer={footer} />
        </div>
      </div>
    </CheckoutFrame>
  );
}

/* ───────────── 4. Changes ───────────── */

const MARK_ORDER: Record<ChangeScenario, string[]> = {
  same: [],
  priceUp: ['m-time', 'm-seat', 'm-price'],
  brand: ['m-brand', 'm-bag', 'm-price'],
  priceDown: ['m-price'],
};

export function ChangesPiece({ scenario }: { scenario: ScenarioKey }) {
  const { t, lang } = useText();
  const s = scenario as ChangeScenario;
  const r = resumeOf(s);
  const [noteOpen, setNoteOpen] = useState(true);
  const price = money(r.total, lang);

  let label = t.co.toPayment;
  let hint: string | null = null;
  if (r.approve === 'price') {
    label = fill(t.ch.approvePrice, { price });
    hint = fill(t.ch.hintPrice, { diff: money(r.total - DRAFT.seenTotal, lang) });
  } else if (r.approve === 'brand') {
    label = fill(t.ch.approveBrand, { brand: BRAND[r.brand][lang] });
    hint = fill(t.ch.hintBrand, { price });
  }

  const top =
    s === 'same' ? (
      noteOpen && (
        <Notice role="status">
          <div className="flex items-start gap-2">
            <p className="min-w-0 flex-1 text-sm">{fill(t.ch.same, { price })}</p>
            <button type="button" onClick={() => setNoteOpen(false)} aria-label={t.ch.dismiss} className="text-ink-muted hover:bg-info-soft -m-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </Notice>
      )
    ) : (
      <Notice role="status">
        <p className="flex flex-wrap items-center gap-x-1.5">
          <strong className="text-brand-ink text-sm">{r.changes === 1 ? t.ch.countOne : fill(t.ch.count, { n: r.changes })}</strong>
          <span aria-hidden>·</span>
          <ShowWhereButton />
        </p>
        <p className="mt-0.5">{t.ch.attributed}</p>
      </Notice>
    );

  const footer = (
    <WizardFooter
      next={<NextButton label={label} describedBy={hint ? 'approve-hint' : undefined} />}
      above={
        hint && (
          <div className="mb-4 flex flex-wrap items-center justify-end gap-x-4 gap-y-1">
            <p id="approve-hint" className="text-ink-muted min-w-0 flex-1 basis-60 text-end text-xs leading-relaxed font-medium">
              {hint}
            </p>
            <button type="button" className={TEXT_BUTTON}>
              {t.ch.other}
            </button>
          </div>
        )
      }
    />
  );

  return (
    <MarksProvider order={MARK_ORDER[s]}>
      <CheckoutFrame
        active={3}
        status={<SaveStatus state={{ mode: 'saved' }} align="end" />}
        summary={<SummaryPane scenario={s} marked />}
        mobileBar={<MobileTotalBar scenario={s} marked />}
      >
        <ReviewStep scenario={s} marked top={top} footer={footer} />
      </CheckoutFrame>
    </MarksProvider>
  );
}

/* ───────────── 5. Gone → results ───────────── */

export function GonePiece() {
  const { t } = useText();
  const [shown, setShown] = useState(true);
  const { toast, setToast, clear } = useToast();
  const remove = () => {
    setShown(false);
    setToast({ id: 'deleted', tone: 'default', title: t.toast.deleted, action: { label: t.toast.undo, onClick: () => { setShown(true); clear(); } } });
  };
  return (
    <>
      <ResultsFrame
        route={['RUH', 'IST']}
        list={RESULTS.map((result) => (
          <ResultCard key={result.id} result={result} from="RUH" to="IST" tag={result.tag === 'closest' ? t.res.closest : undefined} />
        ))}
      >
        {shown && <GoneNotice onDelete={remove} onClose={() => setShown(false)} />}
      </ResultsFrame>
      <ToastHost toast={toast} onClose={clear} closeLabel={t.toast.close} />
    </>
  );
}

/* ───────────── 6. Account list ───────────── */

export function ListPiece({ scenario }: { scenario: ScenarioKey }) {
  const { t } = useText();
  const initial =
    scenario === 'all' ? ACCOUNT_DRAFTS
    : scenario === 'imported' ? ACCOUNT_DRAFTS.filter((d) => d.state === 'valid')
    : scenario === 'empty' ? []
    : ACCOUNT_DRAFTS.filter((d) => d.state === scenario);
  const [ids, setIds] = useState(initial.map((d) => d.id));
  const { toast, setToast, clear } = useToast();
  const remove = (id: string) => {
    const before = ids;
    setIds(ids.filter((x) => x !== id));
    setToast({ id: `deleted-${id}`, tone: 'default', title: t.toast.deleted, action: { label: t.toast.undo, onClick: () => { setIds(before); clear(); } } });
  };
  return (
    <>
      <AccountFrame>
        <UnfinishedSection drafts={ACCOUNT_DRAFTS.filter((d) => ids.includes(d.id))} imported={scenario === 'imported'} onDelete={remove} />
        <MyBookingsCard />
      </AccountFrame>
      <ToastHost toast={toast} onClose={clear} closeLabel={t.toast.close} />
    </>
  );
}

/* ───────────── 7. Banner ───────────── */

/** Arrival of a 1 h 50 min flight (another route in the mock). */
function plus110(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + 110;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function ResultsStrip({ same, onHide }: { same: boolean; onHide: () => void }) {
  const { t, lang } = useText();
  const step = t.co.nav[DRAFT.stepReached].label;
  return (
    <section aria-label={t.home.bannerTitle} className="border-border bg-card flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center">
      <span className="bg-secondary/10 text-secondary hidden size-11 shrink-0 items-center justify-center rounded-full sm:flex">
        <Bookmark className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-brand-ink text-sm font-bold">
          {same
            ? fill(t.home.stripSame, { flight: `${DRAFT.flight}`, time: DRAFT.depTime })
            : fill(t.home.stripOther, { route: cityRoute(DRAFT.from, DRAFT.to, lang), date: day(DRAFT.departs, lang) })}
        </p>
        <p className="text-ink-muted mt-0.5 text-xs font-medium">{fill(t.home.stripMeta, { step, price: money(DRAFT.seenTotal, lang) })}</p>
      </div>
      <div className="flex items-center gap-1 self-end sm:self-auto">
        <button type="button" className="bg-action hover:bg-action-hover min-h-11 cursor-pointer rounded-md px-5 text-sm font-bold text-white outline-none focus-visible:ring-4 focus-visible:ring-secondary/40">
          {t.home.stripContinue}
        </button>
        <button
          type="button"
          onClick={onHide}
          aria-label={t.home.hide}
          title={t.home.hide}
          className="text-ink-muted hover:bg-surface-3 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-secondary/40"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </section>
  );
}

export function BannerPiece({ scenario }: { scenario: ScenarioKey }) {
  const { t } = useText();
  const [shown, setShown] = useState(true);
  const { toast, setToast, clear } = useToast();
  const hide = () => {
    setShown(false);
    setToast({ id: 'hidden', tone: 'default', title: t.toast.hidden, action: { label: t.toast.undo, onClick: () => { setShown(true); clear(); } } });
  };
  let body;
  if (scenario.startsWith('home')) {
    const variant = scenario === 'homeMany' ? 'many' : scenario === 'homeGuest' ? 'guest' : 'one';
    body = <HomeHero signedIn={variant !== 'guest'} banner={shown ? <HomeBanner variant={variant} onHide={hide} /> : null} />;
  } else {
    const same = scenario === 'resultsSame';
    const savedResult = {
      id: 'saved', carrier: DRAFT.carrier, flight: DRAFT.flight, dep: DRAFT.depTime, arr: DRAFT.arrTime, duration: DRAFT.duration, price: DRAFT.seenTotal, refundable: false, tag: undefined,
    };
    const list = same
      ? [savedResult, ...RESULTS].map((r) => <ResultCard key={r.id} result={r} from="RUH" to="IST" tag={r.id === 'saved' ? t.res.yours : undefined} />)
      : RESULTS.map((r) => <ResultCard key={r.id} result={{ ...r, arr: plus110(r.dep), duration: { ar: '1س 50د', en: '1h 50m' }, price: r.price - 640 }} from="RUH" to="DXB" />);
    body = (
      <ResultsFrame route={same ? ['RUH', 'IST'] : ['RUH', 'DXB']} list={list}>
        {shown && <ResultsStrip same={same} onHide={hide} />}
      </ResultsFrame>
    );
  }
  return (
    <>
      {body}
      <ToastHost toast={toast} onClose={clear} closeLabel={t.toast.close} />
    </>
  );
}
