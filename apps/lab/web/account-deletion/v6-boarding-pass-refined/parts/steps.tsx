import {
  ArrowUpRight, Check, CircleAlert, Clock, Download, FileText, History, LifeBuoy, LogOut, Mail, MessageCircle, Plane, ShieldAlert,
  Ticket, Trash2, Users, Wallet, WifiOff, type LucideIcon,
} from 'lucide-react';

import { cn } from '@lab/utils';

import { DESTINATION, type Channel, type Flow } from '../../kit/flow';
import type { T } from '../i18n';

/** Helper lines give way only on short phones, never on a laptop. */
const SHORT_HIDDEN = '[@media(max-height:780px)_and_(max-width:767px)]:hidden';
const LINK = 'text-action-ink inline-flex items-center gap-1 font-bold underline-offset-4 hover:underline';
const inert = (event: { preventDefault: () => void }) => event.preventDefault();

/* ───────────── Step 1: what the account holds, grouped by what happens to it ───────────── */

function Value({ label, amount, unit, note }: { label: string; amount: string; unit: string; note: string }) {
  return (
    <li className="bg-danger-soft rounded-2xl p-3 md:px-4 [@media(max-height:780px)_and_(max-width:767px)]:py-1.5">
      <p className="text-ink text-xs font-bold">{label}</p>
      <p className="text-danger-ink mt-0.5 flex items-baseline gap-1.5 font-bold tabular-nums">
        <span className="text-2xl md:text-3xl">{amount}</span>
        <span className="text-sm">{unit}</span>
      </p>
      <p className={cn('text-ink-muted text-xs font-medium', SHORT_HIDDEN)}>{note}</p>
    </li>
  );
}

export function Review({ t }: { t: T }) {
  const r = t.review;
  const rows: [keyof T['review']['rows'], LucideIcon][] = [['travellers', Users], ['trips', Ticket], ['support', LifeBuoy], ['activity', History]];
  return (
    <div className="space-y-2.5 md:space-y-3 [@media(max-height:780px)_and_(max-width:767px)]:space-y-1.5">
      <section>
        <h3 className="text-brand-ink mb-1.5 text-sm font-bold">{r.lose}</h3>
        <ul className="grid grid-cols-2 gap-2.5">
          <Value label={r.promo} amount="25.00" unit="US$" note={r.promoNote} />
          <Value label={r.points} amount="2,450" unit={r.pointsUnit} note={r.pointsNote} />
        </ul>
      </section>
      <section>
        <h3 className="text-brand-ink mb-1 text-sm font-bold">{r.access}</h3>
        <ul className="divide-border border-border divide-y rounded-2xl border px-3 [@media(max-height:780px)_and_(max-width:767px)]:grid [@media(max-height:780px)_and_(max-width:767px)]:grid-cols-2 [@media(max-height:780px)_and_(max-width:767px)]:gap-x-3 [@media(max-height:780px)_and_(max-width:767px)]:divide-y-0">
          {rows.map(([key, Icon]) => {
            const [label, amount, fate] = r.rows[key];
            return (
              <li key={key} className="flex items-center gap-2.5 py-1.5 md:py-[7px] [@media(max-height:780px)_and_(max-width:767px)]:py-1">
                <Icon className="text-action-ink size-4 shrink-0 max-[380px]:hidden" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="text-brand-ink block text-sm font-bold lg:inline [@media(max-height:780px)_and_(max-width:767px)]:text-xs">{label}</span>
                  <span className="text-ink-muted block text-xs font-medium lg:ms-2 lg:inline">{amount}</span>
                </span>
                <span className="text-ink shrink-0 text-xs font-bold [@media(max-height:780px)_and_(max-width:767px)]:hidden">{fate}</span>
              </li>
            );
          })}
        </ul>
        <p className="text-ink mt-2 flex flex-wrap items-center gap-x-1.5 text-xs font-medium md:text-sm [@media(max-height:780px)_and_(max-width:767px)]:mt-1">
          <Download className="text-action-ink size-4 shrink-0" aria-hidden />
          {r.export}
          <a href="#" onClick={inert} className={LINK}>{r.exportLink}</a>
        </p>
      </section>
      <p className="bg-surface-2 text-ink flex items-start gap-2.5 rounded-xl px-3 py-2 text-xs leading-relaxed font-medium [@media(max-height:780px)_and_(max-width:767px)]:py-1 [@media(max-height:780px)_and_(max-width:767px)]:leading-snug [@media(max-height:780px)_and_(max-width:767px)]:text-[11px]">
        <FileText className="text-success-ink mt-0.5 size-4 shrink-0" aria-hidden />
        <span><b className="text-brand-ink">{r.legalTitle}</b> {r.legalText}</span>
      </p>
    </div>
  );
}

export function Blocked({ t }: { t: T }) {
  const icons = [Plane, Wallet];
  return (
    <ol className="space-y-3">
      {t.blocked.items.map((item, index) => {
        const Icon = icons[index];
        return (
          <li key={item.title} className="border-border-strong flex gap-3 rounded-2xl border p-3.5 md:p-5">
            <span className="bg-danger-soft text-danger-ink flex size-10 shrink-0 items-center justify-center rounded-full md:size-12">
              <Icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-brand-ink text-base font-bold">{item.title}</h3>
              <p className="text-ink mt-0.5 text-sm font-bold">{item.fact}</p>
              <p className="text-ink-muted mt-0.5 text-sm leading-relaxed font-medium">{item.fix}</p>
              <a href="#" onClick={inert} className={cn(LINK, 'mt-1.5 min-h-8 text-sm')}>
                {item.action}
                <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </a>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Failed({ t }: { t: T }) {
  return (
    <div role="alert" className="mx-auto flex max-w-sm flex-col items-center gap-3 py-8 text-center">
      <span className="bg-surface-3 text-ink flex size-16 items-center justify-center rounded-full">
        <WifiOff className="size-8" aria-hidden />
      </span>
      <p className="text-ink text-base leading-relaxed font-semibold">{t.loadError.text}</p>
    </div>
  );
}

/* ───────────── Step 2: where the code goes, then the code ───────────── */

export function Channels({ t, flow, whatsappOn }: { t: T; flow: Flow; whatsappOn: boolean }) {
  const v = t.verify;
  const options = [
    { id: 'whatsapp' as Channel, Icon: MessageCircle, label: v.whatsapp, off: !whatsappOn },
    { id: 'email' as Channel, Icon: Mail, label: v.email, off: false },
  ];
  return (
    <div className="mx-auto w-full max-w-xl space-y-4">
      <fieldset className="space-y-2.5">
        <legend className="sr-only">{v.subtitle}</legend>
        {options.map(({ id, Icon, label, off }) => {
          const active = flow.channel === id && !off;
          return (
            <label key={id} className={cn('flex items-center gap-3.5 rounded-2xl border p-4 has-focus-visible:ring-2 has-focus-visible:ring-action', off ? 'cursor-not-allowed' : 'cursor-pointer', active ? 'border-action ring-action bg-action-soft ring-1' : 'border-border-strong')}>
              <input type="radio" name="channel" className="sr-only" checked={active} disabled={off} onChange={() => flow.setChannel(id)} />
              <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-full', active ? 'bg-action text-action-foreground' : 'bg-surface-3 text-ink-muted')}>
                <Icon className="size-6" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn('block text-base font-bold', off ? 'text-ink-muted' : 'text-brand-ink')}>{label}</span>
                <span className="text-ink-muted block text-sm font-medium">{off ? v.unavailable : <bdi dir="ltr">{DESTINATION[id]}</bdi>}</span>
              </span>
              <span aria-hidden className={cn('flex size-6 shrink-0 items-center justify-center rounded-full border-2', active ? 'bg-action border-action text-action-foreground' : 'border-border-strong', off && 'invisible')}>
                {active && <Check className="size-3.5 stroke-[4]" />}
              </span>
            </label>
          );
        })}
      </fieldset>
      <ul className="space-y-1.5">
        {v.facts.map((fact) => (
          <li key={fact} className="text-ink flex items-center gap-2 text-sm font-medium">
            <Clock className="text-action-ink size-4 shrink-0 [li+li>&]:hidden" aria-hidden />
            <Check className="text-action-ink hidden size-4 shrink-0 [li+li>&]:block" aria-hidden />
            {fact}
          </li>
        ))}
      </ul>
    </div>
  );
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function Code({ t, flow }: { t: T; flow: Flow }) {
  const v = t.verify;
  return (
    <form className="flex flex-col items-center text-center" onSubmit={(event) => { event.preventDefault(); if (flow.code.length === 6) flow.check(); }}>
      <p className="text-ink text-base font-medium">
        {v.sentTo} <bdi dir="ltr" className="text-brand-ink font-bold whitespace-nowrap">{DESTINATION[flow.channel]}</bdi>
      </p>
      <div className="relative mt-4 w-fit" dir="ltr">
        <div className="flex gap-2 md:gap-3" aria-hidden>
          {Array.from({ length: 6 }, (_, index) => (
            <span key={index} className={cn('text-brand-ink flex h-14 w-11 items-center justify-center rounded-xl border-2 text-2xl font-bold tabular-nums md:h-16 md:w-13',
              flow.wrong ? 'border-danger bg-danger-soft' : flow.code[index] ? 'border-action' : 'border-border-strong',
              !flow.wrong && index === Math.min(flow.code.length, 5) && 'border-action ring-action/25 ring-4')}>
              {flow.code[index]}
            </span>
          ))}
        </div>
        <input value={flow.code} onChange={(event) => flow.setCode(event.target.value)} inputMode="numeric" autoComplete="one-time-code" aria-label={v.codeLabel} aria-invalid={flow.wrong || undefined} aria-describedby="code-error" autoFocus
          className="absolute inset-0 h-full w-full cursor-text opacity-0" />
      </div>
      <p id="code-error" role="alert" className="text-danger-ink mt-2 flex min-h-11 max-w-sm items-center justify-center gap-1.5 text-sm font-semibold">
        {flow.wrong && (<><CircleAlert className="size-4 shrink-0" aria-hidden />{v.wrong}</>)}
      </p>
      <div className="border-border mt-1 flex flex-wrap items-center justify-center gap-x-6 border-t pt-2 text-sm font-bold">
        {flow.wait > 0 ? (
          <span className="text-ink-muted flex min-h-10 items-center gap-1.5">{v.resendIn} <bdi dir="ltr" className="tabular-nums">{clock(flow.wait)}</bdi></span>
        ) : (
          <button type="button" onClick={flow.resend} className={cn(LINK, 'min-h-10 cursor-pointer')}>{v.resend}</button>
        )}
        <button type="button" onClick={flow.changeChannel} className={cn(LINK, 'min-h-10 cursor-pointer')}>{v.other}</button>
      </div>
      <p className="bg-warning-soft text-warning-ink mt-3 flex items-center gap-2 rounded-xl px-4 py-2 text-start text-sm font-semibold">
        <ShieldAlert className="size-5 shrink-0" aria-hidden />
        {v.warning}
      </p>
      <p className="text-ink-subtle mt-2 text-xs">{v.demo}</p>
    </form>
  );
}

/* ───────────── Step 3: what happens, and when ───────────── */

export function Confirm({ t }: { t: T }) {
  const c = t.confirm;
  const icons = [LogOut, History, Trash2];
  return (
    <div>
      <ol>
        {c.timeline.map((stop, index) => {
          const Icon = icons[index];
          const last = index === 2;
          return (
            <li key={stop.when} className="relative flex gap-3.5 pb-4 last:pb-0 [@media(max-height:780px)_and_(max-width:767px)]:pb-2">
              {!last && <span aria-hidden className="border-border-strong absolute start-5 top-10 bottom-0 border-s-2 border-dashed" />}
              <span className={cn('relative flex size-10 shrink-0 items-center justify-center rounded-full', last ? 'bg-danger text-white' : index === 0 ? 'bg-action text-action-foreground' : 'bg-action-soft text-action-ink')}>
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn('text-xs font-bold', last ? 'text-danger-ink' : 'text-ink-muted')}>{stop.when}</p>
                <h3 className="text-brand-ink text-base font-bold">{stop.title}</h3>
                <p className="text-ink-muted text-sm leading-relaxed font-medium">{stop.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <ul aria-label={c.goneTitle} className="mt-2.5 ms-[3.375rem] grid gap-2 sm:grid-cols-2">
        {c.gone.map((item) => (
          <li key={item} className="bg-danger-soft text-ink flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-bold">
            <Trash2 className="text-danger-ink size-3.5 shrink-0" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Done({ t }: { t: T }) {
  const d = t.done;
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      {/* The ticket's stamp: the one flourish of the last screen. */}
      <p className="border-danger text-danger-ink -rotate-6 rounded-xl border-[3px] px-5 py-2 text-xl font-bold outline-2 outline-offset-4 outline-current/30 outline-dashed">
        {d.stamp}
        <span className="block text-sm">{t.stub.date}</span>
      </p>
      <div className="bg-surface-2 mt-3 max-w-md rounded-2xl p-4">
        <h3 className="text-brand-ink text-base font-bold">{d.cancelTitle}</h3>
        <p className="text-ink mt-1 text-sm leading-relaxed font-medium">
          {d.cancelText} <bdi dir="ltr" className="font-bold">{t.stub.email}</bdi>
        </p>
      </div>
    </div>
  );
}
