import { ArrowUpRight, Check, Mail, MessageCircle, ShieldAlert } from 'lucide-react';

import { cn } from '@lab/utils';

import { DESTINATION, type Channel, type Flow } from './flow';
import type { KitT } from './i18n';

export const BUTTON =
  'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-6 py-2.5 text-sm font-bold transition-colors focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45';
export const ACTION = cn(BUTTON, 'bg-action hover:bg-action-hover text-action-foreground');
export const QUIET = cn(BUTTON, 'border-border-strong text-ink hover:bg-surface-3 border');
export const DANGER = cn(BUTTON, 'bg-danger text-white');

/** Two channels side by side; the unavailable one stays visible with its reason. */
export function ChannelPicker({ t, flow, whatsappOn }: { t: KitT; flow: Flow; whatsappOn: boolean }) {
  const options = [
    { id: 'whatsapp' as Channel, Icon: MessageCircle, label: t.whatsapp, off: !whatsappOn },
    { id: 'email' as Channel, Icon: Mail, label: t.email, off: false },
  ];
  return (
    <div role="radiogroup" aria-label={t.subtitles[1]} className="grid gap-3 sm:grid-cols-2">
      {options.map(({ id, Icon, label, off }) => {
        const active = flow.channel === id && !off;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={off}
            onClick={() => flow.setChannel(id)}
            className={cn(
              'bg-card relative flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-start transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:flex-col sm:py-7 sm:text-center',
              active ? 'border-action ring-action ring-2' : 'border-border-strong hover:bg-surface-2',
            )}
          >
            <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-full', active ? 'bg-action text-action-foreground' : 'bg-surface-3 text-ink')}>
              <Icon className="size-6" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="text-brand-ink block text-base font-bold">{label}</span>
              <span className="text-ink-muted block text-sm font-medium">{off ? t.noWhatsapp : <bdi dir="ltr">{DESTINATION[id]}</bdi>}</span>
            </span>
            {active && (
              <span className="bg-action text-action-foreground absolute end-3 top-3 flex size-5 items-center justify-center rounded-full">
                <Check className="size-3.5" aria-hidden />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function CodeEntry({ t, flow }: { t: KitT; flow: Flow }) {
  return (
    <div className="flex flex-col items-center gap-2.5 text-center">
      <p className="text-ink-muted text-sm font-medium">
        {t.sentTo} <bdi dir="ltr" className="text-ink font-bold">{DESTINATION[flow.channel]}</bdi>
      </p>
      <div className="relative w-fit" dir="ltr">
        <div className="flex gap-2 sm:gap-2.5" aria-hidden>
          {Array.from({ length: 6 }, (_, index) => (
            <span
              key={index}
              className={cn(
                'bg-card text-ink flex h-14 w-11 items-center justify-center rounded-xl border text-2xl font-bold tabular-nums sm:h-16 sm:w-13',
                index === 3 && 'ms-2',
                flow.wrong ? 'border-danger bg-danger-soft' : flow.code[index] ? 'border-action' : 'border-border-strong',
                index === Math.min(flow.code.length, 5) && !flow.wrong && 'border-action ring-action ring-1',
              )}
            >
              {flow.code[index]}
            </span>
          ))}
        </div>
        <input
          value={flow.code}
          onChange={(event) => flow.setCode(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && flow.code.length === 6 && flow.check()}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label={t.codeLabel}
          autoFocus
          className="absolute inset-0 h-full w-full cursor-text opacity-0"
        />
      </div>
      <p role="alert" className="text-danger-ink min-h-5 text-sm font-semibold">{flow.wrong ? t.wrong : ''}</p>
      <div className="flex items-center gap-5 text-sm font-bold">
        <button type="button" disabled={flow.wait > 0} onClick={flow.resend} className="text-ink min-h-9 cursor-pointer disabled:cursor-default disabled:opacity-55">
          {flow.wait > 0 ? t.resendIn.replace('{s}', String(flow.wait)) : t.resend}
        </button>
        <button type="button" onClick={flow.changeChannel} className="text-action-ink min-h-9 cursor-pointer hover:underline">
          {t.change}
        </button>
      </div>
      <p className="bg-warning-soft text-warning-ink flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold">
        <ShieldAlert className="size-5 shrink-0" aria-hidden />
        {t.codeWarning}
      </p>
      <p className="text-ink-subtle text-xs">{t.demo}</p>
    </div>
  );
}

export function Blockers({ t }: { t: KitT }) {
  return (
    <section role="alert">
      <h3 className="text-danger-ink text-sm font-bold">{t.blockedTitle}</h3>
      <p className="text-ink-muted text-xs font-medium">{t.blockedText}</p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {t.blockers.map((blocker) => (
          <li key={blocker.title} className="border-border-strong bg-card rounded-2xl border p-3">
            <p className="text-brand-ink text-sm font-bold">{blocker.title}</p>
            <p className="text-ink-muted text-xs font-medium">{blocker.text}</p>
            <a href="#" onClick={(event) => event.preventDefault()} className="text-action-ink mt-1 inline-flex items-center gap-1 text-sm font-bold hover:underline">
              {blocker.link}
              <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LoadError({ t, onRetry }: { t: KitT; onRetry: () => void }) {
  return (
    <div role="alert" className="border-destructive/30 bg-destructive/5 text-destructive rounded-xl border px-4 py-3 text-sm font-semibold">
      {t.loadError}{' '}
      <button type="button" onClick={onRetry} className="cursor-pointer underline">{t.retry}</button>
    </div>
  );
}
