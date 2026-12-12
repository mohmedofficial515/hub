/**
 * v5 "orbit seal": the stepper is one ring of three arcs that fills as the customer advances, its centre changing
 * from looking (eye) to proving (key) to erasing (bin). Contents are sorted by fate into three columns, and the
 * final action is press-and-hold, so one stray click can never delete.
 */
import { CircleCheck, Eraser, Eye, FileText, Gift, History, KeyRound, LifeBuoy, ShieldCheck, Star, Ticket, Trash2, TrendingDown, Users, X, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { CustomCheckbox } from '@web/components/shared/custom-checkbox';
import { DialogTitle } from '@web/components/ui/dialog';
import { DrawerTitle } from '@web/components/ui/drawer';
import { cn } from '@lab/utils';

import { useDeletionFlow, type Scenario } from '../kit/flow';
import type { KitT } from '../kit/i18n';
import { ACTION, Blockers, BUTTON, ChannelPicker, CodeEntry, LoadError, QUIET } from '../kit/parts';
import { Shell, type WindowProps } from '../kit/shell';

const HOLD_MS = 2000;
const R = 42;
const LENGTH = 2 * Math.PI * R;
const SEGMENT = LENGTH / 3;
const GAP = 12;

function Orbit({ t, step }: { t: KitT; step: 1 | 2 | 3 }) {
  const Icon = [Eye, KeyRound, Trash2][step - 1];
  return (
    <div className="relative size-16 shrink-0 md:size-24" role="img" aria-label={t.stepOf.replace('{n}', String(step))}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        {[0, 1, 2].map((index) => (
          <g key={index} transform={`rotate(${index * 120} 50 50)`}>
            <circle cx="50" cy="50" r={R} fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-surface-3" strokeDasharray={`${SEGMENT - GAP} ${LENGTH}`} strokeDashoffset={-GAP / 2} />
            <circle cx="50" cy="50" r={R} fill="none" strokeWidth="7" strokeLinecap="round"
              className={cn('transition-[stroke-dasharray,opacity] duration-700 motion-reduce:transition-none', step === 3 && index === 2 ? 'stroke-danger' : 'stroke-action', index < step ? 'opacity-100' : 'opacity-0')}
              strokeDasharray={`${index < step ? SEGMENT - GAP : 0} ${LENGTH}`} strokeDashoffset={-GAP / 2} />
          </g>
        ))}
      </svg>
      <span className={cn('absolute inset-3 flex items-center justify-center rounded-full md:inset-5', step === 3 ? 'bg-danger-soft text-danger-ink' : 'bg-action-soft text-action-ink')}>
        <Icon key={step} className="size-5 md:size-7" aria-hidden />
      </span>
    </div>
  );
}

function Column({ Icon, title, tone, children, className }: { Icon: LucideIcon; title: string; tone: 'danger' | 'ink' | 'success'; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('bg-surface-2 flex min-w-0 flex-col rounded-3xl p-3 md:p-4 [@media(max-height:780px)_and_(max-width:767px)]:p-2', className)}>
      <h3 className={cn('flex items-center gap-2 text-sm font-bold', tone === 'danger' ? 'text-danger-ink' : tone === 'success' ? 'text-success-ink' : 'text-brand-ink')}>
        <Icon className="size-5" aria-hidden />
        {title}
      </h3>
      {children}
    </section>
  );
}

function Line({ Icon, item, compact }: { Icon: LucideIcon; item: KitT['items']['promo']; compact: boolean }) {
  return (
    <li className={cn('bg-card flex items-center gap-2.5 rounded-xl px-3', compact ? 'py-1.5' : 'py-2', '[@media(max-height:780px)_and_(max-width:767px)]:py-1')}>
      <Icon className="text-ink-muted size-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="text-brand-ink block text-sm font-bold">{item.label}</span>
        <span className="text-ink-muted hidden text-xs font-medium md:block">{item.note}</span>
      </span>
      {item.value && <span className="text-brand-ink text-lg font-bold tabular-nums">{item.value}</span>}
    </li>
  );
}

function Board({ t, scenario, retry }: { t: KitT; scenario: Scenario; retry: () => void }) {
  if (scenario === 'error') return <LoadError t={t} onRetry={retry} />;
  const blocked = scenario === 'blocked';
  const names = [...t.columns, t.legalTitle];
  return (
    <div className="space-y-3">
      {blocked && <Blockers t={t} />}
      <div className={cn('grid gap-2.5 md:grid-cols-[1fr_1.25fr_0.85fr]', blocked && 'hidden md:grid')}>
        <Column Icon={TrendingDown} title={names[0]} tone="danger">
          <ul className={cn('mt-2 grid flex-1 grid-cols-2 gap-2 md:grid-cols-1')}>
            {([['promo', Gift], ['points', Star]] as const).map(([key, Icon]) => (
              <li key={key} className={cn('bg-card flex flex-col items-center justify-center rounded-2xl text-center', blocked ? 'py-1' : 'py-2')}>
                <span className="text-ink-muted flex items-center gap-1.5 text-xs font-bold"><Icon className="text-danger-ink size-4" aria-hidden />{t.items[key].label}</span>
                <span className={cn('text-brand-ink font-bold tracking-tight tabular-nums', blocked ? 'text-xl' : 'text-2xl md:text-4xl')}>{t.items[key].value}</span>
                <span className="text-ink-muted text-xs font-semibold">{t.items[key].unit}</span>
              </li>
            ))}
          </ul>
        </Column>
        <Column Icon={Eraser} title={names[1]} tone="ink">
          <ul className="mt-2 grid gap-1.5 md:gap-2">
            <Line Icon={Users} item={t.items.travellers} compact={blocked} />
            <Line Icon={Ticket} item={t.items.trips} compact={blocked} />
            <Line Icon={LifeBuoy} item={t.items.support} compact={blocked} />
            <Line Icon={History} item={t.items.activity} compact={blocked} />
          </ul>
        </Column>
        <Column Icon={ShieldCheck} title={names[2]} tone="success">
          <div className="mt-2 flex flex-1 items-center gap-3 md:flex-col md:justify-center md:text-center">
            <span className="bg-success-soft text-success-ink hidden size-14 items-center justify-center rounded-full md:flex">
              <FileText className="size-7" aria-hidden />
            </span>
            <p className="text-ink text-xs font-semibold md:text-sm">{t.legalText}</p>
          </div>
        </Column>
      </div>
    </div>
  );
}

/** Fills while held (pointer, Space or Enter); releasing early empties it. A timer drives it, not an animation. */
function HoldButton({ t, onDone }: { t: KitT; onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const stop = () => {
    clearInterval(timer.current);
    timer.current = undefined;
    setProgress(0);
  };
  const start = () => {
    if (timer.current) return;
    const from = Date.now();
    timer.current = setInterval(() => {
      const next = Math.min(1, (Date.now() - from) / HOLD_MS);
      setProgress(next);
      if (next === 1) {
        clearInterval(timer.current);
        onDone();
      }
    }, 30);
  };
  useEffect(() => () => clearInterval(timer.current), []);
  const keys = [' ', 'Enter'];
  return (
    <button type="button" className={cn(BUTTON, 'bg-danger relative touch-none overflow-hidden text-white select-none md:min-w-72')}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onBlur={stop}
      onKeyDown={(event) => { if (keys.includes(event.key)) { event.preventDefault(); if (!event.repeat) start(); } }}
      onKeyUp={(event) => { if (keys.includes(event.key)) { event.preventDefault(); stop(); } }}>
      <span aria-hidden className="absolute inset-y-0 start-0 bg-black/30" style={{ width: `${progress * 100}%` }} />
      <span className="relative flex items-center gap-2">
        <Trash2 className="size-4" aria-hidden />
        {progress > 0 ? t.holding : t.hold}
      </span>
    </button>
  );
}

function Countdown({ t }: { t: KitT }) {
  return (
    <ol className="relative grid gap-4 md:grid-cols-3 md:gap-0">
      {([[t.today, t.todayText], [t.grace, t.graceText], [t.eraseDate, t.eraseText]] as const).map(([title, text], index) => (
        <li key={title} className="flex gap-3 md:flex-col md:items-center md:text-center">
          <div className="relative flex shrink-0 justify-center md:w-full">
            {index < 2 && <span aria-hidden className="border-border-strong absolute start-1/2 top-1/2 hidden w-full border-t-2 border-dashed md:block" />}
            <span className={cn('relative z-10 flex size-12 items-center justify-center rounded-full text-base font-bold md:size-16',
              index === 0 ? 'bg-action text-action-foreground' : index === 1 ? 'border-border-strong bg-card text-brand-ink border-2' : 'bg-danger text-white')}>
              {index === 1 ? '30' : index === 0 ? <ShieldCheck className="size-6" aria-hidden /> : <Trash2 className="size-6" aria-hidden />}
            </span>
          </div>
          <div className="md:mt-3 md:px-3">
            <p className={cn('text-base font-bold', index === 2 ? 'text-danger-ink' : 'text-brand-ink')}>{title}</p>
            <p className="text-ink-muted mt-1 text-sm font-medium">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Sealed({ t, scenario, whatsappOn, wide, close, retry }: WindowProps) {
  const flow = useDeletionFlow(whatsappOn);
  const Title = wide ? DialogTitle : DrawerTitle;

  if (flow.step === 'done') {
    return (
      <div className="flex flex-col items-center gap-3 p-10 text-center md:h-[39rem] md:justify-center">
        <CircleCheck className="text-success-ink size-16" aria-hidden />
        <Title className="text-brand-ink text-xl font-bold">{t.doneTitle}</Title>
        <p className="text-ink-muted text-sm font-medium">{t.doneText}</p>
        <button type="button" onClick={close} className={cn(ACTION, 'mt-3 w-full max-w-sm')}>{t.signOut}</button>
      </div>
    );
  }

  const index = flow.step - 1;
  const blocked = scenario !== 'ready';
  return (
    <div className="flex min-h-0 flex-col md:h-[39rem] md:max-h-[calc(100dvh-2rem)]">
      <header className="flex items-center gap-3 px-4 pt-3 md:gap-5 md:px-8 md:pt-6">
        <Orbit t={t} step={flow.step} />
        <div className="min-w-0 flex-1">
          <Title className="text-brand-ink text-lg font-bold md:text-2xl">{t.titles[index]}</Title>
          <p className="text-ink-muted mt-0.5 text-xs font-medium md:text-sm">{flow.step === 2 && flow.sent ? t.sentSubtitle : t.subtitles[index]}</p>
          <ol className="mt-2 flex gap-2 text-xs font-bold md:text-sm">
            {t.steps.map((label, i) => (
              <li key={label} aria-current={i + 1 === flow.step ? 'step' : undefined}
                className={cn('rounded-full px-3 py-0.5', i + 1 === flow.step ? 'bg-action text-action-foreground' : i + 1 < flow.step ? 'bg-action-soft text-action-ink' : 'bg-surface-3 text-ink-muted')}>
                {label}
              </li>
            ))}
          </ol>
        </div>
        <button type="button" onClick={close} aria-label={t.close} className="hover:bg-surface-3 hidden size-9 shrink-0 cursor-pointer items-center justify-center self-start rounded-full md:flex">
          <X className="size-5" aria-hidden />
        </button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col justify-center px-4 py-3 md:px-8">
        {flow.step === 1 && <Board t={t} scenario={scenario} retry={retry} />}
        {flow.step === 2 && (flow.sent ? <CodeEntry t={t} flow={flow} /> : <div className="mx-auto w-full max-w-2xl"><ChannelPicker t={t} flow={flow} whatsappOn={whatsappOn} /></div>)}
        {flow.step === 3 && <Countdown t={t} />}
      </div>
      <footer className="border-border flex flex-col gap-2 border-t px-4 py-3 md:flex-row md:items-center md:justify-between md:px-8 md:py-4">
        <div className="min-w-0">
          {flow.step === 1 && !blocked && (
            <CustomCheckbox id="deletion-understand" checked={flow.understood} onChange={flow.setUnderstood} label={<span className="text-ink text-sm font-semibold">{t.understand}</span>} />
          )}
        </div>
        <div className={cn('shrink-0 gap-2 max-md:[&>button]:px-3 md:flex md:flex-row', flow.step === 3 ? 'flex flex-col-reverse' : 'grid grid-cols-2')}>
          <button type="button" className={QUIET} onClick={flow.step === 2 ? () => flow.setStep(1) : close}>{flow.step === 2 ? t.back : t.keep}</button>
          {flow.step === 1 && <button type="button" className={ACTION} disabled={blocked || !flow.understood} onClick={() => flow.setStep(2)}>{t.next}</button>}
          {flow.step === 2 && (flow.sent
            ? <button type="button" className={ACTION} disabled={flow.code.length !== 6} onClick={flow.check}>{t.verify}</button>
            : <button type="button" className={ACTION} onClick={flow.send}>{t.send}</button>)}
          {flow.step === 3 && <HoldButton t={t} onDone={() => flow.setStep('done')} />}
        </div>
      </footer>
    </div>
  );
}

export default function Page() {
  return (
    <Shell dialogClass="bg-card block w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-[1.75rem] border-0 p-0 sm:max-w-[62rem]">
      {(props) => <Sealed {...props} />}
    </Shell>
  );
}
