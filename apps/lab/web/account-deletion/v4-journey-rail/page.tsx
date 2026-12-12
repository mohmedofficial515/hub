/**
 * v4 "journey rail": a brand rail beside the content. The stepper is a vertical story: each finished step writes
 * what the customer did under its name. Contents are a bento where money and points are the large tiles, and the
 * last step draws the 30 grace days one by one.
 */
import { CircleCheck, FileText, Gift, History, KeyRound, LifeBuoy, ScanSearch, Star, Ticket, Trash2, Users, X, Check, type LucideIcon } from 'lucide-react';

import { CustomCheckbox } from '@web/components/shared/custom-checkbox';
import { DialogTitle } from '@web/components/ui/dialog';
import { DrawerTitle } from '@web/components/ui/drawer';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';

import { DESTINATION, useDeletionFlow, type Flow, type Scenario } from '../kit/flow';
import type { KitT } from '../kit/i18n';
import { ACTION, Blockers, ChannelPicker, CodeEntry, DANGER, LoadError, QUIET } from '../kit/parts';
import { Shell, type WindowProps } from '../kit/shell';

const STEP_ICONS: LucideIcon[] = [ScanSearch, KeyRound, Trash2];

function recap(t: KitT, flow: Flow, n: number, ar: boolean): string | null {
  if (n === 1) return ar ? 'وافقت على خسارة 25.00 US$ و2,450 نقطة' : 'Accepted losing US$25.00 and 2,450 points';
  if (n === 2) return `${flow.channel === 'whatsapp' ? t.whatsapp : t.email} ⁦${DESTINATION[flow.channel]}⁩`;
  return null;
}

function Rail({ t, flow, close }: { t: KitT; flow: Flow; close: () => void }) {
  const ar = useLocale() === 'ar';
  const step = flow.step as 1 | 2 | 3;
  return (
    <aside className="bg-surface-brand flex shrink-0 flex-col px-4 py-3 text-white md:w-[17.5rem] md:p-6">
      <div className="hidden items-center gap-3 md:flex">
        <span className="flex size-11 items-center justify-center rounded-full bg-white/12 text-sm font-bold">{t.initials}</span>
        <span>
          <span className="block text-sm font-bold">{t.holder}</span>
          <span className="block text-xs text-white/65">{t.since}</span>
        </span>
      </div>
      <ol className="flex md:mt-9 md:flex-col" aria-label={t.stepOf.replace('{n}', String(step))}>
        {t.steps.map((label, index) => {
          const n = index + 1;
          const done = n < step;
          const current = n === step;
          const Icon = done ? Check : STEP_ICONS[index];
          return (
            <li key={label} aria-current={current ? 'step' : undefined} className="relative flex flex-1 flex-col items-center gap-1.5 md:min-h-28 md:flex-none md:flex-row md:items-start md:gap-3.5">
              {n < 3 && (
                <span aria-hidden className="absolute start-[calc(50%+1.5rem)] top-[1.1rem] h-0.5 w-[calc(100%-3rem)] overflow-hidden bg-white/20 md:start-[1.3rem] md:top-12 md:h-[calc(100%-3.5rem)] md:w-0.5">
                  <span className={cn('bg-action-ink block size-full origin-top transition-transform duration-500 motion-reduce:transition-none', done ? 'scale-100' : 'scale-0')} />
                </span>
              )}
              <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-2xl transition-colors md:size-11',
                current ? 'text-surface-brand bg-white' : done ? 'bg-action text-action-foreground' : 'border border-white/30 text-white/60')}>
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 text-center md:pt-2 md:text-start">
                <span className={cn('block text-xs font-bold md:text-base', current || done ? 'text-white' : 'text-white/60')}>{label}</span>
                {done && <span className="mt-1 hidden text-xs leading-relaxed text-white/75 md:block">{recap(t, flow, n, ar)}</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="mt-auto hidden rounded-2xl bg-white/10 p-4 md:block">
        <p className="text-xs text-white/70">{t.eraseTitle}</p>
        <p className="text-lg font-bold">{t.eraseDate}</p>
      </div>
      <button type="button" onClick={close} className="mt-3 hidden min-h-11 cursor-pointer rounded-lg border border-white/30 text-sm font-bold hover:bg-white/10 md:block">
        {t.keep}
      </button>
    </aside>
  );
}

function BigTile({ item, outcome, Icon, small }: { item: KitT['items']['promo']; outcome: string; Icon: LucideIcon; small: boolean }) {
  return (
    <li className={cn('bg-surface-2 col-span-2 flex flex-col rounded-3xl p-3.5 md:col-span-2', !small && 'md:p-5', '[@media(max-height:780px)_and_(max-width:767px)]:p-2.5')}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-ink flex items-center gap-2 text-sm font-bold">
          <Icon className="text-action-ink size-5 max-[380px]:hidden" aria-hidden />
          {item.label}
        </span>
        <span className="bg-danger-soft text-danger-ink rounded-full px-2.5 py-0.5 text-xs font-bold">{outcome}</span>
      </div>
      <p className={cn('text-brand-ink mt-2 flex items-baseline gap-1.5 font-bold tracking-tight tabular-nums', small ? 'text-2xl' : 'text-3xl md:text-5xl', '[@media(max-height:780px)_and_(max-width:767px)]:mt-1 [@media(max-height:780px)_and_(max-width:767px)]:text-2xl')}>
        {item.value}
        <span className="text-base">{item.unit}</span>
      </p>
      <p className="text-ink-muted mt-1 text-xs font-medium [@media(max-height:780px)_and_(max-width:767px)]:hidden">{item.note}</p>
    </li>
  );
}

function Bento({ t, scenario, retry }: { t: KitT; scenario: Scenario; retry: () => void }) {
  if (scenario === 'error') return <LoadError t={t} onRetry={retry} />;
  const blocked = scenario === 'blocked';
  const small: [keyof KitT['items'], LucideIcon, keyof KitT['outcome']][] = [
    ['travellers', Users, 'deleted'], ['trips', Ticket, 'hidden'], ['support', LifeBuoy, 'deleted'], ['activity', History, 'deleted'],
  ];
  return (
    <div className="space-y-3">
      {blocked && <Blockers t={t} />}
      <ul className="grid grid-cols-4 gap-2.5">
        <BigTile item={t.items.promo} outcome={t.outcome.lost} Icon={Gift} small={blocked} />
        <BigTile item={t.items.points} outcome={t.outcome.lost} Icon={Star} small={blocked} />
        {small.map(([key, Icon, outcome]) => (
          <li key={key} className={cn('border-border col-span-2 rounded-2xl border p-3 md:col-span-1 [@media(max-height:780px)_and_(max-width:767px)]:p-2', blocked && 'hidden md:block')}>
            <Icon className="text-action-ink size-5 [@media(max-height:780px)_and_(max-width:767px)]:hidden" aria-hidden />
            <p className="text-brand-ink mt-1.5 text-sm font-bold">
              {t.items[key].value && <span className="me-1 text-lg tabular-nums">{t.items[key].value}</span>}
              {t.items[key].label}
            </p>
            {!blocked && <p className="text-ink-muted text-xs font-medium [@media(max-height:780px)_and_(max-width:767px)]:hidden">{t.items[key].note}</p>}
            <p className={cn('mt-1.5 text-xs font-bold', outcome === 'hidden' ? 'text-ink' : 'text-danger-ink')}>{t.outcome[outcome]}</p>
          </li>
        ))}
      </ul>
      {!blocked && (
        <p className="text-ink flex items-start gap-2.5 px-1 text-xs font-medium md:text-sm">
          <FileText className="text-success-ink mt-0.5 size-4 shrink-0" aria-hidden />
          <span><b className="text-success-ink">{t.legalTitle}:</b> {t.legalText}</span>
        </p>
      )}
    </div>
  );
}

function GraceDays({ t }: { t: KitT }) {
  return (
    <div className="space-y-4">
      <div className="bg-surface-2 rounded-3xl p-4 md:p-5">
        <div className="grid grid-cols-10 gap-1.5 md:gap-2" aria-hidden>
          {Array.from({ length: 30 }, (_, index) => (
            <span key={index} className={cn('flex h-8 items-center justify-center rounded-lg text-xs font-bold tabular-nums md:h-10',
              index === 0 ? 'bg-action text-action-foreground' : index === 29 ? 'bg-danger text-white' : 'bg-card text-ink-muted border-border border')}>
              {index === 29 ? <Trash2 className="size-4" /> : index + 1}
            </span>
          ))}
        </div>
        <div className="mt-3 flex justify-between gap-3 text-sm font-bold">
          <span className="text-action-ink">{t.today}</span>
          <span className="text-danger-ink">{t.eraseDate}</span>
        </div>
      </div>
      <ul className="grid gap-3 sm:grid-cols-3">
        {[[t.today, t.todayText], [t.grace, t.graceText], [t.eraseTitle, t.eraseText]].map(([title, text]) => (
          <li key={title}>
            <p className="text-brand-ink text-sm font-bold">{title}</p>
            <p className="text-ink-muted mt-0.5 text-sm font-medium">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Journey({ t, scenario, whatsappOn, wide, close, retry }: WindowProps) {
  const flow = useDeletionFlow(whatsappOn);
  const Title = wide ? DialogTitle : DrawerTitle;

  if (flow.step === 'done') {
    return (
      <div className="bg-card flex flex-col items-center gap-3 p-10 text-center md:h-[39rem] md:justify-center">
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
    <div className="flex min-h-0 flex-col md:h-[39rem] md:max-h-[calc(100dvh-2rem)] md:flex-row">
      <Rail t={t} flow={flow} close={close} />
      <section className="flex min-w-0 flex-1 flex-col gap-3 px-4 py-3 md:gap-4 md:px-7 md:py-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Title className="text-brand-ink text-xl font-bold md:text-2xl">{t.titles[index]}</Title>
            <p className="text-ink-muted mt-1 text-sm font-medium">{flow.step === 2 && flow.sent ? t.sentSubtitle : t.subtitles[index]}</p>
          </div>
          <button type="button" onClick={close} aria-label={t.close} className="hover:bg-surface-3 hidden size-9 shrink-0 cursor-pointer items-center justify-center rounded-full md:flex">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-center">
          {flow.step === 1 && <Bento t={t} scenario={scenario} retry={retry} />}
          {flow.step === 2 && (flow.sent ? <CodeEntry t={t} flow={flow} /> : <ChannelPicker t={t} flow={flow} whatsappOn={whatsappOn} />)}
          {flow.step === 3 && <GraceDays t={t} />}
        </div>
        <footer className="border-border flex flex-col gap-2 border-t pt-3 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            {flow.step === 1 && !blocked && (
              <CustomCheckbox id="deletion-understand" checked={flow.understood} onChange={flow.setUnderstood} label={<span className="text-ink text-sm font-semibold">{t.understand}</span>} />
            )}
          </div>
          <div className={cn('shrink-0 gap-2 max-md:[&>button]:px-3 md:flex md:flex-row', flow.step === 3 ? 'flex flex-col-reverse' : 'grid grid-cols-2')}>
            <button type="button" className={cn(QUIET, flow.step !== 2 && 'md:hidden')} onClick={flow.step === 2 ? () => flow.setStep(1) : close}>
              {flow.step === 2 ? t.back : t.keep}
            </button>
            {flow.step === 1 && <button type="button" className={ACTION} disabled={blocked || !flow.understood} onClick={() => flow.setStep(2)}>{t.next}</button>}
            {flow.step === 2 && (flow.sent
              ? <button type="button" className={ACTION} disabled={flow.code.length !== 6} onClick={flow.check}>{t.verify}</button>
              : <button type="button" className={ACTION} onClick={flow.send}>{t.send}</button>)}
            {flow.step === 3 && <button type="button" className={DANGER} onClick={() => flow.setStep('done')}>{t.confirm}</button>}
          </div>
        </footer>
      </section>
    </div>
  );
}

export default function Page() {
  return (
    <Shell dialogClass="bg-card block w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-[1.75rem] border-0 p-0 sm:max-w-[64rem]">
      {(props) => <Journey {...props} />}
    </Shell>
  );
}
