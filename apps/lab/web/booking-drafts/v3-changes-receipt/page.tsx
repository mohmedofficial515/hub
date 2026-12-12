import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useT } from '@lab/i18n';
import { messages } from './i18n';
import { AccountPiece, type CardState } from './parts/piece-account';
import { BannerPiece, type BannerPlace } from './parts/piece-banner';
import { ChangesPiece, type ChangeScenario } from './parts/piece-changes';
import { CheckingPiece, type CheckScenario } from './parts/piece-checking';
import { GonePiece } from './parts/piece-gone';
import { LeavePiece, type LeaveScenario } from './parts/piece-leave';
import { SavePiece, type SaveState } from './parts/piece-save';
import { PIECES, Storyboard, hashParam, type Piece, type ToggleGroup } from './parts/storyboard';
import { Toast } from './parts/ui';

function pick<T extends string>(name: string, options: readonly T[], fallback: T): T {
  const value = hashParam(name);
  return options.includes(value as T) ? (value as T) : fallback;
}

/**
 * v3-changes-receipt: Concept B adapted to the current site look. One saved-booking card everywhere; on resume the
 * changes are a receipt of differences inside that card. A storyboard of the seven pieces, each in page context.
 */
export default function Page() {
  const t = useT(messages);
  const reduce = useReducedMotion();
  const [piece, setPiece] = useState<Piece>(() => pick('piece', PIECES, 'leave'));
  const [who, setWho] = useState<'signedIn' | 'guest'>(() => pick('who', ['signedIn', 'guest'] as const, 'signedIn'));
  const [leave, setLeave] = useState<LeaveScenario>(() => pick('leave', ['signedIn', 'guest', 'held'] as const, 'signedIn'));
  const [save, setSave] = useState<SaveState>(() => pick('save', ['idle', 'saving', 'saved', 'error'] as const, 'idle'));
  const [check, setCheck] = useState<CheckScenario>(() => pick('check', ['checking', 'failed'] as const, 'checking'));
  const [change, setChange] = useState<ChangeScenario>(() => pick('change', ['same', 'mixed', 'brand', 'down'] as const, 'mixed'));
  const [card, setCard] = useState<CardState>(() => pick('card', ['valid', 'price', 'gone', 'expiring'] as const, 'valid'));
  const [place, setPlace] = useState<BannerPlace>(() => pick('place', ['home', 'results'] as const, 'home'));
  const [toast, setToast] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const go = (next: Piece) => {
    setPiece(next);
    setNonce((n) => n + 1);
    window.scrollTo({ top: 0 });
  };
  const note = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast((current) => (current === message ? null : current)), 5000);
  };

  const whoGroup: ToggleGroup = {
    label: t.board.scenario,
    value: who,
    options: (['signedIn', 'guest'] as const).map((v) => ({ value: v, label: t.board.who[v] })),
    onChange: (v) => setWho(v as typeof who),
  };
  const group = <T extends string>(value: T, options: readonly T[], labels: Record<T, string>, onChange: (v: T) => void, label = t.board.scenario): ToggleGroup => ({
    label,
    value,
    options: options.map((v) => ({ value: v, label: labels[v] })),
    onChange: (v) => onChange(v as T),
  });

  const groups: Record<Piece, ToggleGroup[]> = {
    leave: [group(leave, ['signedIn', 'guest', 'held'] as const, t.board.leave, setLeave)],
    save: [group(save, ['idle', 'saving', 'saved', 'error'] as const, t.board.save, setSave), { ...whoGroup, label: t.board.whoLabel }],
    checking: [group(check, ['checking', 'failed'] as const, t.board.check, setCheck)],
    changes: [group(change, ['same', 'mixed', 'brand', 'down'] as const, t.board.change, setChange)],
    gone: [],
    account: [group(card, ['valid', 'price', 'gone', 'expiring'] as const, t.board.card, setCard)],
    banner: [group(place, ['home', 'results'] as const, t.board.place, setPlace), { ...whoGroup, label: t.board.whoLabel }],
  };

  const scene = (() => {
    switch (piece) {
      case 'leave':
        return (
          <LeavePiece
            key={`leave-${leave}`}
            scenario={leave}
            onNote={note}
            onSaved={() => {
              if (leave === 'guest') return note(t.board.outcome.saved);
              go('account');
              note(t.board.outcome.saved);
            }}
          />
        );
      case 'save':
        return <SavePiece key={`save-${save}-${who}`} initial={save} guest={who === 'guest'} onOpenList={() => go('account')} onNote={note} />;
      case 'checking':
        return (
          <CheckingPiece
            key={`check-${check}`}
            scenario={check}
            onRetry={() => {
              setCheck('checking');
              note(t.board.outcome.retry);
            }}
            onResults={() => go('gone')}
          />
        );
      case 'changes':
        return <ChangesPiece key={`changes-${change}`} scenario={change} onOtherFlights={() => note(t.board.outcome.otherFlights)} />;
      case 'gone':
        return <GonePiece />;
      case 'account':
        return <AccountPiece key={`account-${card}`} cardState={card} onContinue={() => go('checking')} onSearchAgain={() => go('gone')} />;
      case 'banner':
        return (
          <BannerPiece
            key={`banner-${place}-${who}`}
            place={place}
            guest={who === 'guest'}
            onContinue={() => go('checking')}
            onViewAll={() => go('account')}
            onSignIn={() => note(t.board.outcome.signIn)}
          />
        );
    }
  })();

  return (
    <main className="min-h-dvh overflow-x-clip bg-background text-foreground">
      <Storyboard piece={piece} onPiece={go} groups={groups[piece]} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${piece}-${nonce}`}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.12 } }}
          transition={{ duration: 0.22 }}
        >
          {scene}
        </motion.div>
      </AnimatePresence>
      <Toast message={toast} onClose={() => setToast(null)} closeLabel={t.toast.close} />
    </main>
  );
}
