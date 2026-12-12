import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AlertDialog, Dialog } from 'radix-ui';
import { ArrowLeft, ArrowRight, CircleAlert, CircleCheck, LoaderCircle, ScanLine, UserPen, UserPlus, X } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { EMPTY_TRAVELLER, SAMPLE_TRAVELLER, completion, fill, suggestedTitle, validate, type Errors, type TravellerValues } from '../kit';
import { messages, plural } from './i18n';
import { AccountBackdrop } from './parts/backdrop';
import type { FieldKey } from './parts/doc-bits';
import { FormPane, type UpdateSource } from './parts/form-pane';
import { MrzPopover } from './parts/mrz-popover';
import { PreviewPane, PreviewStrip } from './parts/preview-pane';
import { ScrollArea } from './parts/scroll-area';
import { SavedToast } from './parts/toast';

/** The order errors and "next" are visited in: the form's own reading order. */
const ORDER: FieldKey[] = ['givenName', 'familyName', 'gender', 'dateOfBirth', 'documentNumber', 'issuingCountry', 'expiresOn'];
type CheckKey = 'givenName' | 'familyName' | 'gender' | 'dateOfBirth' | 'documentNumber' | 'issuingCountry' | 'expiresOn';

function query() {
  const q = new URLSearchParams(location.hash.split('?')[1] ?? '');
  return { mode: q.get('scenario') === 'edit' ? ('edit' as const) : ('add' as const), fail: q.get('fail') === '1' || q.get('scenario') === 'fail' };
}

/** The first required fact still missing, for the footer's "next" link. */
function nextMissing(v: TravellerValues): CheckKey | null {
  const base: CheckKey[] = ['givenName', 'familyName', 'gender', 'dateOfBirth'];
  const missing = base.find((k) => !v[k]);
  if (missing) return missing;
  if (v.documentNumber || v.issuingCountry || v.expiresOn) {
    return (['documentNumber', 'issuingCountry', 'expiresOn'] as const).find((k) => !v[k]) ?? null;
  }
  return null;
}

/**
 * The dialog's rhythm. Every vertical step follows the browser viewport's height (not the screen's), so the whole
 * form fits beside the document with no scroller from 650 px tall, and breathes on tall windows. `--slot` is one cell
 * (label 20 + 6 + control 48 + 6 + one 20 px note line).
 */
const RHYTHM = {
  '--margin': 'clamp(8px, 4vh - 18px, 24px)',
  '--chrome-y': 'clamp(6px, 2vh - 6px, 16px)',
  '--body-y': 'clamp(12px, 5vh - 20px, 30px)',
  '--pane-y': 'clamp(12px, 4vh - 12px, 24px)',
  '--row': 'clamp(8px, 4vh - 18px, 22px)',
  '--section': 'clamp(12px, 6vh - 26px, 36px)',
  '--head-gap': 'clamp(6px, 2vh - 6px, 16px)',
  '--slot': '100px',
  // From xl the body is at least this tall (or as tall as the window allows), so the document is sized by the pane's
  // width, not squeezed by a short form; the chrome is the header + footer (44 px + 2 × --chrome-y + 1 px each) and the
  // dialog's border.
  '--body-min': '540px',
  '--body-max': 'calc(100dvh - 2 * var(--margin) - 92px - 4 * var(--chrome-y))',
} as CSSProperties;

/**
 * v10 — True document, refined. The add / edit traveller dialog over the account page: the form on the start side
 * (three columns on laptops, so it fits without a scroller), and the passport data page or ID card drawn to scale on
 * the end side, with what the airline checks said in words under it.
 */
export default function Page() {
  const t = useT(messages);
  const locale = useLocale();
  const rtl = locale === 'ar';
  const reduce = useReducedMotion();
  const { mode, fail } = useMemo(query, []);
  const editing = mode === 'edit';
  const initial = editing ? SAMPLE_TRAVELLER : EMPTY_TRAVELLER;

  const [open, setOpen] = useState(true);
  const [values, setValues] = useState<TravellerValues>(initial);
  const [titleAuto, setTitleAuto] = useState(false);
  const [savedDocument, setSavedDocument] = useState(editing);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const failNext = useRef(fail);
  const [active, setActive] = useState<FieldKey | null>(null);
  const [saved, setSaved] = useState<TravellerValues[]>(editing ? [SAMPLE_TRAVELLER] : []);
  const [toast, setToast] = useState<{ name: string; updated: boolean } | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [flash, setFlash] = useState<ReadonlySet<FieldKey>>(new Set());
  /** What the printed lines just filled, said once in the footer until the next edit. */
  const [filledNote, setFilledNote] = useState<string | null>(null);
  /** A paste of the printed lines that could not be read: shown in the popover, announced by the footer. */
  const [mrzProblem, setMrzProblem] = useState<string | null>(null);
  /** The saved document just removed, kept for a few seconds so it can be put back (Undo on its note line). */
  const [removed, setRemoved] = useState<Pick<TravellerValues, 'documentNumber' | 'issuingCountry' | 'expiresOn'> | null>(null);
  /** A sentence only the live region says (removed / restored). */
  const [srNote, setSrNote] = useState<string | null>(null);

  useEffect(() => {
    if (!removed) return;
    const id = window.setTimeout(() => setRemoved(null), 8000);
    return () => window.clearTimeout(id);
  }, [removed]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const discarding = useRef(false);
  const firstFilled = useRef<FieldKey | null>(null);

  const errors: Errors = submitted ? validate(values) : {};
  const errorCount = Object.keys(errors).length;
  const { done, total } = completion(values);
  const next = nextMissing(values);
  const isId = values.documentType === 'NATIONAL_ID';

  useEffect(() => {
    if (flash.size === 0) return;
    const id = window.setTimeout(() => setFlash(new Set()), 1700);
    return () => window.clearTimeout(id);
  }, [flash]);

  /**
   * One place for the smart default: the title is suggested from gender and age (marked "suggested") until the
   * customer picks one. Nothing else is guessed: the issuing country is only offered, never filled.
   */
  const update = useCallback(
    (patch: Partial<TravellerValues>, source?: UpdateSource) => {
      setFailed(false);
      if (source === 'title') setTitleAuto(false);
      setValues((prev) => {
        const nextValues = { ...prev, ...patch };
        const untouched = !prev.title || titleAuto;
        if (source !== 'title' && untouched && ('gender' in patch || 'dateOfBirth' in patch)) {
          const guess = suggestedTitle(nextValues.gender, nextValues.dateOfBirth);
          if (guess) {
            nextValues.title = guess;
            setTitleAuto(true);
          }
        }
        return nextValues;
      });
    },
    [titleAuto],
  );

  /** A change made by hand clears the "filled from the printed lines" note. */
  const edit = useCallback(
    (patch: Partial<TravellerValues>, source?: UpdateSource) => {
      setFilledNote(null);
      update(patch, source);
    },
    [update],
  );

  const focusField = useCallback(
    (field: FieldKey) => {
      const slot = document.querySelector<HTMLElement>(`[role=dialog] [data-field="${field}"]`);
      if (!slot) return;
      slot.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      const target = slot.querySelector<HTMLElement>('input:not([disabled]), [role="radio"][tabindex="0"], [role="combobox"], button, textarea');
      target?.focus({ preventScroll: true });
    },
    [reduce],
  );

  const fillFromMrz = (patch: Partial<TravellerValues>, summary: string) => {
    const keys = (Object.keys(patch) as FieldKey[]).filter((k) => patch[k] && k !== 'documentType');
    const willSuggest = (!values.title || titleAuto) && Boolean(patch.gender);
    update(patch);
    setFilledNote(summary);
    setSubmitted(false);
    if (willSuggest) keys.push('title');
    setFlash(new Set(keys));
    firstFilled.current = (['givenName', 'familyName', 'gender', 'dateOfBirth', 'nationality', 'documentNumber', 'issuingCountry', 'expiresOn'] as FieldKey[]).find((k) => keys.includes(k)) ?? null;
  };

  const reset = () => {
    setValues(initial);
    setTitleAuto(false);
    setSavedDocument(editing);
    setSubmitted(false);
    setFailed(false);
    setActive(null);
    setFlash(new Set());
    setFilledNote(null);
    setMrzProblem(null);
    setRemoved(null);
    setSrNote(null);
    setFormKey((k) => k + 1);
  };

  const save = () => {
    // `aria-disabled` while saving (not `disabled`), so focus stays on this button through saving → try again.
    if (saving) return;
    setFilledNote(null);
    setSubmitted(true);
    setFailed(false);
    const found = validate(values);
    const first = ORDER.find((k) => found[k]);
    if (first) {
      requestAnimationFrame(() => focusField(first));
      return;
    }
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      // `?fail=1` / `?scenario=fail`: the first save fails as if the connection dropped; everything stays, Save says "Try again".
      if (failNext.current) {
        failNext.current = false;
        setFailed(true);
        return;
      }
      setSaved((list) => (editing ? [values] : [...list, values]));
      setToast({ name: [values.title, values.givenName, values.familyName].filter(Boolean).join(' '), updated: editing });
      setOpen(false);
    }, 900);
  };

  const reopen = () => {
    setToast(null);
    reset();
    setOpen(true);
  };

  const onFocusCapture = (e: React.FocusEvent) => {
    const slot = (e.target as HTMLElement).closest<HTMLElement>('[data-field]');
    setActive((slot?.dataset.field as FieldKey) ?? null);
  };
  const onBlurCapture = (e: React.FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setActive(null);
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
    const current = document.activeElement as HTMLElement | null;
    returnFocus.current = current && current !== document.body && !current.matches('[role=dialog]') ? current : null;
    setConfirmDiscard(true);
  };

  const removeDocument = () => {
    setRemoved({ documentNumber: values.documentNumber, issuingCountry: values.issuingCountry, expiresOn: values.expiresOn });
    setSrNote(isId ? t.removedAnnounceId : t.removedAnnounce);
    setSavedDocument(false);
    setValues((v) => ({ ...v, documentNumber: '', issuingCountry: '', expiresOn: '' }));
    // The button goes away with the saved document: focus moves to the document type, the control beside it.
    requestAnimationFrame(() => document.querySelector<HTMLElement>('[role=dialog] [data-field="documentType"] [role="radio"][tabindex="0"]')?.focus());
  };

  const undoRemove = () => {
    if (!removed) return;
    setValues((v) => ({ ...v, ...removed }));
    setSavedDocument(true);
    setRemoved(null);
    setSrNote(t.restoredAnnounce);
    // Undo goes away with the note: focus lands on the restored number.
    requestAnimationFrame(() => document.querySelector<HTMLElement>('[role=dialog] [data-field="documentNumber"] input')?.focus());
  };

  const HeaderIcon = editing ? UserPen : UserPlus;
  const Forward = rtl ? ArrowLeft : ArrowRight;
  const showStatus = saving || failed || errorCount > 0 || Boolean(filledNote);

  return (
    <>
      <AccountBackdrop saved={saved} onAdd={reopen} addRef={addRef} />
      <SavedToast
        name={toast?.name ?? null}
        template={toast?.updated ? t.toast.updated : t.toast.saved}
        onReopen={reopen}
        onDismiss={() => setToast(null)}
      />

      <Dialog.Root open={open} onOpenChange={(o) => (o ? setOpen(true) : requestClose())}>
        <Dialog.Portal>
          <Dialog.Overlay
            style={RHYTHM}
            className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none md:grid md:place-items-center md:px-6 md:py-[var(--margin)]"
          >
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
              className={cn(
                'flex h-dvh w-full flex-col overflow-hidden bg-card text-ink outline-none',
                'md:h-auto md:max-h-[calc(100dvh-2*var(--margin))] md:w-[min(1320px,calc(100vw-48px))] md:max-w-none md:rounded-3xl md:border md:border-border md:shadow-2xl',
                // Large, tall screens (≥ 1600 × 900): a wider dialog and pane, so the document grows instead of floating.
                '[@media(min-width:1600px)_and_(min-height:900px)]:md:w-[1440px]',
                'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] motion-reduce:animate-none',
              )}
            >
              {/* Header: what this is and what it gives, the fast lane, close. */}
              <header className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-1.5 sm:gap-4 sm:px-6 md:py-[var(--chrome-y)]">
                <span className="hidden size-11 shrink-0 place-items-center rounded-2xl bg-action-soft text-brand-ink sm:grid" aria-hidden>
                  <HeaderIcon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <Dialog.Title className="text-lg leading-6 font-bold text-brand-ink">{editing ? t.dialog.editTitle : t.dialog.addTitle}</Dialog.Title>
                  {/* Hidden (still read) on phones and from lg to xl, where the header also carries the preview button. */}
                  <Dialog.Description className="text-[13px] leading-5 font-medium text-ink-muted max-sm:sr-only lg:max-xl:sr-only">
                    {editing ? t.dialog.subtitleEdit : t.dialog.subtitle}
                  </Dialog.Description>
                </div>
                {/* 1024–1279: the preview strip folds into the header, so the form keeps its height (no scroller). */}
                <div className="hidden lg:block xl:hidden">
                  <PreviewStrip values={values} active={active} onJump={focusField} variant="button" />
                </div>
                <MrzPopover key={formKey} idCard={isId} onFill={fillFromMrz} onProblem={setMrzProblem} afterFill={() => firstFilled.current && focusField(firstFilled.current)} />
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

              {/* Phones and tablets: the preview is a strip that opens a sheet. */}
              <div className="lg:hidden">
                <PreviewStrip values={values} active={active} onJump={focusField} />
              </div>
              {/* Body: the form is the one region that may scroll (phones, and windows under 650 px tall); the preview never does. */}
              <div
                data-body
                aria-busy={saving || undefined}
                className="flex min-h-0 flex-1 xl:grid xl:min-h-[min(var(--body-min),var(--body-max))] xl:grid-cols-[minmax(0,1fr)_min(41%,560px)] xl:grid-rows-[minmax(0,1fr)] [@media(min-width:1600px)_and_(min-height:900px)]:xl:grid-cols-[minmax(0,1fr)_620px] [@media(min-width:1600px)_and_(min-height:900px)]:[--body-min:610px]"
              >
                <ScrollArea ref={scrollRef} className="flex-1" moreLabel={t.footer.moreBelow} onFocusCapture={onFocusCapture} onBlurCapture={onBlurCapture}>
                  <FormPane
                    key={formKey}
                    values={values}
                    update={edit}
                    errors={errors}
                    titleAuto={titleAuto}
                    flash={flash}
                    savedDocument={savedDocument && Boolean(values.documentNumber)}
                    onRemoveDocument={removeDocument}
                    removed={Boolean(removed)}
                    onUndoRemove={undoRemove}
                  />
                </ScrollArea>
                <aside className="relative hidden border-s border-border bg-surface-2 xl:block dark:bg-background" aria-label={t.preview.label}>
                  <PreviewPane values={values} active={active} onJump={focusField} />
                </aside>
              </div>

              {/* Footer: the one live summary on the start side, the actions on the end side. */}
              <footer className="shrink-0 border-t border-border bg-card px-4 py-2.5 sm:px-6 md:py-[var(--chrome-y)]">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                  {/* Field notes are linked by aria-describedby and stay silent; this region speaks for the form. */}
                  <div data-live className={cn('min-h-11 min-w-0 flex-1 items-center', showStatus ? 'flex' : 'hidden sm:flex')} aria-live="polite">
                    {mrzProblem && <span className="sr-only">{mrzProblem}</span>}
                    {srNote && <span className="sr-only">{srNote}</span>}
                    {saving ? (
                      <p className="flex items-center gap-2 text-sm font-semibold text-ink-muted">
                        <LoaderCircle className="size-4 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden />
                        {t.footer.savingStatus}
                      </p>
                    ) : failed ? (
                      <p className="flex items-start gap-2 text-sm leading-5 font-semibold text-danger-ink">
                        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                        {t.footer.failed}
                      </p>
                    ) : errorCount > 0 ? (
                      <p className="flex items-center gap-2 text-sm font-semibold text-danger-ink">
                        <CircleAlert className="size-4 shrink-0" aria-hidden />
                        {plural(t.errors.summary, errorCount, locale)}
                      </p>
                    ) : filledNote ? (
                      <p className="flex items-start gap-2 text-sm leading-5 font-semibold text-success-ink">
                        <ScanLine className="mt-0.5 size-4 shrink-0" aria-hidden />
                        {filledNote}
                      </p>
                    ) : next ? (
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex shrink-0 gap-1" aria-hidden>
                          {Array.from({ length: total }, (_, i) => (
                            <span key={i} className={cn('h-1.5 w-5 rounded-full transition-colors duration-300', i < done ? 'bg-action' : 'bg-border-strong')} />
                          ))}
                        </span>
                        <span className="shrink-0 text-sm font-medium text-ink-muted tabular-nums">{fill(t.footer.progress, { done, total })}</span>
                        <button
                          type="button"
                          onClick={() => focusField(next)}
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
                      className="min-h-11 cursor-pointer rounded-xl border border-border-strong bg-card px-6 text-sm font-semibold text-brand-ink transition-colors outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
                    >
                      {t.footer.cancel}
                    </button>
                    <button
                      type="button"
                      data-save
                      onClick={save}
                      aria-disabled={saving || undefined}
                      className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-action px-7 text-sm font-bold text-action-foreground transition-colors outline-none hover:bg-action-hover focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-disabled:cursor-progress aria-disabled:opacity-80"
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
              // "Keep editing": back to what had focus (else the close button). "Close without saving": the dialog's
              // own close handler sends focus to the page.
              e.preventDefault();
              if (discarding.current) {
                discarding.current = false;
                return;
              }
              const target = returnFocus.current?.isConnected ? returnFocus.current : closeRef.current;
              target?.focus();
            }}
            className="fixed inset-x-4 top-1/2 z-[81] mx-auto max-w-sm -translate-y-1/2 rounded-2xl border border-border bg-card p-5 text-ink shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] motion-reduce:animate-none"
          >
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
