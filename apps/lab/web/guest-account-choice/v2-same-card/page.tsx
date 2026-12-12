/**
 * v2-same-card: after the code the same guest card turns into the choice. Head: "this e-mail has an account";
 * the sign-in card's three perks; "continue signed in" (primary) and "continue as a guest" (secondary) as two
 * full-width buttons; the loyalty line sits right under the guest button. Everything else is today's page.
 */
import { Loader2, Ticket, TriangleAlert, UserCheck, UsersRound, Award } from 'lucide-react';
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
  Perks,
  ScenarioBar,
  Shell,
  SignedBanner,
  useScenario,
  useText,
  type Scenario,
} from '../kit/parts';
import { SAMPLE } from '../kit/i18n';

function Choice({ go, signing }: { go: (next: Scenario) => void; signing?: boolean }) {
  const t = useText();
  return (
    <GuestCard icon={UserCheck} title={t.choiceTitle} text={fill(t.choiceText, { email: <Email /> })} live>
      <Perks
        items={[
          { icon: UsersRound, text: t.perkTravellers },
          { icon: Ticket, text: t.perkTrips },
          { icon: Award, text: t.perkPoints },
        ]}
      />
      <div className="mt-6 space-y-3">
        <button
          type="button"
          className={cn(GATE_PRIMARY_CLASS, 'w-full')}
          disabled={signing}
          aria-busy={signing}
          onClick={() => go('signing')}
        >
          {signing && <Loader2 className="size-4 animate-spin" />}
          {signing ? t.signing : t.continueSignedIn}
        </button>
        <p className="text-ink-muted text-center text-xs">{t.noPassword}</p>
        <button type="button" className={cn(GATE_SECONDARY_CLASS, 'w-full')} disabled={signing} onClick={() => go('guest')}>
          {t.continueGuest}
        </button>
        <p className="text-ink-muted text-center text-xs leading-relaxed">{t.guestNote}</p>
      </div>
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
