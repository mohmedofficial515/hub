/**
 * v3-two-options: after the code the same guest card shows two option tiles side by side (a radio group):
 * "with my account" (preselected, its gains listed inside) and "as a guest" (the loyalty line inside). One
 * primary button carries the pick. Everything else is today's page.
 */
import { useState, type ReactNode } from 'react';
import { Award, Circle, CircleCheck, Loader2, Ticket, TriangleAlert, UserCheck, UserRound, UsersRound } from 'lucide-react';
import { cn } from '@lab/utils';
import {
  CodeStep,
  Email,
  fill,
  GATE_PRIMARY_CLASS,
  GATE_SECONDARY_CLASS,
  GuestBanner,
  GuestCard,
  NextStepPeek,
  ScenarioBar,
  Shell,
  SignedBanner,
  useScenario,
  useText,
  type Scenario,
} from '../kit/parts';
import { SAMPLE } from '../kit/i18n';

type Pick = 'account' | 'guest';

function Tile({
  value,
  picked,
  onPick,
  icon: Icon,
  title,
  badge,
  children,
  disabled,
}: {
  value: Pick;
  picked: Pick;
  onPick: (value: Pick) => void;
  icon: typeof UserCheck;
  title: string;
  badge?: string;
  children: ReactNode;
  disabled?: boolean;
}) {
  const on = picked === value;
  return (
    <label
      className={cn(
        'relative flex cursor-pointer flex-col gap-3 rounded-2xl border p-4 text-start transition',
        on ? 'border-secondary bg-secondary/5 ring-secondary/15 ring-4' : 'border-border hover:border-secondary/50',
        disabled && 'cursor-default opacity-60',
      )}
    >
      <input
        type="radio"
        name="guest-account-choice"
        value={value}
        checked={on}
        disabled={disabled}
        onChange={() => onPick(value)}
        className="sr-only"
      />
      <span className="flex items-center gap-3">
        <span className="bg-secondary/10 text-secondary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
          <Icon className="h-4.5 w-4.5" aria-hidden />
        </span>
        <span className="text-brand-ink font-bold whitespace-nowrap">{title}</span>
        {badge && (
          <span className="bg-secondary/10 text-secondary ms-auto rounded-full px-2 py-0.5 text-[11px] font-bold">{badge}</span>
        )}
        {on ? (
          <CircleCheck className={cn('text-secondary size-5 shrink-0', !badge && 'ms-auto')} aria-hidden />
        ) : (
          <Circle className={cn('text-ink-muted/50 size-5 shrink-0', !badge && 'ms-auto')} aria-hidden />
        )}
      </span>
      {children}
    </label>
  );
}

function Choice({ go, signing }: { go: (next: Scenario) => void; signing?: boolean }) {
  const t = useText();
  const [picked, setPicked] = useState<Pick>('account');
  const gains = [
    { icon: UsersRound, text: t.perkTravellers },
    { icon: Ticket, text: t.perkTrips },
    { icon: Award, text: t.perkPoints },
  ];
  return (
    <GuestCard icon={UserCheck} title={t.choiceTitle} text={fill(t.choiceText, { email: <Email /> })} live>
      <fieldset className="grid gap-3 sm:grid-cols-2" disabled={signing}>
        <legend className="sr-only">{t.choiceTitle}</legend>
        <Tile value="account" picked={picked} onPick={setPicked} icon={UserCheck} title={t.pickSignedIn} badge={t.recommended} disabled={signing}>
          <ul className="space-y-2">
            {gains.map(({ icon: GainIcon, text }) => (
              <li key={text} className="text-ink flex items-start gap-2 text-sm leading-snug">
                <GainIcon className="text-secondary mt-0.5 size-4 shrink-0" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
          <p className="text-ink-muted text-xs">{t.noPassword}</p>
        </Tile>
        <Tile value="guest" picked={picked} onPick={setPicked} icon={UserRound} title={t.pickGuest} disabled={signing}>
          <p className="text-ink-muted text-sm leading-relaxed">{t.guestNote}</p>
        </Tile>
      </fieldset>
      <button
        type="button"
        className={cn(GATE_PRIMARY_CLASS, 'mt-6 w-full')}
        disabled={signing}
        aria-busy={signing}
        onClick={() => go(picked === 'account' ? 'signing' : 'guest')}
      >
        {signing && <Loader2 className="size-4 animate-spin" />}
        {signing ? t.signing : picked === 'account' ? t.continueSignedIn : t.continueGuest}
      </button>
    </GuestCard>
  );
}

function Expired({ go }: { go: (next: Scenario) => void }) {
  const t = useText();
  return (
    <GuestCard icon={TriangleAlert} title={t.expiredTitle} text={t.expiredText} live>
      <div className="flex flex-wrap gap-3 [&>button]:flex-1">
        <button type="button" className={GATE_PRIMARY_CLASS} onClick={() => go('guest')}>
          {t.continueGuest}
        </button>
        <button type="button" className={GATE_SECONDARY_CLASS}>
          {t.signInPassword}
        </button>
      </div>
      <p className="text-ink-muted mt-3 text-xs leading-relaxed">{t.guestNote}</p>
    </GuestCard>
  );
}

export default function Page() {
  const [scenario, go] = useScenario();
  return (
    <div className="bg-background text-foreground min-h-dvh">
      <ScenarioBar scenario={scenario} onChange={go} />
      <Shell>
        {scenario === 'code' && <CodeStep onConfirm={() => go('choice')} />}
        {scenario === 'choice' && <Choice go={go} />}
        {scenario === 'signing' && <Choice go={go} signing />}
        {scenario === 'signed' && (
          <>
            <SignedBanner name={SAMPLE.name} />
            <NextStepPeek signedIn />
          </>
        )}
        {scenario === 'guest' && (
          <>
            <GuestBanner />
            <NextStepPeek signedIn={false} />
          </>
        )}
        {scenario === 'expired' && <Expired go={go} />}
      </Shell>
    </div>
  );
}
