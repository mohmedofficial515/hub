import { useEffect, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CircleCheck,
  FileText,
  Gift,
  LifeBuoy,
  Mail,
  MessageCircle,
  Plane,
  Star,
  Trash2,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { CustomCheckbox } from '@web/components/shared/custom-checkbox';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@web/components/ui/dialog';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@web/components/ui/drawer';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';

import { messages } from './i18n';

type Scenario = 'ready' | 'blocked' | 'error';
type Step = 1 | 2 | 3 | 'done';
type Channel = 'whatsapp' | 'email';
type T = (typeof messages)['ar'];

const DESTINATION: Record<Channel, string> = { whatsapp: '+20 10 •••• ••42', email: 'm•••••@example.com' };
const RESEND_SECONDS = 60;

const BUTTON =
  'min-h-11 cursor-pointer rounded-lg px-6 py-2.5 font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50';
const QUIET = cn(BUTTON, 'border-border-strong text-ink hover:bg-surface-3 border');
const DANGER = cn(BUTTON, 'bg-danger text-white');
const ACTION = cn(BUTTON, 'bg-action hover:bg-action-hover text-action-foreground');

function useDesktop() {
  const [desktop, setDesktop] = useState(() => window.matchMedia('(min-width: 640px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 640px)');
    const update = () => setDesktop(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return desktop;
}

function Row({
  icon: Icon,
  text,
  badge,
  tone,
  value,
}: {
  icon: LucideIcon;
  text: string[];
  badge: string;
  tone: 'danger' | 'neutral' | 'success';
  value?: string;
}) {
  return (
    <li className="border-border bg-surface-2 flex items-start gap-3 rounded-2xl border p-3.5">
      <span className="bg-secondary/10 text-secondary flex size-10 shrink-0 items-center justify-center rounded-lg">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-brand-ink text-sm font-bold">{text[0]}</p>
        <p className="text-ink-muted mt-0.5 text-xs leading-relaxed font-medium">{text[1]}</p>
        {value && (
          <p className="text-brand-ink mt-1 text-lg font-bold">
            <bdi dir="ltr">{value}</bdi>
          </p>
        )}
      </div>
      <span
        className={cn(
          'shrink-0 rounded-md px-2 py-1 text-xs font-bold',
          tone === 'danger' && 'bg-danger-soft text-danger-ink',
          tone === 'neutral' && 'bg-surface-3 text-ink',
          tone === 'success' && 'bg-success-soft text-success-ink',
        )}
      >
        {badge}
      </span>
    </li>
  );
}

function Stepper({ t, step }: { t: T; step: 1 | 2 | 3 }) {
  return (
    <ol className="flex items-center gap-2" aria-label={t.stepOf.replace('{n}', String(step))}>
      {t.steps.map((label, index) => {
        const n = index + 1;
        return (
          <li key={label} className="flex flex-1 flex-col gap-1.5" aria-current={n === step ? 'step' : undefined}>
            <span className={cn('h-1.5 rounded-full', n <= step ? 'bg-action' : 'bg-surface-3')} />
            <span className={cn('text-xs font-bold', n === step ? 'text-brand-ink' : 'text-ink-muted')}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Review({ t, scenario, onRetry }: { t: T; scenario: Scenario; onRetry: () => void }) {
  const r = t.review;
  if (scenario === 'error') {
    return (
      <div role="alert" className="border-destructive/30 bg-destructive/5 text-destructive rounded-md border px-4 py-3 text-sm font-semibold">
        {r.loadError}
        <button type="button" onClick={onRetry} className="ms-2 cursor-pointer underline">
          {r.retry}
        </button>
      </div>
    );
  }
  return (
    <>
      {scenario === 'blocked' && (
        <section role="alert" className="border-border bg-card mb-4 rounded-2xl border p-4">
          <h3 className="text-danger-ink flex items-center gap-2 text-sm font-bold">
            <AlertTriangle className="size-5" aria-hidden />
            {r.blockedTitle}
          </h3>
          <p className="text-ink-muted mt-1 text-xs font-medium">{r.blockedText}</p>
          <ul className="mt-3 space-y-3">
            {r.blockers.map((blocker) => (
              <li key={blocker.title} className="border-border border-t pt-3">
                <p className="text-brand-ink text-sm font-bold">{blocker.title}</p>
                <p className="text-ink-muted text-xs font-medium">{blocker.text}</p>
                <a href="#" onClick={(e) => e.preventDefault()} className="text-action-ink mt-1 inline-flex min-h-8 items-center gap-1 text-sm font-bold hover:underline">
                  {blocker.link}
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ul className="space-y-2.5">
        <Row icon={Gift} text={r.rows.promo} value={r.promoValue} badge={r.badge.lost} tone="danger" />
        <Row icon={Star} text={r.rows.points} badge={r.badge.lost} tone="danger" />
        <Row icon={Users} text={r.rows.travellers} badge={r.badge.deleted} tone="danger" />
        <Row icon={Plane} text={r.rows.trips} badge={r.badge.hidden} tone="neutral" />
        <Row icon={LifeBuoy} text={r.rows.support} badge={r.badge.deleted} tone="danger" />
        <Row icon={FileText} text={r.rows.legal} badge={r.badge.kept} tone="success" />
      </ul>
    </>
  );
}

function Verify({
  t,
  whatsapp,
  channel,
  setChannel,
  sent,
  setSent,
  code,
  setCode,
  wrong,
}: {
  t: T;
  whatsapp: boolean;
  channel: Channel;
  setChannel: (value: Channel) => void;
  sent: boolean;
  setSent: (value: boolean) => void;
  code: string;
  setCode: (value: string) => void;
  wrong: boolean;
}) {
  const v = t.verify;
  const [wait, setWait] = useState(RESEND_SECONDS);
  useEffect(() => {
    if (!sent || wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [sent, wait]);

  if (!sent) {
    const options: [Channel, LucideIcon, string][] = [
      ...(whatsapp ? ([['whatsapp', MessageCircle, v.whatsapp]] as [Channel, LucideIcon, string][]) : []),
      ['email', Mail, v.email],
    ];
    return (
      <div className="space-y-3">
        {!whatsapp && <p className="text-ink-muted text-sm font-medium">{v.noWhatsapp}</p>}
        <div role="radiogroup" aria-label={v.subtitle} className="space-y-2.5">
          {options.map(([id, Icon, label]) => {
            const active = channel === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setChannel(id)}
                className={cn(
                  'bg-card flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-4 text-start',
                  active ? 'border-action ring-action ring-1' : 'border-border-strong',
                )}
              >
                <span className="bg-action-soft text-action-ink flex size-11 shrink-0 items-center justify-center rounded-lg">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-brand-ink block text-sm font-bold">{label}</span>
                  <bdi dir="ltr" className="text-ink-muted block text-sm font-medium">{DESTINATION[id]}</bdi>
                </span>
                <span className={cn('flex size-5 items-center justify-center rounded-full border', active ? 'bg-action border-action text-white' : 'border-border-strong')}>
                  {active && <Check className="size-3.5" aria-hidden />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-center">
      <p className="text-ink-muted text-sm font-medium">
        {v.sentTo}{' '}
        <bdi dir="ltr" className="text-ink font-bold">{DESTINATION[channel]}</bdi>
      </p>
      <div className="relative mx-auto w-fit" dir="ltr">
        <div className="flex gap-2" aria-hidden>
          {Array.from({ length: 6 }, (_, index) => (
            <span
              key={index}
              className={cn(
                'bg-card text-ink flex h-14 w-11 items-center justify-center rounded-md border text-2xl font-bold tabular-nums',
                wrong ? 'border-danger bg-danger-soft' : code[index] ? 'border-action' : 'border-border-strong',
                index === Math.min(code.length, 5) && !wrong && 'border-action ring-action ring-1',
              )}
            >
              {code[index]}
            </span>
          ))}
        </div>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label={v.codeLabel}
          autoFocus
          className="absolute inset-0 h-full w-full cursor-text opacity-0"
        />
      </div>
      <p role="alert" className="text-danger-ink min-h-5 text-sm font-semibold">{wrong ? v.wrong : ''}</p>
      <p className="bg-warning-soft text-warning-ink rounded-md px-4 py-3 text-sm font-semibold">{v.warning}</p>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
        <button type="button" disabled={wait > 0} onClick={() => { setCode(''); setWait(RESEND_SECONDS); }} className="text-ink min-h-11 cursor-pointer disabled:cursor-default disabled:opacity-60">
          {wait > 0 ? v.resendIn.replace('{s}', String(wait)) : v.resend}
        </button>
        <button type="button" onClick={() => { setSent(false); setCode(''); setWait(RESEND_SECONDS); }} className="text-action-ink min-h-11 cursor-pointer hover:underline">
          {v.change}
        </button>
      </div>
      <p className="text-ink-subtle text-xs">{v.demo}</p>
    </div>
  );
}

function Flow({ t, scenario, whatsapp, close, retry, title, description }: {
  t: T;
  scenario: Scenario;
  whatsapp: boolean;
  close: () => void;
  retry: () => void;
  title: (text: string) => ReactNode;
  description: (text: string) => ReactNode;
}) {
  const [step, setStep] = useState<Step>(1);
  const [understood, setUnderstood] = useState(false);
  const [channel, setChannel] = useState<Channel>(whatsapp ? 'whatsapp' : 'email');
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);

  if (step === 'done') {
    return (
      <div className="flex flex-col items-center gap-3 p-7 text-center">
        <CircleCheck className="text-success-ink size-16" aria-hidden />
        {title(t.done.title)}
        {description(t.done.text)}
        <button type="button" onClick={close} className={cn(ACTION, 'mt-3 w-full')}>{t.done.action}</button>
      </div>
    );
  }

  const heading = step === 1 ? t.review : step === 2 ? t.verify : t.confirm;
  const blocked = scenario !== 'ready';

  return (
    <div className="flex max-h-[inherit] min-h-0 flex-col">
      <header className="border-border space-y-4 border-b border-dashed px-5 pt-6 pb-4 sm:px-7">
        <div className="space-y-1 pe-8 text-start">
          {title(heading.title)}
          {description(step === 2 && sent ? t.verify.sentSubtitle : heading.subtitle)}
        </div>
        <Stepper t={t} step={step} />
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-7">
        {step === 1 && <Review t={t} scenario={scenario} onRetry={retry} />}
        {step === 2 && (
          <Verify t={t} whatsapp={whatsapp} channel={channel} setChannel={setChannel} sent={sent} setSent={setSent}
            code={code} setCode={(value) => { setCode(value); setWrong(false); }} wrong={wrong} />
        )}
        {step === 3 && (
          <ul className="space-y-3">
            {t.confirm.points.map((point) => (
              <li key={point} className="border-border bg-surface-2 text-ink flex gap-3 rounded-2xl border p-4 text-sm font-semibold">
                <AlertTriangle className="text-danger-ink mt-0.5 size-5 shrink-0" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        )}
      </div>

      <footer className="border-border border-t px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-7">
        {step === 1 && !blocked && (
          <div className="mb-2">
            <CustomCheckbox id="deletion-understand" checked={understood} onChange={setUnderstood} label={<span className="text-ink text-sm font-semibold">{t.review.understand}</span>} />
          </div>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          <button type="button" className={QUIET} onClick={step === 1 || step === 3 ? close : () => setStep(1)}>
            {step === 2 ? t.back : t.keep}
          </button>
          {step === 1 && (
            <button type="button" className={ACTION} disabled={blocked || !understood} onClick={() => setStep(2)}>{t.next}</button>
          )}
          {step === 2 && (sent ? (
            <button type="button" className={ACTION} disabled={code.length !== 6} onClick={() => (code === '123456' ? setStep(3) : setWrong(true))}>{t.next}</button>
          ) : (
            <button type="button" className={ACTION} onClick={() => setSent(true)}>{t.verify.send}</button>
          ))}
          {step === 3 && (
            <button type="button" className={DANGER} onClick={() => setStep('done')}>{t.confirm.action}</button>
          )}
        </div>
      </footer>
    </div>
  );
}

export default function Page() {
  const t = useT(messages);
  const desktop = useDesktop();
  const [open, setOpen] = useState(false);
  const [scenario, setScenario] = useState<Scenario>('ready');
  const [whatsapp, setWhatsapp] = useState(true);

  const flow = (Title: typeof DialogTitle, Description: typeof DialogDescription) => (
    <Flow
      t={t}
      scenario={scenario}
      whatsapp={whatsapp}
      close={() => setOpen(false)}
      retry={() => setScenario('ready')}
      title={(text) => <Title className="text-brand-ink text-lg font-bold">{text}</Title>}
      description={(text) => <Description className="text-ink-muted text-sm font-medium">{text}</Description>}
    />
  );

  return (
    <main className="bg-surface-2 text-ink min-h-dvh px-4 py-10">
      {/* Lab controls: not part of the design */}
      <div className="border-border-strong mx-auto mb-6 flex max-w-3xl flex-wrap items-center gap-2 rounded-lg border border-dashed p-3 text-xs font-bold" dir="ltr">
        <span>MOCK:</span>
        {(['ready', 'blocked', 'error'] as Scenario[]).map((value) => (
          <button key={value} type="button" aria-pressed={scenario === value} onClick={() => setScenario(value)}
            className={cn('cursor-pointer rounded-md border px-3 py-1.5', scenario === value ? 'bg-secondary border-secondary text-white' : 'border-border-strong')}>
            {value}
          </button>
        ))}
        <button type="button" aria-pressed={whatsapp} onClick={() => setWhatsapp(!whatsapp)} className="border-border-strong cursor-pointer rounded-md border px-3 py-1.5">
          WhatsApp: {whatsapp ? 'on' : 'off'}
        </button>
      </div>

      <section className="border-border bg-card mx-auto max-w-3xl rounded-2xl border p-6 md:p-8">
        <div className="border-border mb-6 flex items-center gap-3.5 border-b border-dashed pb-5">
          <span className="bg-danger-soft text-danger-ink flex size-11 shrink-0 items-center justify-center rounded-lg">
            <Trash2 className="size-5" aria-hidden />
          </span>
          <div>
            <h1 className="text-brand-ink text-base font-semibold md:text-lg">{t.card.title}</h1>
            <p className="text-ink-muted mt-0.5 text-xs md:text-sm">{t.card.subtitle}</p>
          </div>
        </div>
        <p className="text-ink text-sm leading-relaxed font-medium">{t.card.text}</p>
        <div className="border-border mt-8 flex justify-end border-t pt-4">
          <button type="button" className={DANGER} onClick={() => setOpen(true)}>{t.card.open}</button>
        </div>
      </section>

      {desktop ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="dark:bg-secondary-dark flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-lg">
            {flow(DialogTitle, DialogDescription)}
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent className="dark:bg-secondary-dark max-h-[92dvh]! rounded-t-3xl">
            {flow(DrawerTitle, DrawerDescription)}
          </DrawerContent>
        </Drawer>
      )}
    </main>
  );
}
