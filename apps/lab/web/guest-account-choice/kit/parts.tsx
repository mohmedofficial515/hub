/**
 * @file Pieces shared by the versions of guest-account-choice, drawn exactly like the live site: the classes are
 * copied from web `reservation-skeletons.tsx` (CARD_CLASS), `constants/reservation.ts` (GATE_* buttons),
 * `guest-checkout.tsx` (the card head), `checkout-gates.tsx` (perks, GuestBanner) and `email-code-form.tsx`.
 * Not a version itself (no page.tsx).
 */
import { useState, type ComponentType, type ReactNode } from 'react';
import { KeyRound, MailCheck, UserCheck, UserRound } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages, SAMPLE, type Messages } from './i18n';

export const CARD_CLASS = 'rounded-2xl border border-border bg-card';
const GATE_BUTTON_BASE =
  'focus-visible:ring-secondary/40 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold transition outline-none focus-visible:ring-4 active:scale-[0.98]';
export const GATE_PRIMARY_CLASS = `${GATE_BUTTON_BASE} bg-secondary hover:bg-secondary/85 text-white shadow-sm hover:shadow-md disabled:cursor-default disabled:opacity-60`;
export const GATE_SECONDARY_CLASS = `${GATE_BUTTON_BASE} hover:border-secondary/50 hover:bg-secondary/5 border border-border bg-white text-ink dark:bg-transparent`;
export const LINK_CLASS = 'text-secondary cursor-pointer text-sm font-semibold hover:underline';

export const SCENARIOS = ['code', 'choice', 'signing', 'signed', 'guest', 'expired'] as const;
export type Scenario = (typeof SCENARIOS)[number];

export function useText(): Messages {
  return useT(messages);
}

/** `{name}` placeholders. */
export function fill(text: string, values: Record<string, ReactNode>): ReactNode[] {
  return text.split(/(\{\w+\})/).map((part, index) => {
    const key = /^\{(\w+)\}$/.exec(part)?.[1];
    return key && key in values ? <span key={index}>{values[key]}</span> : part;
  });
}

/** The e-mail as the code form shows it (`CodeEmail`). */
export function Email() {
  return (
    <bdi dir="ltr" className="border-border bg-background text-foreground mx-0.5 inline-block rounded-md border px-1.5 py-px font-semibold break-all">
      {SAMPLE.email}
    </bdi>
  );
}

function readScenario(): Scenario {
  const value = new URLSearchParams(location.hash.split('?')[1] ?? '').get('scenario');
  return (SCENARIOS as readonly string[]).includes(value ?? '') ? (value as Scenario) : 'choice';
}

/** The scenario, kept in the frame's hash so a link opens the same state. */
export function useScenario(): [Scenario, (next: Scenario) => void] {
  const [scenario, setScenario] = useState<Scenario>(readScenario);
  const update = (next: Scenario) => {
    const [path, query = ''] = location.hash.split('?');
    const params = new URLSearchParams(query);
    params.set('scenario', next);
    history.replaceState(null, '', `${path}?${params.toString()}`);
    setScenario(next);
  };
  return [scenario, update];
}

/** Lab-only control (not part of the design): which moment of the flow is drawn. */
export function ScenarioBar({ scenario, onChange }: { scenario: Scenario; onChange: (next: Scenario) => void }) {
  const t = useText();
  return (
    <div className="sticky top-0 z-10 border-b border-dashed border-neutral-300 bg-neutral-50/95 px-4 py-2 text-xs dark:border-neutral-700 dark:bg-neutral-900/95">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-1.5" role="group" aria-label={t.bar.label}>
        <span className="text-ink-muted me-1 font-semibold">{t.bar.label}</span>
        {SCENARIOS.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={scenario === key}
            onClick={() => onChange(key)}
            className={cn(
              'cursor-pointer rounded-full border px-2.5 py-1 font-semibold transition',
              scenario === key
                ? 'border-secondary bg-secondary text-white'
                : 'border-border bg-card text-ink hover:border-secondary/50',
            )}
          >
            {t.bar[key]}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The reservation page around the gate: its title and step line (the rest of the page is out of scope). */
export function Shell({ children }: { children: ReactNode }) {
  const t = useText();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
      <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">{t.page.step}</p>
      <h2 className="text-brand-ink mt-1 mb-6 text-2xl font-bold">{t.page.title}</h2>
      {children}
    </div>
  );
}

/** The guest card with its head (`GuestCheckout`): icon tile, title, line under it. */
export function GuestCard({
  icon: Icon,
  title,
  text,
  children,
  live,
}: {
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  title: string;
  text: ReactNode;
  children: ReactNode;
  live?: boolean;
}) {
  return (
    <section aria-labelledby="guest-checkout-title" aria-live={live ? 'polite' : undefined} className={cn(CARD_CLASS, 'px-6 py-8 sm:px-8')}>
      <div className="mb-5 flex items-center gap-3.5">
        <div className="bg-secondary/10 text-secondary ring-secondary/5 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-4">
          <Icon className="size-5.5" aria-hidden />
        </div>
        <div className="min-w-0 text-start">
          <h3 id="guest-checkout-title" className="text-brand-ink text-lg font-bold">
            {title}
          </h3>
          <p className="text-ink-muted mt-1 text-sm leading-relaxed">{text}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

/** Scenario 1, unchanged from today: the code step of the guest card. */
export function CodeStep({ onConfirm }: { onConfirm: () => void }) {
  const t = useText();
  const rtl = useLocale() === 'ar';
  return (
    <GuestCard icon={MailCheck} title={t.codeTitle} text={fill(t.codeText, { email: <Email /> })}>
      <div className="space-y-4 text-start">
        <label className="block">
          <span className="text-ink mb-1.5 block text-sm font-semibold">{t.codeLabel}</span>
          <span className="border-border bg-background flex h-12 items-center gap-2 rounded-lg border px-3">
            <KeyRound className="text-ink-muted size-4" aria-hidden />
            <input
              dir="ltr"
              inputMode="numeric"
              defaultValue="482913"
              aria-label={t.codeLabel}
              className={cn('w-full bg-transparent font-semibold tracking-[0.3em] outline-none', rtl && 'text-end')}
            />
          </span>
        </label>
        <div className="space-y-3">
          <button type="button" className={cn(GATE_PRIMARY_CLASS, 'w-full')} onClick={onConfirm}>
            {t.confirm}
          </button>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <button type="button" className={LINK_CLASS}>
              {t.resend}
            </button>
            <button type="button" className={LINK_CLASS}>
              {t.back}
            </button>
          </div>
        </div>
      </div>
    </GuestCard>
  );
}

/** What signing in gives, in the style of the sign-in card's perks (`SignInGate`). */
export function Perks({ items, compact }: { items: { icon: ComponentType<{ className?: string }>; text: string }[]; compact?: boolean }) {
  return (
    <ul className={cn('grid gap-3', !compact && 'sm:grid-cols-3')}>
      {items.map(({ icon: PerkIcon, text }) => (
        <li
          key={text}
          className={cn(
            'border-border bg-surface-2/80 text-ink flex items-center gap-3 rounded-2xl border p-3.5 text-sm leading-snug font-semibold',
            !compact && 'sm:flex-col sm:items-start',
          )}
        >
          <span className="bg-secondary/10 text-secondary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
            <PerkIcon className="h-4.5 w-4.5" aria-hidden />
          </span>
          {text}
        </li>
      ))}
    </ul>
  );
}

/** Today's guest banner (`GuestBanner`), with the new loyalty line under it. */
export function GuestBanner() {
  const t = useText();
  return (
    <div className="space-y-2">
      <p className="border-border bg-surface-2 text-ink flex flex-wrap items-center gap-2 rounded-md border px-4 py-3 text-sm">
        <UserRound className="text-secondary size-4 shrink-0" />
        <span>{fill(t.guestBanner, { email: <strong className="font-bold" dir="ltr">{SAMPLE.email}</strong> })}</span>
        <span className="ms-auto">
          <button type="button" className={LINK_CLASS}>
            {t.signInInstead}
          </button>
        </span>
      </p>
      <p className="text-ink-muted px-1 text-xs leading-relaxed">{t.guestNote}</p>
    </div>
  );
}

/** A stand-in for the next part of the page, so the moment after the choice reads in context. */
export function NextStepPeek({ signedIn }: { signedIn: boolean }) {
  const t = useText();
  return (
    <div className={cn(CARD_CLASS, 'mt-4 px-6 py-6 sm:px-8')} aria-hidden>
      <p className="text-brand-ink font-bold">{t.page.step.split('·')[1]?.trim()}</p>
      {signedIn ? (
        <div className="mt-4">
          <p className="text-ink-muted mb-2 text-xs font-semibold">{t.savedTravellers}</p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE.travellers.map((name) => (
              <span key={name} className="border-secondary/30 bg-secondary/5 text-ink rounded-full border px-3 py-1.5 text-sm font-semibold" dir="ltr">
                {name}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="bg-surface-2 h-11 rounded-lg" />
          <div className="bg-surface-2 h-11 rounded-lg" />
        </div>
      )}
    </div>
  );
}

/** After "continue signed in": the guest banner's shape, saying whose account the booking now uses. */
export function SignedBanner({ name }: { name: string }) {
  const t = useText();
  return (
    <p role="status" className="border-border bg-surface-2 text-ink flex flex-wrap items-center gap-2 rounded-md border px-4 py-3 text-sm">
      <UserCheck className="text-secondary size-4 shrink-0" aria-hidden />
      <span>{fill(t.signedBanner, { name: <strong className="font-bold">{name}</strong> })}</span>
      <span className="text-ink-muted ms-auto text-xs" dir="ltr">
        {SAMPLE.email}
      </span>
    </p>
  );
}
