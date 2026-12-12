import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AlertDialog, Dialog } from 'radix-ui';
import { ArrowLeft, ArrowRight, CircleAlert, CircleCheck, LoaderCircle, ScanLine, UserPen, UserPlus, WifiOff, X } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { EMPTY_TRAVELLER, SAMPLE_TRAVELLER, completion, fill, suggestedTitle, validate, type Errors, type TravellerValues } from '../kit';
import { messages } from './i18n';
import { AccountBackdrop } from './parts/backdrop';
import { FormBody, type FieldKey } from './parts/form-body';
import { MrzPopover } from './parts/mrz-popover';
import { SavedToast } from './parts/toast';

/** The order errors are visited in (top to bottom, start to end, the first section first). */
const ORDER: FieldKey[] = ['givenName', 'familyName', 'dateOfBirth', 'gender', 'documentNumber', 'issuingCountry', 'expiresOn'];
type CheckKey = 'givenName' | 'familyName' | 'dateOfBirth' | 'gender' | 'documentNumber' | 'issuingCountry' | 'expiresOn';

function query() {
  const q = new URLSearchParams(location.hash.split('?')[1] ?? '');
  return { mode: q.get('scenario') === 'edit' ? ('edit' as const) : ('add' as const), fail: q.get('fail') === '1' };
}

/** The first required fact still missing, for the footer's "next" link. */
function nextMissing(v: TravellerValues): CheckKey | null {
  const base: CheckKey[] = ['givenName', 'familyName', 'dateOfBirth', 'gender'];
  const missing = base.find((k) => !v[k]);
  if (missing) return missing;
  if (v.documentNumber || v.issuingCountry || v.expiresOn) {
    return (['documentNumber', 'issuingCountry', 'expiresOn'] as const).find((k) => !v[k]) ?? null;
  }
  return null;
}

/**
 * The rhythm of the dialog. Every vertical step follows the viewport height (the browser window, not the screen), so
 * the whole form fits without a scroller from 650 px tall and still breathes on tall windows. `--slot` is a field with
 * its 24 px note line reserved; `--row` the gap between rows (14 px at 657 px tall, 26 px at 900, 30 px from 980).
 */
const RHYTHM = {
  '--row': 'clamp(12px, 5vh - 19px, 30px)',
  '--slot': '98px',
} as CSSProperties;

/**
 * v8 — Calm form. The add / edit traveller dialog over the account page, as wide as v7 but with no preview: the
 * width holds the whole form in one view (two groups side by side, three columns of fields), with no scroller.
 */
export default function Page() {
  const t = useT(messages);
  const rtl = useLocale() === 'ar';
  const reduce = useReducedMotion();
  const { mode, fail } = useMemo(query, []);
  const editing = mode === 'edit';
  const initial = editing ? SAMPLE_TRAVELLER : EMPTY_TRAVELLER;

  const [open, setOpen] = useState(true);
  const [values, setValues] = useState<TravellerValues>(initial);
  const [titleAuto, setTitleAuto] = useState(!editing);
  const [issuerAuto, setIssuerAuto] = useState(false);
  const [savedDocument, setSavedDocument] = useState(editing);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const failNext = useRef(fail);
  const [saved, setSaved] = useState<TravellerValues[]>(editing ? [SAMPLE_TRAVELLER] : []);
  const [toast, setToast] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [flash, setFlash] = useState<ReadonlySet<FieldKey>>(new Set());
  const bodyRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const saveRef = useRef<HTMLButtonElement>(null);
  /** Where focus goes back to when "Keep editing" closes the discard question. */
  const returnFocus = useRef<HTMLElement | null>(null);
  const discarding = useRef(false);
  /** What the passport lines just filled, said once in the footer. */
  const [filledNote, setFilledNote] = useState<string | null>(null);

  const errors: Errors = submitted ? validate(values) : {};
  const errorCount = Object.keys(errors).length;
  const { done, total } = completion(values);
  const next = nextMissing(values);

  useEffect(() => {
    if (flash.size === 0) return;
    const id = window.setTimeout(() => setFlash(new Set()), 1700);
    return () => window.clearTimeout(id);
  }, [flash]);

  /** One place for the smart defaults: the title follows gender and age until picked; the issuer follows the nationality. */
  const update = useCallback(
    (patch: Partial<TravellerValues>, source?: 'title' | 'issuer') => {
      if (source === 'title') setTitleAuto(false);
      if (source === 'issuer') setIssuerAuto(false);
      setFailed(false);
      setValues((prev) => {
        const nextValues = { ...prev, ...patch };
        if (source !== 'title' && titleAuto && ('gender' in patch || 'dateOfBirth' in patch)) {
          nextValues.title = suggestedTitle(nextValues.gender, nextValues.dateOfBirth) || nextValues.title;
        }
        // Starting the document with no issuer chosen: assume the nationality issued it, and say so.
        const startsDocument = ('documentNumber' in patch && patch.documentNumber) || ('expiresOn' in patch && patch.expiresOn);
        if (source !== 'issuer' && startsDocument && !nextValues.issuingCountry && nextValues.nationality && !('issuingCountry' in patch)) {
          nextValues.issuingCountry = nextValues.nationality;
          setIssuerAuto(true);
        }
        return nextValues;
      });
    },
    [titleAuto],
  );

  /** A change the customer made by hand clears the "filled from the passport lines" note. */
  const edit = useCallback(
    (patch: Partial<TravellerValues>, source?: 'title' | 'issuer') => {
      setFilledNote(null);
      update(patch, source);
    },
    [update],
  );

  const fillFromMrz = (patch: Partial<TravellerValues>, summary: string) => {
    update(patch);
    setFilledNote(summary);
    const keys = (Object.keys(patch) as FieldKey[]).filter((k) => patch[k]);
    if (titleAuto && (patch.gender || patch.dateOfBirth)) keys.push('title');
    setFlash(new Set(keys));
  };

  const jump = useCallback(
    (field: FieldKey) => {
      const slot = bodyRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`);
      if (!slot) return;
      slot.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      const target = slot.querySelector<HTMLElement>('input:not([disabled]), button[role="radio"][tabindex="0"], button, textarea');
      target?.focus({ preventScroll: true });
    },
    [reduce],
  );

  const reset = () => {
    setValues(initial);
    setTitleAuto(!editing);
    setIssuerAuto(false);
    setSavedDocument(editing);
    setSubmitted(false);
    setFailed(false);
    setFlash(new Set());
    setFilledNote(null);
    setFormKey((k) => k + 1);
  };

  const save = () => {
    // `aria-disabled` while saving (not `disabled`), so focus stays on this button through saving → retry.
    if (saving) return;
    setFilledNote(null);
    setSubmitted(true);
    setFailed(false);
    const found = validate(values);
    const first = ORDER.find((k) => found[k]);
    if (first) {
      requestAnimationFrame(() => jump(first));
      return;
    }
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      // `?fail=1`: the first save fails as if the network dropped; the form keeps everything and offers a retry.
      if (failNext.current) {
        failNext.current = false;
        setFailed(true);
        return;
      }
      setSaved((list) => (editing ? [values] : [...list, values]));
      setToast([values.title, values.givenName, values.familyName].filter(Boolean).join(' '));
      setOpen(false);
    }, 800);
  };

  const reopen = () => {
    setToast(null);
    reset();
    setOpen(true);
  };

  // Closing with unsaved changes asks first; outside clicks never close (a stray tap must not lose a form).
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);
  const close = () => {
    setOpen(false);
    reset();
  };
  const requestClose = () => {
    if (saving) return;
    if (!dirty) return close();
    const active = document.activeElement as HTMLElement | null;
    returnFocus.current = active && active !== document.body && !active.matches('[role=dialog]') ? active : null;
    setConfirmDiscard(true);
  };

  const removeDocument = () => {
    setSavedDocument(false);
    setIssuerAuto(false);
    setValues((v) => ({ ...v, documentNumber: '', issuingCountry: '', expiresOn: '' }));
    // The button goes away with the saved document: focus moves to the document type, the next control.
    requestAnimationFrame(() => bodyRef.current?.querySelector<HTMLElement>('[data-field="documentType"] [role="radio"][tabindex="0"]')?.focus());
  };

  const HeaderIcon = editing ? UserPen : UserPlus;
  const Forward = rtl ? ArrowLeft : ArrowRight;
  const showStatus = failed || errorCount > 0;

  return (
    <>
      <AccountBackdrop saved={saved} onAdd={reopen} addRef={addRef} />
      <SavedToast name={toast} onReopen={reopen} onDismiss={() => setToast(null)} />

      <Dialog.Root open={open} onOpenChange={(o) => (o ? setOpen(true) : requestClose())}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none md:grid md:place-items-center md:px-6 md:py-[clamp(8px,_4vh_-_18px,_24px)]">
            <Dialog.Content
              onOpenAutoFocus={(e) => {
                // Keep focus on the dialog itself: no field lights up before the customer chooses one.
                e.preventDefault();
                (e.currentTarget as HTMLElement | null)?.focus();
              }}
              onCloseAutoFocus={(e) => {
                // Saved, discarded or closed: back to the button on the page that opened the dialog.
                e.preventDefault();
                addRef.current?.focus();
              }}
              onPointerDownOutside={(e) => e.preventDefault()}
              onInteractOutside={(e) => e.preventDefault()}
              style={RHYTHM}
              className={cn(
                'flex h-dvh w-full flex-col overflow-hidden bg-card text-ink outline-none',
                'md:h-auto md:max-h-[calc(100dvh_-_2_*_clamp(8px,_4vh_-_18px,_24px))] md:w-[min(1320px,calc(100vw-48px))] md:max-w-none md:rounded-3xl md:border md:border-border md:shadow-2xl',
                'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] motion-reduce:animate-none',
              )}
            >
              {/* Header: who, the fast lane, close. Slim on phones. */}
              <header className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-1.5 sm:gap-4 sm:px-8 md:py-[clamp(8px,_2vh_-_4px,_20px)]">
                <span className="hidden size-11 shrink-0 place-items-center rounded-2xl bg-action-soft text-brand-ink sm:grid" aria-hidden>
                  <HeaderIcon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <Dialog.Title className="text-lg leading-7 font-bold text-brand-ink">{editing ? t.dialog.editTitle : t.dialog.addTitle}</Dialog.Title>
                  <Dialog.Description className="text-sm leading-6 text-ink-muted max-sm:sr-only [@media(max-height:859px)]:sr-only">
                    {values.documentType === 'NATIONAL_ID' ? t.dialog.subtitleId : t.dialog.subtitle}
                  </Dialog.Description>
                </div>
                <MrzPopover key={formKey} onFill={fillFromMrz} idCard={values.documentType === 'NATIONAL_ID'} />
                <button
                  ref={closeRef}
                  type="button"
                  onClick={requestClose}
                  aria-label={t.dialog.close}
                  className="-me-1.5 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-ink-muted transition-colors outline-none hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/50"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </header>

              {/* Body: the one region that may scroll, and only below xl (phones, tablets). */}
              <div
                ref={bodyRef}
                data-body
                aria-busy={saving || undefined}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-8 xl:px-10 md:py-[clamp(12px,_7vh_-_34px,_40px)]"
              >
                <FormBody
                  key={formKey}
                  values={values}
                  update={edit}
                  errors={errors}
                  titleAuto={titleAuto}
                  issuerAuto={issuerAuto}
                  flash={flash}
                  savedDocument={savedDocument && Boolean(values.documentNumber)}
                  onRemoveDocument={removeDocument}
                />
              </div>

              {/* Footer: progress or what went wrong on the start side, the actions on the end side. */}
              <footer className="shrink-0 border-t border-border bg-card px-4 py-2.5 sm:px-8 md:py-[clamp(8px,_2vh_-_4px,_18px)]">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                  {/* The one live region of the form: field notes are linked by aria-describedby and stay silent. */}
                  <div className={cn('min-h-11 min-w-0 flex-1 items-center', showStatus ? 'flex' : 'hidden sm:flex')} aria-live="polite">
                    {failed ? (
                      <p role="alert" className="flex items-start gap-2 text-sm leading-6 font-semibold text-danger-ink">
                        <WifiOff className="mt-1 size-4 shrink-0" aria-hidden />
                        {t.footer.failed}
                      </p>
                    ) : errorCount > 0 ? (
                      <p className="flex items-center gap-2 text-sm font-semibold text-danger-ink">
                        <CircleAlert className="size-4 shrink-0" aria-hidden />
                        {fill(t.errors.summary, { n: errorCount })}
                      </p>
                    ) : filledNote ? (
                      <p className="flex items-start gap-2 text-sm leading-6 font-semibold text-success-ink">
                        <ScanLine className="mt-1 size-4 shrink-0" aria-hidden />
                        {filledNote}
                      </p>
                    ) : next ? (
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex shrink-0 gap-1" aria-hidden>
                          {Array.from({ length: total }, (_, i) => (
                            <span key={i} className={cn('h-1.5 w-5 rounded-full transition-colors duration-300', i < done ? 'bg-action' : 'bg-border-strong')} />
                          ))}
                        </span>
                        <span className="text-sm font-medium text-ink-muted tabular-nums">{fill(t.footer.progress, { done, total })}</span>
                        <button
                          type="button"
                          onClick={() => jump(next)}
                          className="inline-flex min-h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-brand-ink transition-colors outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50"
                        >
                          <span className="truncate">{fill(t.footer.next, { field: t.checks[next] })}</span>
                          <Forward className="size-4 shrink-0" aria-hidden />
                        </button>
                      </div>
                    ) : (
                      <p className="flex items-center gap-2 text-sm font-semibold text-success-ink">
                        <CircleCheck className="size-4 shrink-0" aria-hidden />
                        {t.footer.ready}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 sm:flex sm:shrink-0 sm:gap-3">
                    <button
                      type="button"
                      onClick={requestClose}
                      aria-disabled={saving || undefined}
                      className="min-h-12 cursor-pointer rounded-xl border border-border-strong bg-card px-6 text-sm font-semibold text-brand-ink transition-colors outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 [@media(max-height:769px)]:md:min-h-11"
                    >
                      {t.footer.cancel}
                    </button>
                    <button
                      ref={saveRef}
                      type="button"
                      onClick={save}
                      aria-disabled={saving || undefined}
                      className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-action px-7 text-sm font-bold text-action-foreground transition-colors outline-none hover:bg-action-hover focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-disabled:cursor-progress aria-disabled:opacity-80 [@media(max-height:769px)]:md:min-h-11"
                    >
                      {saving && <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />}
                      {saving ? t.footer.saving : failed ? t.footer.retry : editing ? t.footer.saveChanges : t.footer.save}
                    </button>
                  </div>
                </div>
              </footer>
            </Dialog.Content>
          </Dialog.Overlay>
        </Dialog.Portal>
      </Dialog.Root>

      <AlertDialog.Root open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-[80] bg-black/40 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
          <AlertDialog.Content
            onCloseAutoFocus={(e) => {
              // "Keep editing": back to the field that had focus (or the close button). "Discard": the dialog's own
              // close handler sends focus to the page.
              e.preventDefault();
              if (discarding.current) {
                discarding.current = false;
                return;
              }
              const target = returnFocus.current?.isConnected ? returnFocus.current : closeRef.current;
              target?.focus();
            }}
            className="fixed inset-x-4 top-1/2 z-[81] mx-auto max-w-sm -translate-y-1/2 rounded-2xl border border-border bg-card p-5 text-ink shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] motion-reduce:animate-none">
            <AlertDialog.Title className="text-base leading-6 font-bold text-brand-ink">{t.discard.title}</AlertDialog.Title>
            <AlertDialog.Description className="mt-1 text-sm leading-6 text-ink-muted">{t.discard.body}</AlertDialog.Description>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialog.Action
                onClick={() => {
                  discarding.current = true;
                  close();
                }}
                className="min-h-11 cursor-pointer rounded-xl px-4 text-sm font-semibold text-danger-ink outline-none hover:bg-danger-soft focus-visible:ring-2 focus-visible:ring-danger/40"
              >
                {t.discard.confirm}
              </AlertDialog.Action>
              <AlertDialog.Cancel className="min-h-11 cursor-pointer rounded-xl bg-action px-5 text-sm font-bold text-action-foreground outline-none hover:bg-action-hover focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card">
                {t.discard.keep}
              </AlertDialog.Cancel>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  );
}
