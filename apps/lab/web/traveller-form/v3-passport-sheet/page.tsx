import { useCallback, useMemo, useRef, useState } from 'react';
import { Dialog } from 'radix-ui';
import { CircleAlert, LoaderCircle, UserPen, UserPlus, X } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import {
  EMPTY_TRAVELLER,
  SAMPLE_TRAVELLER,
  completion,
  fill,
  suggestedTitle,
  validate,
  type Errors,
  type TravellerValues,
} from '../kit';
import { messages } from './i18n';
import { AccountBackdrop } from './parts/backdrop';
import { FormPane } from './parts/form-pane';
import type { FieldKey } from './parts/passport-card';
import { PreviewPane, PreviewStrip } from './parts/preview-pane';
import { SavedToast } from './parts/toast';

const ORDER: FieldKey[] = ['givenName', 'familyName', 'dateOfBirth', 'gender', 'nationality', 'documentNumber', 'issuingCountry', 'expiresOn'];

function scenario(): 'add' | 'edit' {
  const query = new URLSearchParams(location.hash.split('?')[1] ?? '');
  return query.get('scenario') === 'edit' ? 'edit' : 'add';
}

/**
 * v3 — Passport sheet. The add / edit traveller dialog over the account page: the form on one side, a live
 * passport data page on the other that fills as the customer types, so they see what the airline will read.
 */
export default function Page() {
  const t = useT(messages);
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

  /** One place for the smart defaults: the title follows gender and age until picked; the issuer follows the nationality. */
  const update = useCallback(
    (patch: Partial<TravellerValues>, source?: 'title' | 'issuer') => {
      if (source === 'title') setTitleAuto(false);
      if (source === 'issuer') setIssuerAuto(false);
      setValues((prev) => {
        const next = { ...prev, ...patch };
        if (source !== 'title' && titleAuto && ('gender' in patch || 'dateOfBirth' in patch)) {
          next.title = suggestedTitle(next.gender, next.dateOfBirth) || next.title;
        }
        // Starting the document with no issuer chosen: assume the nationality issued it, and say so.
        const startsDocument = ('documentNumber' in patch && patch.documentNumber) || ('expiresOn' in patch && patch.expiresOn);
        if (source !== 'issuer' && startsDocument && !next.issuingCountry && next.nationality && !('issuingCountry' in patch)) {
          next.issuingCountry = next.nationality;
          setIssuerAuto(true);
        }
        return next;
      });
    },
    [titleAuto],
  );

  const jump = useCallback(
    (field: FieldKey) => {
      const slot = scrollRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`);
      if (!slot) return;
      slot.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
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

  const HeaderIcon = editing ? UserPen : UserPlus;

  return (
    <>
      <AccountBackdrop saved={saved} onAdd={reopen} />
      <SavedToast name={toast} onReopen={reopen} onDismiss={() => setToast(null)} />

      <Dialog.Root open={open} onOpenChange={(o) => (o ? setOpen(true) : (setOpen(false), reset()))}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/55 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none md:grid md:place-items-center md:p-6">
            <Dialog.Content
              onOpenAutoFocus={(e) => {
                // Keep focus on the dialog itself: no field lights up before the customer chooses one.
                e.preventDefault();
                (e.currentTarget as HTMLElement | null)?.focus();
              }}
              className={cn(
                'flex h-dvh w-full flex-col overflow-hidden bg-card text-ink outline-none',
                'md:h-[min(58rem,calc(100dvh-3rem))] md:max-w-5xl md:rounded-3xl md:border md:border-border md:shadow-2xl',
                'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] motion-reduce:animate-none',
              )}
            >
              {/* Header */}
              <div className="flex shrink-0 items-start gap-3 border-b border-border px-4 py-4 sm:px-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-action-soft text-action-ink" aria-hidden>
                  <HeaderIcon className="size-5" />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <Dialog.Title className="text-lg leading-tight font-bold text-brand-ink">
                    {editing ? t.dialog.editTitle : t.dialog.addTitle}
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm leading-snug text-ink-muted">{t.dialog.subtitle}</Dialog.Description>
                </div>
                <Dialog.Close
                  aria-label={t.dialog.close}
                  className="-me-1.5 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-ink-muted transition-colors outline-none hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/50"
                >
                  <X className="size-5" aria-hidden />
                </Dialog.Close>
              </div>

              {/* Body: one scroll on phones (strip sticky on top); two panes from lg, each scrolling on its own. */}
              <div
                ref={scrollRef}
                onFocusCapture={onFocusCapture}
                onBlurCapture={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setActive(null);
                }}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain lg:grid lg:grid-cols-[minmax(0,1fr)_25rem] lg:overflow-hidden"
              >
                <div className="lg:hidden">
                  <PreviewStrip values={values} active={active} onJump={jump} />
                </div>
                <div className="min-w-0 lg:overflow-y-auto lg:overscroll-contain">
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
                </div>
                <aside className="hidden border-s border-border bg-surface-2 lg:block lg:overflow-y-auto lg:overscroll-contain" aria-label={t.preview.label}>
                  <PreviewPane values={values} active={active} onJump={jump} />
                </aside>
              </div>

              {/* Footer */}
              <div className="shrink-0 border-t border-border bg-card px-4 py-3 sm:px-6 sm:py-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1" aria-live="polite">
                    {errorCount > 0 ? (
                      <p className="flex items-center gap-2 text-sm font-semibold text-danger-ink">
                        <CircleAlert className="size-4 shrink-0" aria-hidden />
                        {fill(t.errors.summary, { n: errorCount })}
                      </p>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span className="flex gap-1" aria-hidden>
                          {Array.from({ length: total }, (_, i) => (
                            <span
                              key={i}
                              className={cn(
                                'h-1.5 w-5 rounded-full transition-colors duration-300 motion-reduce:transition-none',
                                i < done ? (done === total ? 'bg-success' : 'bg-action') : 'bg-surface-3',
                              )}
                            />
                          ))}
                        </span>
                        <p className="text-sm font-semibold text-ink-muted tabular-nums">{fill(t.footer.progress, { done, total })}</p>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 sm:flex sm:shrink-0">
                    <Dialog.Close className="min-h-12 cursor-pointer rounded-xl border border-border-strong bg-card px-5 text-sm font-semibold text-brand-ink transition-colors outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50">
                      {t.footer.cancel}
                    </Dialog.Close>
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
              </div>
            </Dialog.Content>
          </Dialog.Overlay>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
