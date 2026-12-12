/**
 * v2-same-parts (Concept A): every saved-booking moment drawn with a component the site ships today, in its page.
 * A storyboard bar picks the piece (1–7), the case and signed in / guest. Deep links for screenshots:
 * `#/booking-drafts/v2-same-parts?lang=ar&theme=light&piece=changes&case=brand&guest=1`.
 */
import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CircleAlert } from 'lucide-react';
import { useT } from '@lab/i18n';
import { messages } from './i18n';
import { AccountPage, type CardState } from './parts/account';
import { HomeWithReminder, ResultsReminder } from './parts/banner';
import { CheckoutFrame, ExtrasStep, PassengerStep, ReviewStep, StepSkeleton, WizardFooter } from './parts/checkout';
import { TOTALS, type Scenario } from './parts/data';
import { LeaveDialog, type LeaveCase } from './parts/leave-dialog';
import { ChangesNotice, CheckingDialog, ResumePriceDialog } from './parts/resume';
import { GoneMessage, ResultsFrame } from './parts/results';
import { SaveControl, SavedNotice, type SaveState } from './parts/save-control';
import { PIECES, Storyboard, type Piece } from './parts/storyboard';
import { GATE_PRIMARY_CLASS, GATE_SECONDARY_CLASS, GateCard, Scrim, Toast } from './parts/ui';

type Cases = Record<Piece, string>;

const DEFAULT_CASES: Cases = {
  leave: 'first',
  save: 'idle',
  checking: 'checking',
  changes: 'up',
  gone: '',
  account: 'valid',
  banner: 'home',
};

/** `piece`, `case` and `guest` from the frame's hash query, so a screenshot can open on any state. */
function fromHash(): { piece: Piece; cases: Cases; guest: boolean } {
  const query = new URLSearchParams(location.hash.split('?')[1] ?? '');
  const piece = (PIECES as readonly string[]).includes(query.get('piece') ?? '') ? (query.get('piece') as Piece) : 'leave';
  const cases = { ...DEFAULT_CASES };
  if (query.get('case')) cases[piece] = query.get('case')!;
  return { piece, cases, guest: query.get('guest') === '1' };
}

export default function Page() {
  const t = useT(messages);
  const still = useReducedMotion();
  const initial = useMemo(fromHash, []);
  const [piece, setPiece] = useState<Piece>(initial.piece);
  const [cases, setCases] = useState<Cases>(initial.cases);
  const [guest, setGuest] = useState(initial.guest);
  const [open, setOpen] = useState(true);
  const [approved, setApproved] = useState(false);
  const [sameHidden, setSameHidden] = useState(false);
  const [reminderHidden, setReminderHidden] = useState(false);
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);
  const caseValue = cases[piece];

  // Every switch starts the piece again: its window open, nothing approved or hidden.
  useEffect(() => {
    setOpen(true);
    setApproved(false);
    setSameHidden(false);
    setReminderHidden(false);
    setToast(null);
  }, [piece, caseValue, guest]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const say = (message: string, undo?: () => void) => setToast({ message, undo });
  const close = (message: string) => {
    setOpen(false);
    say(message);
  };

  const caseOptions = Object.entries(t.board.cases[piece]).map(([value, label]) => ({ value, label: label as string }));
  const hasDialog =
    piece === 'leave' ||
    (piece === 'checking' && caseValue === 'checking') ||
    (piece === 'changes' && (caseValue === 'up' || caseValue === 'brand'));

  const content = (() => {
    switch (piece) {
      case 'leave': {
        const leaveCase = caseValue as LeaveCase;
        const saveState: SaveState = leaveCase === 'saved' ? 'saved' : 'idle';
        const footer = (
          <WizardFooter
            firstStep={leaveCase !== 'hold'}
            nextLabel={leaveCase === 'hold' ? t.checkout.toPayment : undefined}
            save={<SaveControl state={saveState} onSave={() => setOpen(true)} />}
          />
        );
        return (
          <>
            <CheckoutFrame activeTab={leaveCase === 'hold' ? 3 : 1} totals={TOTALS.same} onLeave={() => setOpen(true)}>
              {leaveCase === 'hold' ? <ReviewStep footer={footer} /> : <PassengerStep footer={footer} />}
            </CheckoutFrame>
            <Scrim show={open} onClick={() => close(t.board.outcome.stayed)} />
            <LeaveDialog
              open={open}
              leaveCase={leaveCase}
              guest={guest}
              onStay={() => close(t.board.outcome.stayed)}
              onSave={() => close(guest ? t.board.outcome.savedGuest : t.board.outcome.saved)}
              onDiscard={() => close(t.board.outcome.discarded)}
              onLeave={() => close(t.board.outcome.left)}
              onDelete={() => close(t.board.outcome.deleted)}
            />
          </>
        );
      }
      case 'save':
        return <SavePiece key={`${caseValue}-${guest}`} initial={caseValue as SaveState} guest={guest} />;
      case 'checking':
        return (
          <>
            <CheckoutFrame activeTab={2} totals={TOTALS.same}>
              {caseValue === 'checking' ? (
                <StepSkeleton />
              ) : (
                <GateCard icon={CircleAlert} tone="danger" role="alert" title={t.resume.failedTitle} text={t.resume.failedText}>
                  <button type="button" className={GATE_SECONDARY_CLASS} onClick={() => say(t.board.outcome.other)}>
                    {t.resume.seeResults}
                  </button>
                  <button type="button" className={GATE_PRIMARY_CLASS} onClick={() => setCases((all) => ({ ...all, checking: 'checking' }))}>
                    {t.resume.retry}
                  </button>
                </GateCard>
              )}
            </CheckoutFrame>
            {caseValue === 'checking' && (
              <>
                <Scrim show={open} />
                <CheckingDialog open={open} />
              </>
            )}
          </>
        );
      case 'changes': {
        const scenario = caseValue as Scenario;
        const asks = scenario === 'up' || scenario === 'brand';
        const showNotice = !asks || approved;
        return (
          <>
            <CheckoutFrame activeTab={2} totals={asks && !approved ? TOTALS.same : TOTALS[scenario]}>
              <ExtrasStep
                seat={!asks || approved ? TOTALS[scenario].seat : true}
                notice={
                  showNotice && !(scenario === 'same' && sameHidden) ? (
                    <ChangesNotice scenario={scenario} onHide={() => setSameHidden(true)} />
                  ) : undefined
                }
                footer={<WizardFooter save={<SaveControl state="saved" onSave={() => undefined} />} />}
              />
            </CheckoutFrame>
            {asks && (
              <>
                <Scrim show={open} onClick={() => close(t.board.outcome.other)} />
                <ResumePriceDialog
                  scenario={scenario}
                  open={open}
                  onConfirm={() => {
                    setApproved(true);
                    close(t.board.outcome.approved);
                  }}
                  onCancel={() => close(t.board.outcome.other)}
                />
              </>
            )}
          </>
        );
      }
      case 'gone':
        return <ResultsFrame top={<GoneMessage onDelete={() => say(t.board.outcome.deleted)} />} />;
      case 'account':
        return <AccountPage key={`${caseValue}-${guest}`} state={caseValue as CardState} guest={guest} onToast={say} />;
      case 'banner':
        return caseValue === 'home' ? (
          <HomeWithReminder
            guest={guest}
            hidden={reminderHidden}
            onContinue={() => say(t.board.outcome.continued)}
            onHide={() => {
              setReminderHidden(true);
              say(t.board.outcome.hidden, () => setReminderHidden(false));
            }}
          />
        ) : (
          <ResultsFrame
            top={
              reminderHidden ? undefined : (
                <ResultsReminder
                  guest={guest}
                  onContinue={() => say(t.board.outcome.continued)}
                  onHide={() => {
                    setReminderHidden(true);
                    say(t.board.outcome.hidden, () => setReminderHidden(false));
                  }}
                />
              )
            }
          />
        );
    }
  })();

  return (
    <main className="bg-background text-foreground min-h-dvh">
      <Storyboard
        piece={piece}
        onPiece={setPiece}
        cases={caseOptions}
        caseValue={caseValue}
        onCase={(value) => setCases((all) => ({ ...all, [piece]: value }))}
        guest={guest}
        onGuest={setGuest}
        showAccount={piece === 'leave' || piece === 'save' || piece === 'account' || piece === 'banner'}
        onReplay={hasDialog && !open ? () => { setOpen(true); setApproved(false); } : undefined}
      />
      {/* Opacity only: a transform here would pin the page's fixed bars and dialogs to this box. */}
      <motion.div
        key={`${piece}-${caseValue}-${guest}`}
        initial={still ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="relative"
      >
        {content}
      </motion.div>
      <Toast
        message={toast?.message ?? null}
        action={toast?.undo ? t.account.undo : undefined}
        onAction={() => {
          toast?.undo?.();
          setToast(null);
        }}
      />
    </main>
  );
}

/** Piece 2: the passengers step with the save control in its footer; the first save adds the note on top. */
function SavePiece({ initial, guest }: { initial: SaveState; guest: boolean }) {
  const [state, setState] = useState<SaveState>(initial);
  const [justNow, setJustNow] = useState(false);
  useEffect(() => {
    if (state !== 'saving' || initial === 'saving') return;
    const timer = window.setTimeout(() => {
      setState('saved');
      setJustNow(true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [state, initial]);

  return (
    <CheckoutFrame activeTab={1} totals={TOTALS.same}>
      <PassengerStep
        notice={state === 'saved' ? <SavedNotice guest={guest} /> : undefined}
        footer={<WizardFooter firstStep save={<SaveControl state={state} justNow={justNow} onSave={() => setState('saving')} />} />}
      />
    </CheckoutFrame>
  );
}
