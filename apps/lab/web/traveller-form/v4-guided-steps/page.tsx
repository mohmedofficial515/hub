import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Dialog } from 'radix-ui';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CircleAlert, CircleCheck, LoaderCircle, Plus, UserPen, UserPlus, X } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { EMPTY_TRAVELLER, SAMPLE_TRAVELLER, fill, parseMrz, suggestedTitle, type Title, type TravellerValues } from '../kit';
import { messages } from './i18n';
import { AccountBackdrop } from './parts/backdrop';
import {
  STEPS,
  STEP_FIELDS,
  documentStarted,
  firstFailingStep,
  mockSave,
  readScenario,
  validateStep,
  withDefaults,
  type StepErrors,
  type StepId,
  type View,
} from './parts/model';
import { StepDocument } from './parts/step-document';
import { StepPersonal } from './parts/step-personal';
import { StepWho } from './parts/step-who';
import { Stepper } from './parts/stepper';
import { Summary } from './parts/summary';

const ORDER: View[] = ['who', 'personal', 'document', 'summary'];
type SaveState = 'idle' | 'saving' | 'failed' | 'saved';

interface FormState {
  values: TravellerValues;
  view: View;
  done: Set<StepId>;
  edit: boolean;
}

function initialState(): FormState {
  const s = readScenario();
  if (s.edit) return { values: SAMPLE_TRAVELLER, view: s.step ?? 'summary', done: new Set(STEPS), edit: true };
  const view = s.step ?? 'who';
  const reached = view === 'summary' ? STEPS.length : STEPS.indexOf(view);
  return { values: EMPTY_TRAVELLER, view, done: new Set(STEPS.slice(0, reached)), edit: false };
}

/**
 * v4-guided-steps (base v2-field-kit): the traveller dialog as three short steps — who, personal details, travel
 * document — then a summary where every group can be reopened. A passport's two MRZ lines fill all three steps and
 * jump straight to the summary. `?scenario=edit` opens a saved traveller on the summary; `&step=personal|document|
 * summary` opens a step; `&save=fail` makes the mock save fail.
 */
export default function Page() {
  const t = useT(messages);
  const rtl = useLocale() === 'ar';
  const reduce = useReducedMotion();

  const [open, setOpen] = useState(true);
  const [form, setForm] = useState<FormState>(initialState);
  const { values, view, done, edit } = form;
  const [errors, setErrors] = useState<StepErrors>({});
  const [focusTick, setFocusTick] = useState(0);
  const [direction, setDirection] = useState(1);
  const [returnToSummary, setReturnToSummary] = useState(false);
  const [titleTouched, setTitleTouched] = useState(edit);
  const [filled, setFilled] = useState<string[]>([]);
  const [save, setSave] = useState<SaveState>('idle');
  const navigated = useRef(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  const reset = () => {
    setForm({ values: EMPTY_TRAVELLER, view: 'who', done: new Set(), edit: false });
    setErrors({});
    setReturnToSummary(false);
    setTitleTouched(false);
    setFilled([]);
    setSave('idle');
    navigated.current = false;
  };

  const set = <K extends keyof TravellerValues>(key: K, value: TravellerValues[K]) => {
    setForm((f) => {
      const next = { ...f.values, [key]: value };
      if ((key === 'gender' || key === 'dateOfBirth') && !titleTouched) next.title = suggestedTitle(next.gender, next.dateOfBirth);
      return { ...f, values: next };
    });
    setErrors((e) => {
      if (!(key in e)) return e;
      const rest = { ...e };
      delete rest[key as keyof StepErrors];
      return rest;
    });
    if (save === 'failed') setSave('idle');
  };

  const goTo = (target: View) => {
    navigated.current = true;
    setDirection(ORDER.indexOf(target) >= ORDER.indexOf(view) ? 1 : -1);
    setErrors({});
    setForm((f) => ({ ...f, view: target }));
  };

  /** Validates the open step; marks it done when it passes. */
  const pass = (): boolean => {
    if (view === 'summary') return true;
    const errs = validateStep(view, values);
    if (Object.keys(errs).length) {
      setErrors(errs);
      setFocusTick((n) => n + 1);
      return false;
    }
    setForm((f) => ({ ...f, done: new Set(f.done).add(view as StepId) }));
    return true;
  };

  const next = () => {
    if (!pass()) return;
    if (returnToSummary || view === 'document') {
      setReturnToSummary(false);
      goTo('summary');
    } else goTo(ORDER[ORDER.indexOf(view) + 1]);
  };

  const back = () => {
    setReturnToSummary(false);
    goTo(ORDER[Math.max(0, ORDER.indexOf(view) - 1)]);
  };

  const onStepper = (step: StepId) => {
    // Going forward through the stepper still checks the step you leave.
    if (ORDER.indexOf(step) > ORDER.indexOf(view) && !pass()) return;
    if (view === 'summary') setReturnToSummary(true);
    goTo(step);
  };

  const skip = () => {
    setForm((f) => ({ ...f, done: new Set(f.done).add('document') }));
    setReturnToSummary(false);
    goTo('summary');
  };

  const onMrz = (text: string): boolean => {
    const parsed = parseMrz(text);
    if (!parsed) return false;
    const keys = Object.entries(parsed)
      .filter(([k, v]) => v && k !== 'documentType')
      .map(([k]) => k);
    setForm((f) => {
      const values = { ...f.values, ...parsed };
      if (!titleTouched) values.title = suggestedTitle(values.gender, values.dateOfBirth);
      const passed = STEPS.filter((s) => Object.keys(validateStep(s, values)).length === 0);
      return { ...f, values, done: new Set(passed) };
    });
    setFilled(keys);
    setReturnToSummary(false);
    goTo('summary');
    return true;
  };

  const submit = async () => {
    const failing = firstFailingStep(values);
    if (failing) {
      setReturnToSummary(true);
      goTo(failing);
      setErrors(validateStep(failing, values));
      setFocusTick((n) => n + 1);
      return;
    }
    setSave('saving');
    try {
      await mockSave(readScenario().failSave);
      setForm((f) => ({ ...f, values: withDefaults(f.values) }));
      setSave('saved');
    } catch {
      setSave('failed');
    }
  };

  // Focus the first field with an error once the step has drawn it.
  useEffect(() => {
    if (!focusTick || view === 'summary') return;
    const id = window.setTimeout(() => {
      const key = STEP_FIELDS[view].find((k) => k in errors);
      const box = key && bodyRef.current?.querySelector(`[data-field="${key}"]`);
      const target = box?.querySelector<HTMLElement>('input, textarea, [role="radio"][tabindex="0"], button');
      target?.focus();
      target?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    }, 60);
    return () => window.clearTimeout(id);
  }, [focusTick]); // eslint-disable-line react-hooks/exhaustive-deps

  // Each step starts at the top of the scroll area.
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [view]);

  const errorOf = (key: keyof TravellerValues | 'relationship') => {
    const type = errors[key as keyof StepErrors];
    if (!type) return undefined;
    return t.errors[key]?.[type] ?? t.errors.generic[type];
  };

  const errorCount = Object.keys(errors).length;
  const stepName = (v: View) => (v === 'summary' ? t.review : t.steps[v].short);
  const nextLabel = returnToSummary
    ? t.toSummary
    : view === 'document' || view === 'summary'
      ? fill(t.next, { step: t.review })
      : fill(t.next, { step: stepName(ORDER[ORDER.indexOf(view) + 1]) });
  const offset = (rtl ? -1 : 1) * 36;
  const slide = {
    enter: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: d * offset }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: -d * offset }),
  };
  const savedName = [values.givenName, values.familyName].filter(Boolean).join(' ');

  return (
    <MotionConfig reducedMotion="user">
      <AccountBackdrop
        onAdd={() => {
          reset();
          setOpen(true);
        }}
      />
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/50 sm:p-4">
            <Dialog.Content
              aria-describedby={undefined}
              onOpenAutoFocus={(e) => e.preventDefault()}
              className="relative flex h-dvh w-full flex-col overflow-hidden bg-background text-ink shadow-xl outline-none sm:h-[min(800px,calc(100dvh-2rem))] sm:max-w-2xl sm:rounded-3xl sm:border sm:border-border"
            >
              {/* Header: who we are adding, and where we are. */}
              <div className="shrink-0 border-b border-border px-4 pt-4 pb-3 sm:px-6 sm:pt-5 sm:pb-4">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-action-soft text-action-ink sm:size-11">
                    {edit ? <UserPen className="size-5" aria-hidden /> : <UserPlus className="size-5" aria-hidden />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Dialog.Title className="text-lg font-bold text-brand-ink">{edit ? t.titleEdit : t.titleAdd}</Dialog.Title>
                    <p className="mt-0.5 hidden text-sm text-ink-muted sm:block">{t.subtitle}</p>
                  </div>
                  <Dialog.Close
                    aria-label={t.close}
                    className="-me-1.5 -mt-1 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-ink-muted transition-colors outline-none hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/50"
                  >
                    <X className="size-5" aria-hidden />
                  </Dialog.Close>
                </div>
                <div className="mt-3 sm:mt-4">
                  <Stepper view={view} done={done} onGo={onStepper} />
                </div>
              </div>

              {/* Body: one step at a time, in a scroll area of fixed height so the dialog never jumps. */}
              <div ref={bodyRef} className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:thin]">
                {save === 'saved' ? (
                  <Saved name={savedName} edit={edit} />
                ) : (
                  <AnimatePresence mode="wait" initial={false} custom={direction}>
                    <motion.div
                      key={view}
                      custom={direction}
                      variants={slide}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: reduce ? 0.12 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="px-4 py-5 sm:px-6 sm:py-6"
                    >
                      <StepHeading focusOnMount={navigated.current} title={t.steps[view].name} lead={t.steps[view].lead} />
                      {view === 'who' && (
                        <StepWho value={values.relationship} onChange={(r) => set('relationship', r)} error={errorOf('relationship')} onMrz={onMrz} />
                      )}
                      {view === 'personal' && (
                        <StepPersonal
                          values={values}
                          set={set}
                          titleSuggested={!titleTouched}
                          onTitle={(title: Title) => {
                            setTitleTouched(true);
                            set('title', title);
                          }}
                          errorOf={errorOf}
                        />
                      )}
                      {view === 'document' && (
                        <StepDocument
                          values={values}
                          set={set}
                          errorOf={errorOf}
                          moreOpen={Boolean(values.nativeGivenName || values.nickname || values.frequentFlyer.length)}
                        />
                      )}
                      {view === 'summary' && (
                        <Summary
                          values={values}
                          filled={filled}
                          onEdit={(step) => {
                            setReturnToSummary(true);
                            goTo(step);
                          }}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>

              {/* Footer: always at the bottom of the sheet. */}
              <div className="shrink-0 border-t border-border bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
                {save === 'failed' && (
                  <p role="alert" className="mb-3 flex items-start gap-2 rounded-xl bg-danger-soft px-3 py-2.5 text-sm font-semibold text-danger-ink">
                    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                    {t.saveFailed}
                  </p>
                )}
                {errorCount > 1 && view !== 'summary' && (
                  <p role="status" className="mb-3 text-xs font-semibold text-danger-ink">
                    {fill(t.fixErrors, { n: errorCount })}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  {save === 'saved' ? (
                    <>
                      {!edit && (
                        <FooterButton variant="secondary" onClick={reset}>
                          <Plus className="size-4" aria-hidden />
                          {t.addAnother}
                        </FooterButton>
                      )}
                      <FooterButton variant="primary" className="ms-auto" onClick={() => setOpen(false)}>
                        {t.done}
                      </FooterButton>
                    </>
                  ) : (
                    <>
                      {view === 'who' ? (
                        <FooterButton variant="secondary" onClick={() => setOpen(false)}>
                          {t.cancel}
                        </FooterButton>
                      ) : (
                        <FooterButton variant="secondary" onClick={back} disabled={save === 'saving'}>
                          <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
                          {t.back}
                        </FooterButton>
                      )}
                      <div className="ms-auto flex min-w-0 items-center gap-2">
                        {view === 'document' && !returnToSummary && !documentStarted(values) && (
                          <FooterButton variant="ghost" onClick={skip}>
                            {t.skip}
                          </FooterButton>
                        )}
                        {view === 'summary' ? (
                          <FooterButton variant="primary" onClick={submit} disabled={save === 'saving'} aria-busy={save === 'saving'}>
                            {save === 'saving' ? (
                              <>
                                <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                                {t.saving}
                              </>
                            ) : save === 'failed' ? (
                              t.retry
                            ) : edit ? (
                              t.saveChanges
                            ) : (
                              t.save
                            )}
                          </FooterButton>
                        ) : (
                          <FooterButton variant="primary" onClick={next}>
                            <span className="truncate">{nextLabel}</span>
                            <ArrowRight className="size-4 shrink-0 rtl:-scale-x-100" aria-hidden />
                          </FooterButton>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </Dialog.Content>
          </Dialog.Overlay>
        </Dialog.Portal>
      </Dialog.Root>
    </MotionConfig>
  );
}

function StepHeading({ title, lead, focusOnMount }: { title: string; lead: string; focusOnMount: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusOnMount) ref.current?.focus({ preventScroll: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="mb-5">
      <h3 ref={ref} tabIndex={-1} className="text-xl font-bold text-brand-ink outline-none sm:text-2xl">
        {title}
      </h3>
      <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-ink-muted">{lead}</p>
    </div>
  );
}

function Saved({ name, edit }: { name: string; edit: boolean }) {
  const t = useT(messages);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      role="status"
      className="flex h-full flex-col items-center justify-center gap-3 px-6 py-10 text-center"
    >
      <span className="grid size-16 place-items-center rounded-full bg-success-soft text-success-ink">
        <CircleCheck className="size-8" aria-hidden />
      </span>
      <h3 className="text-xl font-bold text-brand-ink">
        {t.savedTitle
          .split('{name}')
          .map((part, i, all) => (
            <span key={i}>
              {part}
              {i < all.length - 1 && (
                <bdi dir="ltr" className="tracking-wide">
                  {name}
                </bdi>
              )}
            </span>
          ))}
      </h3>
      {!edit && <p className="max-w-sm text-sm leading-relaxed text-ink-muted">{t.savedBody}</p>}
    </motion.div>
  );
}

function FooterButton({
  variant,
  className,
  children,
  ...props
}: { variant: 'primary' | 'secondary' | 'ghost'; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'inline-flex h-11 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60 sm:h-12 sm:px-5',
        variant === 'primary' && 'bg-action text-action-foreground shadow-sm hover:bg-action-hover focus-visible:ring-action/30',
        variant === 'secondary' && 'border border-border-strong bg-background text-ink hover:bg-surface-2 focus-visible:ring-action/20',
        variant === 'ghost' && 'px-3 text-action-ink hover:bg-action-soft focus-visible:ring-action/20',
        className,
      )}
    >
      {children}
    </button>
  );
}
