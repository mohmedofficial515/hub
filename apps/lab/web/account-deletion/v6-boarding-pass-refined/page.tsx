/**
 * v6: v3's boarding pass with its content rebuilt. One rule per area: the route says where you are, the body says one
 * thing per step, the stub states facts about this request and holds the consent and the actions together.
 */
import { DialogTitle } from '@web/components/ui/dialog';
import { DrawerTitle } from '@web/components/ui/drawer';
import { useT } from '@lab/i18n';

import { useDeletionFlow } from '../kit/flow';
import { Shell, type WindowProps } from '../kit/shell';
import { messages } from './i18n';
import { Route } from './parts/route';
import { Blocked, Channels, Code, Confirm, Done, Failed, Review } from './parts/steps';
import { Consent, DESTRUCTIVE, PRIMARY, SECONDARY, Stub, type Field } from './parts/stub';

function Ticketed({ scenario, whatsappOn, wide, close, retry }: WindowProps) {
  const t = useT(messages);
  const flow = useDeletionFlow(whatsappOn);
  const Title = wide ? DialogTitle : DrawerTitle;

  const done = flow.step === 'done';
  const step = flow.step === 'done' ? 4 : flow.step;
  const problem = flow.step === 1 && scenario !== 'ready' ? scenario : null;
  const channel = flow.channel === 'whatsapp' ? t.verify.whatsapp : t.verify.email;
  const proven = step >= 3;

  const heading =
    problem === 'blocked' ? t.blocked
    : problem === 'error' ? t.loadError
    : done ? t.done
    : flow.step === 1 ? t.review
    : flow.step === 2 ? (flow.sent ? { title: t.verify.codeTitle, subtitle: '' } : t.verify)
    : t.confirm;

  // Facts only: nothing about erasure is claimed while the request cannot go ahead.
  const fields: Field[] = problem ? [] : [
    { label: t.stub.loses, value: t.stub.losesValue },
    { label: t.stub.proof, value: proven ? t.stub.proofDone.replace('{channel}', channel) : t.stub.proofPending, pending: !proven, done: proven },
    { label: t.stub.when, value: proven ? t.stub.date : t.stub.whenPending, pending: !proven },
  ];

  const keep = <button type="button" className={SECONDARY} onClick={close}>{t.keep}</button>;
  let primary;
  let secondary = keep;
  let hint: string | undefined;
  if (problem) {
    primary = <button type="button" className={PRIMARY} onClick={retry}>{problem === 'blocked' ? t.blocked.recheck : t.loadError.retry}</button>;
    hint = problem === 'blocked' ? t.blocked.recheckHint : undefined;
  } else if (flow.step === 1) {
    primary = <button type="button" className={PRIMARY} disabled={!flow.understood} aria-describedby="stub-hint" onClick={() => flow.setStep(2)}>{t.review.next}</button>;
    hint = flow.understood ? undefined : t.review.consentHint;
  } else if (flow.step === 2) {
    primary = flow.sent
      ? <button type="button" className={PRIMARY} disabled={flow.code.length !== 6} onClick={flow.check}>{t.verify.check}</button>
      : <button type="button" className={PRIMARY} onClick={flow.send}>{t.verify.send}</button>;
    hint = flow.sent && flow.code.length !== 6 ? t.verify.checkHint : undefined;
    secondary = <button type="button" className={SECONDARY} onClick={() => flow.setStep(1)}>{t.back}</button>;
  } else if (flow.step === 3) {
    primary = <button type="button" className={DESTRUCTIVE} onClick={() => flow.setStep('done')}>{t.confirm.action}</button>;
  } else {
    primary = <button type="button" className={PRIMARY} onClick={close}>{t.done.home}</button>;
  }

  return (
    <div className="flex min-h-0 flex-col md:h-[44rem] md:max-h-[calc(100dvh-2rem)] md:flex-row lg:h-[39rem]">
      <section className="bg-card flex min-w-0 flex-1 flex-col px-4 py-3 md:rounded-3xl md:px-7 md:py-5 [@media(max-height:780px)_and_(max-width:767px)]:py-1">
        <Route t={t} step={step} halted={problem !== null} />
        <header className="border-border mt-3 [@media(max-height:780px)_and_(max-width:767px)]:mt-1.5 [@media(max-height:780px)_and_(max-width:767px)]:pt-1.5 border-t border-dashed pt-2.5 text-start md:pt-3">
          <Title className="text-brand-ink text-xl font-bold md:text-2xl">{heading.title}</Title>
          {heading.subtitle && <p className="text-ink-muted mt-0.5 text-sm font-medium [@media(max-height:780px)_and_(max-width:767px)]:hidden">{heading.subtitle}</p>}
        </header>
        {/* Content starts under its heading; only the single-focus screens are centred. */}
        <div className={flow.step === 1 && !problem ? 'flex min-h-0 flex-1 flex-col pt-3 [@media(max-height:780px)_and_(max-width:767px)]:pt-1.5' : 'flex min-h-0 flex-1 flex-col justify-center py-3'}>
          {problem === 'blocked' && <Blocked t={t} />}
          {problem === 'error' && <Failed t={t} />}
          {!problem && flow.step === 1 && <Review t={t} />}
          {flow.step === 2 && (flow.sent ? <Code t={t} flow={flow} /> : <Channels t={t} flow={flow} whatsappOn={whatsappOn} />)}
          {flow.step === 3 && <Confirm t={t} />}
          {done && <Done t={t} />}
        </div>
      </section>

      {/* The perforation: both pieces are rounded, so their corners cut the two notches. */}
      <div aria-hidden className="bg-card relative hidden w-px md:my-7 md:block">
        <span className="border-border-strong absolute inset-y-0 start-0 border-s-2 border-dashed" />
      </div>

      <Stub t={t} close={close} fields={fields}
        consent={flow.step === 1 && !problem ? <Consent label={t.review.consent} checked={flow.understood} onChange={flow.setUnderstood} /> : undefined}
        hint={hint} primary={primary} secondary={done ? undefined : secondary} />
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
