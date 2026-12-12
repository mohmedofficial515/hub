import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookUser, CircleAlert, CircleCheck, ChevronDown, Loader2, Mars, Sparkles, User, UserRoundPlus, UserRoundPen, Users, Venus, X } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { PROFILE_COUNTRIES } from '@lab/mocks/countries';
import {
  ChoiceChips,
  CountrySelect,
  DateField,
  EMPTY_TRAVELLER,
  RELATIONSHIPS,
  SAMPLE_TRAVELLER,
  Select,
  TITLES,
  TextField,
  ageCategory,
  completion,
  suggestedTitle,
  todayIso,
  validate,
  type Errors,
  type TravellerValues,
} from '../kit';
import { messages } from './i18n';
import { AccountBackdrop } from './parts/backdrop';
import { DocumentFields, type DocMode } from './parts/document';
import { ExtrasFields } from './parts/extras';
import { MrzLane } from './parts/mrz-lane';
import { Flash, SectionCard } from './parts/section-card';
import { SectionChips, SectionRail, type SectionId, type SectionState, type SectionStatus } from './parts/section-nav';

const IDENTITY_KEYS = ['givenName', 'familyName', 'dateOfBirth', 'gender', 'nationality'] as const;
const DOC_KEYS = ['documentNumber', 'issuingCountry', 'expiresOn'] as const;
/** Visual order, so a failed save lands on the first wrong field the eye would meet. */
const FIELD_ORDER: Array<keyof TravellerValues> = ['gender', 'givenName', 'familyName', 'dateOfBirth', 'nationality', ...DOC_KEYS];

function readScenario() {
  const query = new URLSearchParams(location.hash.split('?')[1] ?? '');
  return { edit: query.get('scenario') === 'edit', failSave: query.get('save') === 'fail' };
}

export default function Page() {
  const t = useT(messages);
  const [scenario, setScenario] = useState(readScenario);
  const [open, setOpen] = useState(true);
  const [savedName, setSavedName] = useState<string | null>(null);
  const [session, setSession] = useState(0);

  useEffect(() => {
    const onHash = () => {
      setScenario(readScenario());
      setSession((s) => s + 1);
      setOpen(true);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <>
      <AccountBackdrop
        t={t.page}
        inert={open}
        savedName={savedName}
        onOpen={() => {
          setSavedName(null);
          setSession((s) => s + 1);
          setOpen(true);
        }}
      />
      <AnimatePresence>
        {open && (
          <TravellerDialog
            key={session}
            edit={scenario.edit}
            failSave={scenario.failSave}
            onClose={() => setOpen(false)}
            onSaved={(name) => {
              setSavedName(name);
              setOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}

interface DialogProps {
  edit: boolean;
  failSave: boolean;
  onClose: () => void;
  onSaved: (name: string) => void;
}

function TravellerDialog({ edit, failSave, onClose, onSaved }: DialogProps) {
  const t = useT(messages);
  const reduce = useReducedMotion();
  const initial = edit ? SAMPLE_TRAVELLER : EMPTY_TRAVELLER;
  const savedDoc = edit && initial.documentNumber ? initial : null;

  const [values, setValues] = useState<TravellerValues>(initial);
  const [titleTouched, setTitleTouched] = useState(edit);
  const [showErrors, setShowErrors] = useState(false);
  const [docMode, setDocMode] = useState<DocMode>(savedDoc ? 'saved' : 'none');
  const [extrasOpen, setExtrasOpen] = useState(false);
  const [flash, setFlash] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const failedOnce = useRef(false);
  const [active, setActive] = useState<SectionId>('identity');

  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<SectionId, HTMLElement | null>>({ identity: null, document: null, extras: null });
  const spyLock = useRef(0);

  const set = useCallback(<K extends keyof TravellerValues>(key: K, value: TravellerValues[K]) => {
    setValues((v) => {
      const next = { ...v, [key]: value };
      // The issuer defaults to the nationality once a document is actually being entered: setting it earlier
      // would make the kit count an untouched optional document as "started".
      if ((key === 'documentNumber' || key === 'expiresOn') && value && !next.issuingCountry && next.nationality) {
        next.issuingCountry = next.nationality;
      }
      return next;
    });
    setSaveFailed(false);
  }, []);

  // Title follows gender and age until the customer picks one themselves.
  useEffect(() => {
    if (titleTouched) return;
    const suggestion = suggestedTitle(values.gender, values.dateOfBirth);
    if (suggestion !== values.title) setValues((v) => ({ ...v, title: suggestion }));
  }, [values.gender, values.dateOfBirth, titleTouched]); // eslint-disable-line react-hooks/exhaustive-deps

  const errors: Errors = useMemo(() => (showErrors ? validate(values) : {}), [showErrors, values]);
  const errorCount = Object.keys(errors).length;
  const errorText = (key: keyof TravellerValues) => {
    const e = errors[key];
    return e ? t.errors[e] : undefined;
  };

  const { done, total } = completion(values);
  const left = total - done;

  // ── Section status (rail, chips, card headers) ──────────────────────────────────────────────────────
  const sections: SectionStatus[] = useMemo(() => {
    const stateOf = (keys: readonly (keyof TravellerValues)[], n: number, of: number): SectionState =>
      keys.some((k) => errors[k]) ? 'error' : n === of ? 'complete' : n > 0 ? 'partial' : 'empty';
    const idDone = IDENTITY_KEYS.filter((k) => values[k]).length;
    const docDone = docMode === 'saved' ? 3 : DOC_KEYS.filter((k) => values[k]).length;
    const extrasDone = [values.nativeGivenName, values.nativeFamilyName, values.nickname].filter(Boolean).length + values.frequentFlyer.filter((f) => f.number).length;
    const idState = stateOf(IDENTITY_KEYS, idDone, IDENTITY_KEYS.length);
    const docState = stateOf(DOC_KEYS, docDone, 3);
    return [
      {
        id: 'identity',
        title: t.sections.identity.title,
        icon: User,
        state: idState,
        done: idDone,
        total: IDENTITY_KEYS.length,
        meta: t.count(idDone, IDENTITY_KEYS.length),
        stateLabel: t.state[idState],
      },
      {
        id: 'document',
        title: t.sections.document.title,
        icon: BookUser,
        state: docState,
        done: docDone,
        total: 3,
        optional: true,
        meta: docDone === 0 ? t.state.optional : t.count(docDone, 3),
        stateLabel: docDone === 0 && docState === 'empty' ? t.state.optional : t.state[docState],
      },
      {
        id: 'extras',
        title: t.sections.extras.title,
        icon: Sparkles,
        state: extrasDone ? 'complete' : 'empty',
        done: extrasDone ? 1 : 0,
        total: 1,
        optional: true,
        meta: extrasDone ? t.extrasCount(extrasDone) : t.state.optional,
        stateLabel: extrasDone ? t.extrasCount(extrasDone) : t.state.optional,
      },
    ];
  }, [values, errors, docMode, t]);
  const byId = Object.fromEntries(sections.map((s) => [s.id, s])) as Record<SectionId, SectionStatus>;

  // ── Scroll-spy ──────────────────────────────────────────────────────────────────────────────────────
  const onScroll = () => {
    if (Date.now() < spyLock.current) return;
    const body = bodyRef.current;
    if (!body) return;
    const atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 4;
    const top = body.getBoundingClientRect().top;
    let current: SectionId = 'identity';
    for (const id of ['identity', 'document', 'extras'] as SectionId[]) {
      const el = sectionRefs.current[id];
      if (el && el.getBoundingClientRect().top - top <= 96) current = id;
    }
    setActive(atEnd ? 'extras' : current);
  };

  const scrollToEl = (el: HTMLElement, offset = 12) => {
    const body = bodyRef.current;
    if (!body) return;
    const y = el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - offset;
    body.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };

  const go = (id: SectionId) => {
    const el = sectionRefs.current[id];
    if (!el) return;
    setActive(id);
    spyLock.current = Date.now() + 700;
    if (id === 'extras') setExtrasOpen(true);
    scrollToEl(el);
    el.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
  };

  // ── MRZ fill ────────────────────────────────────────────────────────────────────────────────────────
  const onMrz = (parsed: Partial<TravellerValues>) => {
    const filled = Object.entries(parsed).filter(([, v]) => v !== '' && v !== undefined);
    setValues((v) => ({ ...v, ...Object.fromEntries(filled) }));
    if (docMode !== 'none') setDocMode('editing');
    const keys = new Set(filled.map(([k]) => k));
    setFlash(keys);
    window.setTimeout(() => setFlash(new Set()), 1800);
    return filled.length;
  };

  // ── Save ────────────────────────────────────────────────────────────────────────────────────────────
  const save = () => {
    const found = validate(values);
    const first = FIELD_ORDER.find((k) => found[k]);
    if (first) {
      setShowErrors(true);
      const wrap = dialogRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
      if (wrap) {
        spyLock.current = Date.now() + 700;
        setActive(DOC_KEYS.includes(first as (typeof DOC_KEYS)[number]) ? 'document' : 'identity');
        scrollToEl(wrap, 24);
        wrap
          .querySelector<HTMLElement>('input, [role="radio"][tabindex="0"], button[aria-haspopup], button')
          ?.focus({ preventScroll: true });
      }
      return;
    }
    setSaving(true);
    setSaveFailed(false);
    window.setTimeout(() => {
      setSaving(false);
      if (failSave && !failedOnce.current) {
        failedOnce.current = true;
        setSaveFailed(true);
        return;
      }
      onSaved(`${values.givenName} ${values.familyName}`.trim());
    }, 900);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    // Popovers render in a portal; their Escape must close them, not the dialog.
    if (e.key === 'Escape' && dialogRef.current?.contains(e.target as Node)) {
      e.stopPropagation();
      onClose();
    }
  };

  // First field on desktop; on phones focus stays on the dialog so the keyboard does not cover the form.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 768px)').matches;
    const target = wide ? dialogRef.current?.querySelector<HTMLElement>('[data-autofocus]') : dialogRef.current;
    target?.focus({ preventScroll: true });
  }, []);

  const relationOptions = RELATIONSHIPS.map((r) => ({
    value: r,
    label: t.relations[r].label,
    description: t.relations[r].description || undefined,
  }));
  const age = ageCategory(values.dateOfBirth);
  const title = edit ? t.titleEdit : t.titleAdd;
  const HeaderIcon = edit ? UserRoundPen : UserRoundPlus;
  const navProps = { label: t.sectionsNav, sections, active, onGo: go };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6" onKeyDown={onKeyDown}>
      <motion.div
        className="absolute inset-0 bg-surface-inverse/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.2 }}
        onClick={onClose}
        aria-hidden
      />
      <motion.div
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby="traveller-dialog-title"
        aria-describedby="traveller-dialog-sub"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.99 }}
        transition={{ duration: reduce ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'relative flex h-dvh w-full flex-col overflow-hidden bg-card text-ink shadow-2xl outline-none',
          'md:h-[min(880px,calc(100dvh-3rem))] md:max-w-3xl md:rounded-3xl md:border md:border-border lg:max-w-[52rem]',
        )}
      >
        {/* Header */}
        <div className="shrink-0 bg-card">
          <div className="flex items-start gap-3 px-4 pt-4 pb-3 md:px-6 md:pt-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-action-soft text-action-ink" aria-hidden>
              <HeaderIcon className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="traveller-dialog-title" className="text-lg font-bold text-brand-ink">
                {title}
              </h2>
              <p id="traveller-dialog-sub" className="text-[13px] font-medium text-ink-muted">
                {t.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="-me-1 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-ink-muted outline-none hover:bg-surface-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/60"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <CompletionMeter done={done} total={total} label={t.progress(done, total)} />
          <SectionChips {...navProps} />
        </div>

        <div className="flex min-h-0 flex-1 border-t border-border">
          <SectionRail {...navProps} />
          <div ref={bodyRef} onScroll={onScroll} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain bg-surface-2">
            <div className="space-y-4 p-3 sm:p-4 md:p-5">
              {/* 1. Identity */}
              <SectionCard
                ref={(el) => {
                  sectionRefs.current.identity = el;
                }}
                status={byId.identity}
                why={t.sections.identity.why}
                icon={User}
              >
                <MrzLane t={t.mrz} onFill={onMrz} />
                <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                  <Select
                    label={t.relationship}
                    value={values.relationship}
                    onChange={(v) => set('relationship', v as TravellerValues['relationship'])}
                    options={relationOptions}
                    icon={Users}
                    clearable
                    optional
                    hint={t.relationshipHint}
                  />
                  <Flash on={flash.has('gender')} field="gender">
                    <ChoiceChips
                      label={t.gender}
                      value={values.gender}
                      onChange={(v) => set('gender', v)}
                      choices={[
                        { value: 'M', label: t.male, icon: Mars },
                        { value: 'F', label: t.female, icon: Venus },
                      ]}
                      error={errorText('gender')}
                    />
                  </Flash>
                  <div data-field="title" className="sm:col-span-2">
                    <ChoiceChips
                      label={t.title}
                      value={values.title}
                      onChange={(v) => {
                        setTitleTouched(true);
                        set('title', v);
                      }}
                      choices={TITLES.map((x) => ({ value: x, label: t.titles[x] }))}
                      optional
                      hint={!titleTouched && values.title ? t.titleSuggested : t.titleHint}
                    />
                  </div>
                  <Flash on={flash.has('givenName')} field="givenName">
                    <TextField
                      data-autofocus={edit ? undefined : true}
                      label={t.givenName}
                      value={values.givenName}
                      onChange={(v) => set('givenName', v)}
                      mode="passport-name"
                      icon={User}
                      max={50}
                      placeholder="AHMED MOHAMED"
                      autoComplete="given-name"
                      hint={t.givenNameHint}
                      error={errorText('givenName')}
                    />
                  </Flash>
                  <Flash on={flash.has('familyName')} field="familyName">
                    <TextField
                      label={t.familyName}
                      value={values.familyName}
                      onChange={(v) => set('familyName', v)}
                      mode="passport-name"
                      icon={User}
                      max={50}
                      placeholder="HASSAN"
                      autoComplete="family-name"
                      hint={t.familyNameHint}
                      error={errorText('familyName')}
                    />
                  </Flash>
                  <Flash on={flash.has('dateOfBirth')} field="dateOfBirth">
                    <DateField
                      label={t.birth}
                      value={values.dateOfBirth}
                      onChange={(v) => set('dateOfBirth', v)}
                      min="1900-01-01"
                      max={todayIso()}
                      startView="years"
                      defaultYear={1990}
                      describe={() =>
                        age ? (
                          <span className="rounded-full bg-info-soft px-2 py-0.5 text-[11px] font-bold text-info-ink">{t.age[age]}</span>
                        ) : null
                      }
                      error={errorText('dateOfBirth')}
                    />
                  </Flash>
                  <Flash on={flash.has('nationality')} field="nationality">
                    <CountrySelect
                      label={t.nationality}
                      value={values.nationality}
                      onChange={(v) => set('nationality', v)}
                      use="nationality"
                      suggested={[PROFILE_COUNTRIES.nationality, PROFILE_COUNTRIES.residence]}
                      hint={t.nationalityHint}
                    />
                  </Flash>
                </div>
              </SectionCard>

              {/* 2. Travel document */}
              <SectionCard
                ref={(el) => {
                  sectionRefs.current.document = el;
                }}
                status={byId.document}
                why={t.sections.document.why}
                icon={BookUser}
              >
                <DocumentFields
                  t={t}
                  values={values}
                  set={set}
                  errors={errors}
                  errorText={errorText}
                  flash={flash}
                  mode={docMode}
                  saved={savedDoc}
                  onReplace={() => {
                    setDocMode('editing');
                    setValues((v) => ({ ...v, documentNumber: '', expiresOn: '' }));
                    window.setTimeout(() => dialogRef.current?.querySelector<HTMLElement>('[data-field="documentNumber"] input')?.focus());
                  }}
                  onRemove={() => {
                    setDocMode('removed');
                    setValues((v) => ({ ...v, documentNumber: '', issuingCountry: '', expiresOn: '' }));
                  }}
                  onUndo={() => {
                    setDocMode('saved');
                    if (savedDoc)
                      setValues((v) => ({
                        ...v,
                        documentType: savedDoc.documentType,
                        documentNumber: savedDoc.documentNumber,
                        issuingCountry: savedDoc.issuingCountry,
                        expiresOn: savedDoc.expiresOn,
                      }));
                  }}
                />
              </SectionCard>

              {/* 3. Extras */}
              <SectionCard
                ref={(el) => {
                  sectionRefs.current.extras = el;
                }}
                status={byId.extras}
                why={t.sections.extras.why}
                icon={Sparkles}
                bodyClassName="pb-0"
                action={
                  <button
                    type="button"
                    aria-expanded={extrasOpen}
                    aria-controls="extras-panel"
                    aria-label={extrasOpen ? t.extrasToggle.close : t.extrasToggle.open}
                    onClick={() => setExtrasOpen((o) => !o)}
                    className="flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl ps-3 pe-2 text-xs font-semibold text-ink-muted outline-none hover:bg-surface-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/60"
                  >
                    <span className="max-sm:sr-only">{byId.extras.meta}</span>
                    <ChevronDown className={cn('size-5 transition-transform duration-200', extrasOpen && 'rotate-180')} aria-hidden />
                  </button>
                }
              >
                <AnimatePresence initial={false}>
                  {extrasOpen && (
                    <motion.div
                      id="extras-panel"
                      initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="-mx-1.5 overflow-hidden px-1.5"
                    >
                      <div className="pt-1.5 pb-5">
                        <ExtrasFields t={t} values={values} set={set} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </SectionCard>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-border bg-card px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6">
          {saveFailed && (
            <p role="alert" className="mb-3 flex items-start gap-2 rounded-xl bg-danger-soft px-3 py-2.5 text-sm font-semibold text-danger-ink">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {t.saveError}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p aria-live="polite" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm font-semibold max-sm:basis-full">
              {showErrors && errorCount ? (
                <span className="flex items-center gap-1.5 text-danger-ink">
                  <CircleAlert className="size-4 shrink-0" aria-hidden />
                  {t.fixErrors(errorCount)}
                </span>
              ) : left > 0 ? (
                <span className="text-ink-muted">{t.left(left)}</span>
              ) : (
                <span className="flex items-center gap-1.5 text-success-ink">
                  <CircleCheck className="size-4 shrink-0" aria-hidden />
                  {t.ready}
                </span>
              )}
            </p>
            <div className="flex gap-2 max-sm:flex-1">
              <button
                type="button"
                onClick={onClose}
                className="h-12 cursor-pointer rounded-xl px-5 text-sm font-bold text-ink-muted ring-1 ring-border outline-none hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/60 max-sm:flex-1"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                aria-busy={saving || undefined}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-action px-6 text-sm font-bold text-action-foreground shadow-sm outline-none hover:bg-action-hover focus-visible:ring-2 focus-visible:ring-action/60 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait disabled:opacity-80 max-sm:flex-[2]"
              >
                {saving && <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />}
                {saving ? t.saving : saveFailed ? t.retry : t.save}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/** The slim meter under the header: required facts in, from the kit's `completion()`. */
function CompletionMeter({ done, total, label }: { done: number; total: number; label: string }) {
  const reduce = useReducedMotion();
  const full = done === total;
  return (
    <div className="flex items-center gap-3 px-4 pb-3 md:px-6">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3"
      >
        <motion.div
          className={cn('h-full rounded-full', full ? 'bg-success' : 'bg-action')}
          initial={false}
          animate={{ width: `${(done / total) * 100}%` }}
          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 160, damping: 26 }}
        />
      </div>
      <span className="shrink-0 text-xs font-semibold text-ink-muted tabular-nums">{label}</span>
    </div>
  );
}
