import { useCallback, useMemo, useRef, useState } from 'react';
import { AlertDialog, Dialog } from 'radix-ui';
import { ArrowLeft, ArrowRight, CircleAlert, CircleCheck, LoaderCircle, UserPen, UserPlus, X } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { EMPTY_TRAVELLER, SAMPLE_TRAVELLER, completion, fill, suggestedTitle, validate, type Errors, type TravellerValues } from '../kit';
import { messages } from './i18n';
import { AccountBackdrop } from './parts/backdrop';
import { FormPane } from './parts/form-pane';
import type { FieldKey } from './parts/doc-bits';
import { PreviewPane, PreviewStrip, nextMissing } from './parts/preview-pane';
import { ScrollArea } from './parts/scroll-area';
import { SavedToast } from './parts/toast';

const ORDER: FieldKey[] = ['givenName', 'familyName', 'dateOfBirth', 'gender', 'nationality', 'documentNumber', 'issuingCountry', 'expiresOn'];

function scenario(): 'add' | 'edit' {
  const query = new URLSearchParams(location.hash.split('?')[1] ?? '');
  return query.get('scenario') === 'edit' ? 'edit' : 'add';
}

/**
 * v7 — True document. The add / edit traveller dialog over the account page: a fixed header and footer,
 * the form as the only scroller (no scrollbar chrome, fading edges), and a live passport data page beside it that
 * fits without scrolling.
 */
export default function Page() {
  const t = useT(messages);
  const rtl = useLocale() === 'ar';
  const reduce = useReducedMotion();
  const mode = useMemo(scenario, []);
  const editing = mode === 'edit';
  const initial = editing ? SAMPLE_TRAVELLER : EMPTY_TRAVELLER;

  const [open, setOpen] = useState(true);
  const [values, setValues] = useState<TravellerValues>(initial);
  const [titleAuto, setTitleAuto] = useState(!editing);
  const [issuerAuto, setIssuerAuto] = useState(false);
  const [savedDocument, setSavedDocument] = useState(editing);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [active, setActive] = useState<FieldKey | null>(null);
  // Edit mode opens on a traveller already in the list; saving replaces it there.
  const [saved, setSaved] = useState<TravellerValues[]>(editing ? [SAMPLE_TRAVELLER] : []);
  const [toast, setToast] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const errors: Errors = submitted ? validate(values) : {};
  const errorCount = Object.keys(errors).length;
  const { done, total } = completion(values);
  const next = nextMissing(values);

  /** One place for the smart defaults: the title follows gender and age until picked; the issuer follows the nationality. */
  const update = useCallback(
    (patch: Partial<TravellerValues>, source?: 'title' | 'issuer') => {
      if (source === 'title') setTitleAuto(false);
      if (source === 'issuer') setIssuerAuto(false);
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

  const jump = useCallback(
    (field: FieldKey) => {
      const slot = scrollRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`);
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
    setActive(null);
    setFormKey((k) => k + 1);
  };

  const save = () => {
    setSubmitted(true);
    const found = validate(values);
    const first = ORDER.find((k) => found[k]);
    if (first) {
      requestAnimationFrame(() => jump(first));
      return;
    }
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      setSaved((list) => (editing ? [values] : [...list, values]));
      setToast([values.title, values.givenName, values.familyName].filter(Boolean).join(' '));
      setOpen(false);
    }, 700);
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
  const requestClose = () => (dirty ? setConfirmDiscard(true) : close());

  const HeaderIcon = editing ? UserPen : UserPlus;
  const Forward = rtl ? ArrowLeft : ArrowRight;

  return (
    <>
      <AccountBackdrop saved={saved} onAdd={reopen} />
      <SavedToast name={toast} onReopen={reopen} onDismiss={() => setToast(null)} />

      <Dialog.Root open={open} onOpenChange={(o) => (o ? setOpen(true) : requestClose())}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none md:grid md:place-items-center md:p-6">
            <Dialog.Content
              onOpenAutoFocus={(e) => {
                // Keep focus on the dialog itself: no field lights up before the customer chooses one.
                e.preventDefault();
                (e.currentTarget as HTMLElement | null)?.focus();
              }}
              onPointerDownOutside={(e) => e.preventDefault()}
              onInteractOutside={(e) => e.preventDefault()}
              className={cn(
                'flex h-dvh w-full flex-col overflow-hidden bg-card text-ink outline-none',
                'md:h-[min(860px,calc(100dvh-48px))] md:w-[min(1320px,calc(100vw-48px))] md:max-w-none md:rounded-3xl md:border md:border-border md:shadow-2xl',
                'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] motion-reduce:animate-none',
              )}
            >
              {/* Header (fixed) */}
              <header className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-1.5 sm:gap-4 sm:px-6 sm:py-4">
                <span className="hidden size-11 shrink-0 place-items-center rounded-2xl bg-action-soft text-brand-ink sm:grid" aria-hidden>
                  <HeaderIcon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <Dialog.Title className="text-lg leading-7 font-bold text-brand-ink">{editing ? t.dialog.editTitle : t.dialog.addTitle}</Dialog.Title>
                  <Dialog.Description className="text-sm leading-6 text-ink-muted max-sm:sr-only">{t.dialog.subtitle}</Dialog.Description>
                </div>
                <button
                  type="button"
                  onClick={requestClose}
                  aria-label={t.dialog.close}
                  className="-me-1.5 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-ink-muted transition-colors outline-none hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/50"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </header>

              {/* Body: phones get the preview strip above the one scroller; from lg the preview is a fixed column. */}
              <div className="lg:hidden">
                <PreviewStrip values={values} active={active} onJump={jump} />
              </div>
              <div className="flex min-h-0 flex-1 lg:grid lg:grid-cols-[minmax(0,1fr)_min(46%,620px)]">
                <ScrollArea ref={scrollRef} className="flex-1" moreLabel={t.footer.moreBelow} onFocusCapture={onFocusCapture} onBlurCapture={onBlurCapture}>
                  <FormPane
                    key={formKey}
                    values={values}
                    update={update}
                    errors={errors}
                    titleAuto={titleAuto}
                    issuerAuto={issuerAuto}
                    savedDocument={savedDocument && Boolean(values.documentNumber)}
                    onRemoveDocument={() => {
                      setSavedDocument(false);
                      setIssuerAuto(false);
                      setValues((v) => ({ ...v, documentNumber: '', issuingCountry: '', expiresOn: '' }));
                    }}
                  />
                </ScrollArea>
                <aside className="hidden overflow-hidden border-s border-border bg-surface-2 lg:block" aria-label={t.preview.label}>
                  <PreviewPane values={values} active={active} onJump={jump} />
                </aside>
              </div>

              {/* Footer (fixed): what is next on the start side, the actions on the end side. */}
              <footer className="shrink-0 border-t border-border bg-card px-4 py-2.5 sm:px-6 sm:py-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                  <div className={cn('min-h-11 min-w-0 flex-1 items-center sm:flex', errorCount > 0 ? 'flex' : 'hidden')} aria-live="polite">
                    {errorCount > 0 ? (
                      <p className="flex items-center gap-2 text-sm font-semibold text-danger-ink">
                        <CircleAlert className="size-4 shrink-0" aria-hidden />
                        {fill(t.errors.summary, { n: errorCount })}
                      </p>
                    ) : next ? (
                      <button
                        type="button"
                        onClick={() => jump(next.field)}
                        className="-ms-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm font-semibold text-ink-muted transition-colors outline-none hover:text-brand-ink focus-visible:ring-2 focus-visible:ring-action/50"
                      >
                        <span className="tabular-nums lg:hidden">{fill(t.footer.progress, { done, total })} ·</span>
                        {fill(t.footer.next, { field: t.preview.checks[next.key] })}
                        <Forward className="size-4" aria-hidden />
                      </button>
                    ) : (
                      <p className="flex items-center gap-2 text-sm font-semibold text-success-ink">
                        <CircleCheck className="size-4 shrink-0" aria-hidden />
                        {t.footer.ready}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 sm:flex sm:shrink-0">
                    <button
                      type="button"
                      onClick={requestClose}
                      className="min-h-12 cursor-pointer rounded-xl border border-border-strong bg-card px-5 text-sm font-semibold text-brand-ink transition-colors outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50"
                    >
                      {t.footer.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={save}
                      disabled={saving}
                      className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-action px-6 text-sm font-bold text-action-foreground transition-colors outline-none hover:bg-action-hover focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-progress disabled:opacity-80"
                    >
                      {saving && <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />}
                      {saving ? t.footer.saving : editing ? t.footer.saveChanges : t.footer.save}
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
          <AlertDialog.Content className="fixed inset-x-4 top-1/2 z-[81] mx-auto max-w-sm -translate-y-1/2 rounded-2xl border border-border bg-card p-5 text-ink shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] motion-reduce:animate-none">
            <AlertDialog.Title className="text-base leading-6 font-bold text-brand-ink">{t.discard.title}</AlertDialog.Title>
            <AlertDialog.Description className="mt-1 text-sm leading-6 text-ink-muted">{t.discard.body}</AlertDialog.Description>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialog.Action
                onClick={close}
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

