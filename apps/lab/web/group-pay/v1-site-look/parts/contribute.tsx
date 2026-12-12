/**
 * Piece 6: the contribution form (`POST /group-pays/public/:token/contributions`). Amount chips like
 * wallet/quick-amounts.tsx + another amount within the server's limits, name or anonymous, a message for the owner
 * (≤280, no links), on-cancel choice (REFUND default, GIFT only when gifts are enabled), refund to CARD (default) or
 * WALLET (signed in only), guest e-mail code + Turnstile, terms, then the gateway page. Card data never on the site.
 */
import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, CreditCard, Gift, HandHeart, Hourglass, Info, Lock, Mail, RotateCcw, ShieldCheck, UserRound, Wallet } from 'lucide-react';
import { cn } from '@lab/utils';
import { POT, fill, money, useText } from './data';
import { Amount, CTA, CodeBoxes, FOCUS, IconBox, ProgressBar, Rich, SOFT_ACTION, SandboxNote } from './ui';
import { Checkbox, Counter, Field, SURFACE, hasLink } from './form';
import { TurnstileBox } from './public';
import { HeroBand } from './site';

export type ContribScenario = 'guestReady' | 'guestFresh' | 'signedIn' | 'tooMuch';

const CHIPS = [25, 50, 100, 200];
const MAX_MESSAGE = 280;

function RadioCard({
  checked,
  onPick,
  icon: Icon,
  title,
  sub,
  children,
}: {
  checked: boolean;
  onPick: () => void;
  icon: typeof Gift;
  title: string;
  sub: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn('rounded-2xl border p-4 transition-colors', checked ? 'border-action bg-action-soft/30' : 'border-border bg-card')}>
      <label className="flex cursor-pointer items-start gap-3 has-[:focus-visible]:[&>span:first-of-type]:ring-4 has-[:focus-visible]:[&>span:first-of-type]:ring-secondary/40">
        <input type="radio" name="onCancel" checked={checked} onChange={onPick} className="sr-only" />
        <span aria-hidden className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2', checked ? 'border-action' : 'border-border-strong')}>
          {checked && <span className="bg-action size-2.5 rounded-full" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="text-brand-ink block text-sm font-bold">{title}</span>
          <span className="text-ink-muted mt-0.5 block text-xs leading-relaxed">{sub}</span>
        </span>
        <Icon className={cn('size-5 shrink-0', checked ? 'text-action-ink' : 'text-ink-subtle')} aria-hidden />
      </label>
      {children}
    </div>
  );
}

export function ContributePage({
  scenario,
  gifts,
  sandbox,
  onBack,
  onPaid,
}: {
  scenario: ContribScenario;
  gifts: boolean;
  sandbox: boolean;
  onBack: () => void;
  onPaid: () => void;
}) {
  const { t, lang } = useText();
  const still = useReducedMotion();
  const signedIn = scenario === 'signedIn';
  const ready = scenario === 'guestReady';
  const nearlyDone = scenario === 'tooMuch';
  const remaining = nearlyDone ? 40 : POT.remaining;
  const collected = POT.target - remaining;
  const percent = Math.round((collected / POT.target) * 100);
  const max = signedIn ? POT.limits.max : POT.limits.maxGuest;
  const owner = POT.ownerFirstName[lang];
  const Back = lang === 'ar' ? ArrowRight : ArrowLeft;

  const [chip, setChip] = useState<number | 'other'>(scenario === 'guestFresh' ? 50 : 100);
  const [other, setOther] = useState('');
  const [displayName, setDisplayName] = useState(scenario === 'guestFresh' ? '' : lang === 'ar' ? 'سارة' : 'Sara');
  const [anon, setAnon] = useState(false);
  const [message, setMessage] = useState(scenario === 'guestFresh' ? '' : t.contrib.messageDefault);
  const [onCancel, setOnCancel] = useState<'REFUND' | 'GIFT'>('REFUND');
  const [refundTo, setRefundTo] = useState<'CARD' | 'WALLET'>('CARD');
  const [email, setEmail] = useState(ready ? 'sara@example.com' : '');
  const [codeSent, setCodeSent] = useState(ready);
  const [code, setCode] = useState(ready ? '719284' : '');
  const [robot, setRobot] = useState(ready || signedIn);
  const [terms, setTerms] = useState(ready || signedIn);
  const [paying, setPaying] = useState(false);

  const amount = chip === 'other' ? Number(other.replace(/[^\d.]/g, '')) || 0 : chip;
  const amountError =
    amount > 0 && amount < POT.limits.min
      ? fill(t.contrib.errMin, { min: money(POT.limits.min, lang, 0) })
      : amount > remaining && remaining <= max
        ? fill(t.contrib.errRem, { rem: money(remaining, lang) })
        : amount > max
          ? fill(t.contrib.errMax, { max: money(max, lang, 0) })
          : null;
  const amountOk = amount >= POT.limits.min && !amountError;
  const verified = signedIn || code.length === 6;
  const linkError = hasLink(message);
  const missing = [
    !amountOk && t.contrib.needs.amount,
    !verified && t.contrib.needs.code,
    !signedIn && !robot && t.contrib.needs.robot,
    !terms && t.contrib.needs.terms,
  ].filter(Boolean) as string[];
  const canPay = missing.length === 0 && !linkError && !paying;
  const effectiveRefundTo = signedIn ? refundTo : 'CARD';

  return (
    <div className="bg-background text-foreground min-h-screen pb-20">
      <HeroBand signedIn={signedIn} active={-1} className="h-[300px] sm:h-[300px]">
        <button type="button" onClick={onBack} className={cn('inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md text-sm font-bold text-white/90 hover:text-white', FOCUS)}>
          <Back className="size-4" aria-hidden />
          {t.contrib.back}
        </button>
        <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-4xl">{fill(t.contrib.title, { name: owner })}</h1>
        <p className="mt-2 text-sm font-medium text-white/80">{fill(t.contrib.sub, { name: owner })}</p>
      </HeroBand>

      <div className="relative z-10 container mx-auto -mt-14 px-4">
        <div className="border-border bg-card mb-5 rounded-2xl border p-4 shadow-sm lg:ms-auto lg:max-w-md">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="text-ink">
              <Rich
                text={t.contrib.strip}
                vars={{
                  c: <Amount className="text-brand-ink font-bold">{money(collected, lang)}</Amount>,
                  t: <Amount>{money(POT.target, lang)}</Amount>,
                }}
              />
            </span>
            <span className="bg-action-soft text-action-ink rounded-full px-2 py-0.5 text-xs font-bold">{percent}%</span>
          </div>
          <ProgressBar percent={percent} label={t.common.collected} className="mt-3 h-2.5" />
          <p className="text-ink-muted mt-2 flex items-center gap-1.5 text-xs">
            <Hourglass className="size-3.5" aria-hidden />
            {fill(t.common.leftHm, { h: 41, m: 12 })}
          </p>
        </div>
        {sandbox && <SandboxNote className="mb-5" />}

        <div className="grid items-start gap-5 lg:grid-cols-2">
          {/* The amount, the name, the message. */}
          <section aria-labelledby="gp-c-title" className="border-border bg-card rounded-3xl border p-5 sm:p-6">
            <div className="border-border mb-6 flex items-center gap-3.5 border-b border-dashed pb-5">
              <IconBox icon={HandHeart} />
              <div>
                <h2 id="gp-c-title" className="text-brand-ink text-lg font-bold">
                  {t.contrib.cardTitle}
                </h2>
                <p className="text-ink-muted text-xs">{fill(t.contrib.cardSub, { name: owner })}</p>
              </div>
            </div>

            <fieldset>
              <legend className="text-ink mb-2 text-sm font-bold">{t.contrib.amount}</legend>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {CHIPS.map((value) => {
                  const active = chip === value;
                  const over = value > remaining;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={active}
                      disabled={over && !active}
                      onClick={() => setChip(value)}
                      dir="ltr"
                      className={cn(
                        'relative min-h-12 cursor-pointer rounded-xl border px-2 text-base font-bold tabular-nums transition disabled:cursor-not-allowed disabled:opacity-40',
                        FOCUS,
                        active ? 'border-secondary bg-action text-white' : 'border-border bg-card text-ink hover:border-secondary/40 hover:text-secondary',
                      )}
                    >
                      {money(value, lang, 0)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  aria-pressed={chip === 'other'}
                  onClick={() => setChip('other')}
                  className={cn(
                    'col-span-2 min-h-12 cursor-pointer rounded-xl border px-2 text-sm font-bold transition sm:col-span-1',
                    FOCUS,
                    chip === 'other' ? 'border-secondary bg-action text-white' : 'border-border bg-card text-ink hover:border-secondary/40 hover:text-secondary',
                  )}
                >
                  {t.contrib.other}
                </button>
              </div>
              <AnimatePresence initial={false}>
                {chip === 'other' && (
                  <motion.div
                    initial={still ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={still ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className={cn(SURFACE, 'mt-2')}>
                      <span className="text-ink-muted text-sm font-bold" dir="ltr">
                        $
                      </span>
                      <input
                        aria-label={t.contrib.otherLabel}
                        inputMode="decimal"
                        dir="ltr"
                        autoFocus
                        value={other}
                        onChange={(event) => setOther(event.target.value)}
                        aria-invalid={amountError ? true : undefined}
                        aria-describedby="gp-amount-note"
                        className="min-w-0 flex-1 bg-transparent text-base font-bold outline-none rtl:text-end"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div id="gp-amount-note" className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
                <span className="text-ink-muted flex items-center gap-1.5">
                  <Info className="size-3.5" aria-hidden />
                  <Rich text={t.contrib.remaining} vars={{ rem: <Amount className="text-ink font-bold">{money(remaining, lang)}</Amount> }} />
                </span>
                <span className="text-ink-muted">
                  <Rich
                    text={t.contrib.range}
                    vars={{ min: <Amount>{money(POT.limits.min, lang, 0)}</Amount>, max: <Amount>{money(max, lang, 0)}</Amount> }}
                  />
                </span>
              </div>
              {amountError && (
                <p role="alert" className="text-danger-ink mt-1.5 text-xs font-semibold">
                  {amountError}
                </p>
              )}
            </fieldset>

            <div className="mt-6 space-y-2">
              <Field label={fill(t.contrib.name, { name: owner })}>
                {({ id }) => (
                  <div className={SURFACE}>
                    <UserRound className="text-ink-muted size-4 shrink-0" aria-hidden />
                    <input
                      id={id}
                      maxLength={40}
                      autoComplete="given-name"
                      disabled={anon}
                      value={anon ? t.common.aFriend : displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      className="min-w-0 flex-1 bg-transparent outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>
                )}
              </Field>
              <Checkbox checked={anon} onChange={setAnon}>
                {t.contrib.anon} <span className="text-ink-muted text-xs">{t.contrib.anonHint}</span>
              </Checkbox>
            </div>

            <Field
              className="mt-4"
              label={fill(t.contrib.message, { name: owner })}
              note={fill(t.contrib.messageHint, { name: owner })}
              error={linkError ? t.create.linkError : undefined}
              aside={<Counter n={message.length} max={MAX_MESSAGE} />}
            >
              {({ id, describedBy, invalid }) => (
                <div className={cn(SURFACE, 'h-auto min-h-[88px] items-start py-3')}>
                  <textarea
                    id={id}
                    rows={2}
                    maxLength={MAX_MESSAGE}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    aria-describedby={describedBy}
                    aria-invalid={invalid || undefined}
                    className="min-w-0 flex-1 resize-none bg-transparent outline-none"
                  />
                </div>
              )}
            </Field>

            <dl className="border-border mt-6 space-y-2.5 border-t border-dashed pt-5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">{t.contrib.contribution}</dt>
                <dd>
                  <Amount className="text-ink font-medium">{money(amountOk ? amount : 0, lang)}</Amount>
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">{t.contrib.fee}</dt>
                <dd>
                  <Amount className="text-ink font-medium">{money(0, lang)}</Amount>
                </dd>
              </div>
              <div className="bg-secondary/5 -mx-2 flex items-center justify-between rounded-md px-3 py-3">
                <dt className="text-brand-ink font-bold">{t.contrib.total}</dt>
                <dd>
                  <Amount className="text-brand-ink text-xl font-bold">{money(amountOk ? amount : 0, lang)}</Amount>
                </dd>
              </div>
            </dl>
          </section>

          {/* What happens on a cancel, who is paying, then the gateway. */}
          <section aria-labelledby="gp-c-cancel" className="border-border bg-card rounded-3xl border p-5 sm:p-6">
            <h2 id="gp-c-cancel" className="text-brand-ink text-base font-bold">
              {t.contrib.onCancel}
            </h2>
            <div role="radiogroup" aria-labelledby="gp-c-cancel" className="mt-3 space-y-3">
              <RadioCard
                checked={onCancel === 'REFUND'}
                onPick={() => setOnCancel('REFUND')}
                icon={RotateCcw}
                title={t.contrib.refund}
                sub={t.contrib.refundSub}
              >
                {onCancel === 'REFUND' && (
                  <div className="mt-3 ps-8">
                    <p id="gp-refund-to" className="text-ink mb-2 text-xs font-bold">
                      {t.contrib.refundTo}
                    </p>
                    <div role="radiogroup" aria-labelledby="gp-refund-to" className="grid gap-2 sm:grid-cols-2">
                      {(['CARD', 'WALLET'] as const).map((key) => {
                        const active = effectiveRefundTo === key;
                        const locked = key === 'WALLET' && !signedIn;
                        return (
                          <button
                            key={key}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            disabled={locked}
                            onClick={() => setRefundTo(key)}
                            className={cn(
                              'flex min-h-11 cursor-pointer flex-wrap items-center justify-center gap-x-2 rounded-xl border px-3 py-1 text-center text-sm font-bold transition-colors disabled:cursor-not-allowed',
                              FOCUS,
                              active ? 'border-action bg-card text-action-ink ring-action ring-1' : 'border-border bg-card text-ink',
                              locked && 'text-ink-muted',
                            )}
                          >
                            {key === 'CARD' ? <CreditCard className="size-4" aria-hidden /> : <Wallet className="size-4" aria-hidden />}
                            {key === 'CARD' ? t.contrib.card : t.contrib.wallet}
                            {locked && <span className="text-[11px] font-medium">{t.contrib.walletSignIn}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </RadioCard>
              {gifts && (
                <RadioCard
                  checked={onCancel === 'GIFT'}
                  onPick={() => setOnCancel('GIFT')}
                  icon={Gift}
                  title={fill(t.contrib.gift, { name: owner })}
                  sub={fill(t.contrib.giftSub, { name: owner })}
                />
              )}
            </div>

            <div className="border-border mt-6 border-t pt-5">
              {signedIn ? (
                <p className="border-success/30 bg-success-soft/60 text-ink flex items-center gap-2 rounded-xl border px-3.5 py-3 text-sm font-semibold">
                  <ShieldCheck className="text-success-ink size-4 shrink-0" aria-hidden />
                  <Rich text={t.contrib.signedAs} vars={{ email: <bdi dir="ltr">s•••@example.com</bdi> }} />
                </p>
              ) : (
                <div className="space-y-4">
                  <Field label={t.contrib.email} note={codeSent ? fill(t.contrib.codeSent, { email }) : undefined}>
                    {({ id, describedBy }) => (
                      <div className="flex gap-2">
                        <div className={SURFACE}>
                          <Mail className="text-ink-muted size-4 shrink-0" aria-hidden />
                          <input
                            id={id}
                            type="email"
                            dir="ltr"
                            autoComplete="email"
                            placeholder={t.contrib.emailPh}
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            aria-describedby={describedBy}
                            className="placeholder:text-ink-muted min-w-0 flex-1 bg-transparent outline-none rtl:text-end"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={!/^\S+@\S+\.\S+$/.test(email)}
                          onClick={() => setCodeSent(true)}
                          className={cn(SOFT_ACTION, 'min-h-12 shrink-0 disabled:cursor-not-allowed disabled:opacity-50')}
                        >
                          {codeSent ? t.contrib.resend : t.contrib.send}
                        </button>
                      </div>
                    )}
                  </Field>
                  {codeSent && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <span className="text-ink text-sm font-bold">{t.contrib.code}</span>
                      <CodeBoxes compact value={code} onChange={setCode} label={t.contrib.code} />
                      {code.length === 6 && (
                        <span className="bg-success-soft text-success-ink inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold">
                          <CheckCircle2 className="size-3.5" aria-hidden />
                          {t.contrib.verified}
                        </span>
                      )}
                    </div>
                  )}
                  <TurnstileBox checked={robot} onChange={setRobot} />
                </div>
              )}
            </div>

            <div className="mt-4">
              <Checkbox checked={terms} onChange={setTerms}>
                {t.contrib.agree}{' '}
                <a href="#" onClick={(event) => event.preventDefault()} className="text-action-ink font-bold underline-offset-2 hover:underline">
                  {t.contrib.terms}
                </a>{' '}
                {t.contrib.and}{' '}
                <a href="#" onClick={(event) => event.preventDefault()} className="text-action-ink font-bold underline-offset-2 hover:underline">
                  {t.contrib.refundPolicy}
                </a>
              </Checkbox>
            </div>

            <button
              type="button"
              disabled={!canPay}
              aria-describedby="gp-pay-note"
              onClick={() => {
                setPaying(true);
                window.setTimeout(onPaid, 1200);
              }}
              className={cn(CTA, 'mt-4 w-full')}
            >
              <Lock className="size-4" aria-hidden />
              {paying ? t.contrib.paying : <Rich text={t.contrib.pay} vars={{ amount: <Amount>{money(amountOk ? amount : 0, lang)}</Amount> }} />}
            </button>
            <div id="gp-pay-note" className="mt-2.5 space-y-1 text-center text-xs">
              {missing.length > 0 && !paying ? (
                <p className="text-warning-ink font-semibold">{fill(t.contrib.missing, { list: missing.join(lang === 'ar' ? '، ' : ', ') })}</p>
              ) : (
                <p className="text-ink-muted">{t.contrib.seat}</p>
              )}
              <p className="text-ink-muted flex items-center justify-center gap-1.5">
                <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
                {t.contrib.cardNote}
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
