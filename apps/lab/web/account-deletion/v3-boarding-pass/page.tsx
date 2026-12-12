/**
 * v3 "boarding pass": the window is a ticket with a tear-off stub. The stepper is a flight route: three waypoints
 * joined by arcs, and a plane that flies to the current one. The stub holds who, when, and the next action.
 */
import { Check, CircleCheck, FileText, Gift, History, LifeBuoy, Plane, Star, Ticket, Users, X, type LucideIcon } from 'lucide-react';

import { CustomCheckbox } from '@web/components/shared/custom-checkbox';
import { DialogTitle } from '@web/components/ui/dialog';
import { DrawerTitle } from '@web/components/ui/drawer';
import { cn } from '@lab/utils';

import { useDeletionFlow, type Flow, type Scenario } from '../kit/flow';
import type { KitT } from '../kit/i18n';
import { ACTION, Blockers, BUTTON, ChannelPicker, CodeEntry, DANGER, LoadError } from '../kit/parts';
import { Shell, type WindowProps } from '../kit/shell';

const ON_STUB = cn(BUTTON, 'border border-white/35 text-white hover:bg-white/10');
const WAYPOINTS = [16.667, 50, 83.333];

function Route({ t, step }: { t: KitT; step: 1 | 2 | 3 }) {
  return (
    <div className="relative" aria-label={t.stepOf.replace('{n}', String(step))}>
      {/* Two arcs between the three waypoints; the flown ones turn solid. Mirrored in RTL. */}
      <svg viewBox="0 0 600 40" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-10 w-full rtl:-scale-x-100" aria-hidden>
        {['M118 30 Q200 -6 282 30', 'M318 30 Q400 -6 482 30'].map((d, index) => (
          <path key={d} d={d} fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke"
            className={cn(step > index + 1 ? 'stroke-action' : 'stroke-border-strong')}
            strokeDasharray={step > index + 1 ? undefined : '3 6'} strokeLinecap="round" />
        ))}
      </svg>
      <span aria-hidden className="absolute top-[14px] z-10 -ms-4 flex size-8 items-center justify-center rounded-full transition-[inset-inline-start] duration-700 ease-in-out motion-reduce:transition-none"
        style={{ insetInlineStart: `${WAYPOINTS[step - 1]}%` }}>
        <span className="bg-action text-action-foreground ring-action/25 flex size-8 items-center justify-center rounded-full ring-4">
          <span className="rtl:-scale-x-100"><Plane className="size-4 rotate-45 fill-current" /></span>
        </span>
      </span>
      <ol className="grid grid-cols-3 pt-[22px]">
        {t.steps.map((label, index) => {
          const n = index + 1;
          return (
            <li key={label} aria-current={n === step ? 'step' : undefined} className="flex flex-col items-center gap-2">
              <span className={cn('flex size-4 items-center justify-center rounded-full border-2',
                n < step ? 'bg-action border-action text-action-foreground' : 'bg-card border-border-strong')}>
                {n < step && <Check className="size-2.5 stroke-[4]" aria-hidden />}
              </span>
              <span className={cn('text-xs font-bold md:text-sm', n === step ? 'text-brand-ink' : 'text-ink-muted')}>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Manifest({ t, scenario, retry }: { t: KitT; scenario: Scenario; retry: () => void }) {
  if (scenario === 'error') return <LoadError t={t} onRetry={retry} />;
  const rows: [keyof KitT['items'], LucideIcon, keyof KitT['outcome']][] = [
    ['promo', Gift, 'lost'], ['points', Star, 'lost'], ['travellers', Users, 'deleted'],
    ['trips', Ticket, 'hidden'], ['support', LifeBuoy, 'deleted'], ['activity', History, 'deleted'],
  ];
  const blocked = scenario === 'blocked';
  return (
    <div className="space-y-3">
      {blocked && <Blockers t={t} />}
      <ul className={cn('grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3', blocked && '[@media(max-height:780px)_and_(max-width:767px)]:hidden')}>
        {rows.map(([key, Icon, outcome]) => {
          const item = t.items[key];
          return (
            <li key={key} className={cn('bg-card p-3 [@media(max-height:780px)_and_(max-width:767px)]:px-3 [@media(max-height:780px)_and_(max-width:767px)]:py-1.5', blocked ? 'md:py-2' : 'md:p-3.5')}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted flex min-w-0 items-center gap-1.5 text-xs font-bold">
                  <Icon className="text-action-ink size-4 shrink-0" aria-hidden />
                  <span className="truncate">{item.label}</span>
                </span>
              </div>
              <p className={cn('text-brand-ink mt-1 flex items-baseline gap-1 font-bold tabular-nums', blocked ? 'text-base' : 'text-2xl')}>
                {item.value ? (<><span>{item.value}</span><span className="text-sm">{item.unit}</span></>) : <span>{t.all}</span>}
              </p>
              <p className={cn('text-ink-muted text-xs font-medium', blocked && 'hidden md:block', '[@media(max-height:780px)_and_(max-width:767px)]:hidden')}>{item.note}</p>
              <p className={cn('mt-1.5 text-xs font-bold', outcome === 'hidden' ? 'text-ink' : 'text-danger-ink')}>{t.outcome[outcome]}</p>
            </li>
          );
        })}
      </ul>
      {!blocked && (
        <p className="bg-success-soft text-success-ink flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold md:text-sm">
          <FileText className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span><b>{t.legalTitle}:</b> {t.legalText}</span>
        </p>
      )}
    </div>
  );
}

function Timeline({ t }: { t: KitT }) {
  const stops = [[t.today, t.todayText], [t.grace, t.graceText], [t.eraseDate, t.eraseText]];
  return (
    <ol className="grid gap-3 sm:grid-cols-3">
      {stops.map(([title, text], index) => (
        <li key={title} className="border-border bg-surface-2 rounded-2xl border p-4">
          <span className={cn('mb-3 block h-1.5 rounded-full', index === 0 ? 'bg-action' : index === 1 ? 'bg-border-strong' : 'bg-danger')} />
          <p className={cn('text-base font-bold', index === 2 ? 'text-danger-ink' : 'text-brand-ink')}>{title}</p>
          <p className="text-ink-muted mt-1 text-sm font-medium">{text}</p>
        </li>
      ))}
    </ol>
  );
}

function StubActions({ t, flow, scenario, close }: { t: KitT; flow: Flow; scenario: Scenario; close: () => void }) {
  const blocked = scenario !== 'ready';
  return (
    <div className="grid grid-cols-2 gap-2 md:flex md:flex-col md:gap-2.5">
      {flow.step === 1 && <button type="button" className={ACTION} disabled={blocked || !flow.understood} onClick={() => flow.setStep(2)}>{t.next}</button>}
      {flow.step === 2 && (flow.sent
        ? <button type="button" className={ACTION} disabled={flow.code.length !== 6} onClick={flow.check}>{t.verify}</button>
        : <button type="button" className={ACTION} onClick={flow.send}>{t.send}</button>)}
      {flow.step === 3 && <button type="button" className={DANGER} onClick={() => flow.setStep('done')}>{t.confirm}</button>}
      <button type="button" className={ON_STUB} onClick={flow.step === 2 ? () => flow.setStep(1) : close}>{flow.step === 2 ? t.back : t.keep}</button>
    </div>
  );
}

function Ticketed({ t, scenario, whatsappOn, wide, close, retry }: WindowProps) {
  const flow = useDeletionFlow(whatsappOn);
  const Title = wide ? DialogTitle : DrawerTitle;

  if (flow.step === 'done') {
    return (
      <div className="bg-card mx-auto flex w-full flex-col items-center gap-3 rounded-3xl p-10 text-center md:max-w-lg">
        <CircleCheck className="text-success-ink size-16" aria-hidden />
        <Title className="text-brand-ink text-xl font-bold">{t.doneTitle}</Title>
        <p className="text-ink-muted text-sm font-medium">{t.doneText}</p>
        <button type="button" onClick={close} className={cn(ACTION, 'mt-3 w-full')}>{t.signOut}</button>
      </div>
    );
  }

  const index = flow.step - 1;
  return (
    <div className="flex min-h-0 flex-col md:h-[39rem] md:max-h-[calc(100dvh-2rem)] md:flex-row">
      <section className="bg-card flex min-w-0 flex-1 flex-col gap-3 px-4 py-3 md:gap-4 md:rounded-3xl md:px-7 md:py-5">
        <Route t={t} step={flow.step} />
        <div className="border-border border-t border-dashed pt-3 md:pt-4">
          <Title className="text-brand-ink text-xl font-bold md:text-2xl">{t.titles[index]}</Title>
          <p className="text-ink-muted mt-1 text-sm font-medium">{flow.step === 2 && flow.sent ? t.sentSubtitle : t.subtitles[index]}</p>
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-center">
          {flow.step === 1 && <Manifest t={t} scenario={scenario} retry={retry} />}
          {flow.step === 2 && (flow.sent ? <CodeEntry t={t} flow={flow} /> : <ChannelPicker t={t} flow={flow} whatsappOn={whatsappOn} />)}
          {flow.step === 3 && <Timeline t={t} />}
        </div>
        {flow.step === 1 && scenario === 'ready' && (
          <CustomCheckbox id="deletion-understand" checked={flow.understood} onChange={flow.setUnderstood} label={<span className="text-ink text-sm font-semibold">{t.understand}</span>} />
        )}
      </section>

      {/* The perforation: both pieces are rounded, so their corners cut the two notches. */}
      <div aria-hidden className="bg-card relative hidden w-px md:my-7 md:block">
        <span className="border-border-strong absolute inset-y-0 start-0 border-s-2 border-dashed" />
      </div>

      <aside className="bg-surface-brand relative flex shrink-0 flex-col gap-4 px-4 py-3 text-white md:w-72 md:rounded-3xl md:p-6">
        <button type="button" onClick={close} aria-label={t.close} className="absolute end-3 top-3 hidden size-9 cursor-pointer items-center justify-center rounded-full hover:bg-white/10 md:flex">
          <X className="size-5" aria-hidden />
        </button>
        <div className="hidden md:block">
          <span className="flex size-12 items-center justify-center rounded-full bg-white/12 text-sm font-bold">{t.initials}</span>
          <p className="mt-3 text-lg font-bold">{t.holder}</p>
          <p className="text-sm text-white/70">{t.since}</p>
        </div>
        <div className="hidden border-t border-dashed border-white/30 pt-4 md:block">
          <p className="text-sm text-white/70">{t.eraseTitle}</p>
          <p className="mt-1 text-2xl font-bold">{t.eraseDate}</p>
          <p className="mt-1 text-sm text-white/70">{t.grace}</p>
        </div>
        {/* A barcode drawn from bars: ticket vernacular, hidden from assistive tech. */}
        <div aria-hidden className="hidden h-10 items-stretch gap-[3px] opacity-60 md:flex" dir="ltr">
          {[3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 2, 4, 1, 3, 1, 2, 1, 1, 4, 2, 1, 3, 1, 2, 2, 1, 3, 1].map((width, i) => (
            <span key={i} className="bg-white" style={{ width }} />
          ))}
        </div>
        <div className="mt-auto">
          <StubActions t={t} flow={flow} scenario={scenario} close={close} />
        </div>
      </aside>
    </div>
  );
}

export default function Page() {
  return (
    <Shell dialogClass="block w-[calc(100%-2rem)] gap-0 overflow-visible border-0 bg-transparent p-0 shadow-none sm:max-w-[64rem]">
      {(props) => <Ticketed {...props} />}
    </Shell>
  );
}
