import { useEffect, useState } from 'react';

export type Scenario = 'ready' | 'blocked' | 'error';
export type Step = 1 | 2 | 3 | 'done';
export type Channel = 'whatsapp' | 'email';

export const DESTINATION: Record<Channel, string> = { whatsapp: '+20 10 •••• ••42', email: 'm•••••@example.com' };
export const DEMO_CODE = '123456';
const RESEND_SECONDS = 60;

/** The mock's state machine, shared so the versions differ only in design. */
export function useDeletionFlow(whatsappOn: boolean) {
  const [step, setStep] = useState<Step>(1);
  const [understood, setUnderstood] = useState(false);
  const [channel, setChannel] = useState<Channel>(whatsappOn ? 'whatsapp' : 'email');
  const [sent, setSent] = useState(false);
  const [code, setCodeValue] = useState('');
  const [wrong, setWrong] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (!sent || wait === 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [sent, wait]);

  const reset = () => {
    setCodeValue('');
    setWrong(false);
    setWait(RESEND_SECONDS);
  };

  return {
    step,
    setStep,
    understood,
    setUnderstood,
    channel,
    setChannel,
    sent,
    send: () => {
      reset();
      setSent(true);
    },
    changeChannel: () => {
      reset();
      setSent(false);
    },
    code,
    setCode: (value: string) => {
      setCodeValue(value.replace(/\D/g, '').slice(0, 6));
      setWrong(false);
    },
    wrong,
    wait,
    resend: reset,
    check: () => (code === DEMO_CODE ? setStep(3) : setWrong(true)),
  };
}
export type Flow = ReturnType<typeof useDeletionFlow>;
