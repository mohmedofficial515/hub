import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FocusEvent } from 'react';
import { AlertDialog, Dialog } from 'radix-ui';
import {
  ArrowLeft,
  ArrowRight,
  BookUser,
  CircleAlert,
  CircleCheck,
  IdCard,
  Info,
  LoaderCircle,
  PencilLine,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserPen,
  UserPlus,
  X,
} from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { EMPTY_TRAVELLER, SAMPLE_TRAVELLER, completion, fill, suggestedTitle, validate, type Errors, type TravellerValues } from '../kit';
import { messages, DOC } from './i18n';
import { AccountBackdrop } from './parts/backdrop';
import { ProgressRing, Segmented } from './parts/chrome';
import { DocContext, ORDER, docDate, type DocContextValue, type Side, type ZoneKey } from './parts/doc-bits';
import { DocumentStage } from './parts/document';
import { captionOf, useEditors } from './parts/editors';
import { useMrzText, type MrzStatus } from './parts/mrz-band';
import { SavedToast } from './parts/toast';
import { DocumentThumbnail } from './parts/viewer';
import { ZoneList } from './parts/zone-list';
import { ZoneSheet } from './parts/zone-sheet';

type Scenario = 'add' | 'edit' | 'fail';
function scenario(): Scenario {
  const query = new URLSearchParams(location.hash.split('?')[1] ?? '');
  const s = query.get('scenario');
  return s === 'edit' || s === 'fail' ? s : 'add';
}

/** Desktop and tablet edit on the document itself; phones get a picture of it and a list of its lines. */
function useWide() {
  const query = '(min-width: 768px)';
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setWide(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
}

const REQUIRED: ZoneKey[] = ['familyName', 'givenName', 'dateOfBirth', 'gender'];
const DOC_TRIO: ZoneKey[] = ['documentNumber', 'issuingCountry', 'expiresOn'];
const OPTIONAL: ZoneKey[] = ['nationality', 'relationship', 'title'];
const FOCUSABLE = 'input, textarea, button[role="combobox"], [data-zone-focus]';
const zoneCaption = (key: ZoneKey, kind: TravellerValues['documentType']): keyof typeof DOC =>
  key === 'mrz' ? 'mrz' : captionOf(key, kind);

/** The first required zone still empty, in the document's reading order (what the footer and the pulse point at). */
function nextMissing(v: TravellerValues): ZoneKey | null {
  const started = Boolean(v.documentNumber || v.issuingCountry || v.expiresOn);
  const needed = new Set<ZoneKey>([...REQUIRED, ...(started ? DOC_TRIO : [])]);
  const hit = ORDER[v.documentType].find(({ key }) => needed.has(key) && !v[key as keyof TravellerValues]);
  return hit?.key ?? null;
}

/**
 * v9 — Live document. The add / edit traveller dialog is the travel document itself, at its true ICAO shape and
 * as large as the dialog allows: every printed line is the field (the kit in its `document` appearance), the back
 * carries the extras and the machine-readable band to paste into, and there is no side form at all. Phones get a
 * picture of the document and its lines as large rows, each edited in a bottom sheet.
 */
export default function Page() {
  const t = useT(messages);
  const locale = useLocale();
  const rtl = locale === 'ar';
  const wide = useWide();
  const say = useMrzText();
  const mode = useMemo(scenario, []);
  const editing = mode === 'edit';
  const initial = editing ? SAMPLE_TRAVELLER : EMPTY_TRAVELLER;

  const [open, setOpen] = useState(true);
  const [values, setValues] = useState<TravellerValues>(initial);
  const [titleAuto, setTitleAuto] = useState(!editing);
  const [savedDocument, setSavedDocument] = useState(editing);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const failNext = useRef(mode === 'fail');
  const [side, setSide] = useState<Side>('front');
  const [mrz, setMrz] = useState<MrzStatus>({ kind: 'idle' });
  const [sheetZone, setSheetZone] = useState<ZoneKey | null>(null);
  const [pulse, setPulse] = useState<ZoneKey | null>(null);
  const [hint, setHint] = useState<{ text: string; danger: boolean } | null>(null);
  const [pendingFocus, setPendingFocus] = useState<{ key: ZoneKey; at: number } | null>(null);
  const [saved, setSaved] = useState<TravellerValues[]>(editing ? [SAMPLE_TRAVELLER] : []);
  const [toast, setToast] = useState<string | null>(null);
  const [docKey, setDocKey] = useState(0);
  const docRef = useRef<HTMLDivElement>(null);
  const saveRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  // Read by callbacks that run later (timers, list picks), so they never act on a stale document type or side.
  const valuesRef = useRef(values);
  valuesRef.current = values;
  const wideRef = useRef(wide);
  wideRef.current = wide;

  const errors: Errors = submitted ? validate(values) : {};
  const errorCount = Object.keys(errors).length;
  const { done, total } = completion(values);
  const next = nextMissing(values);
  const order = ORDER[values.documentType];
  const isPassport = values.documentType === 'PASSPORT';

  /** One place for the smart default: the title follows gender and age until the customer picks one. */
  const update = useCallback(
    (patch: Partial<TravellerValues>, source?: 'title' | 'issuer') => {
      if (source === 'title') setTitleAuto(false);
      setFailed(false);
      setValues((prev) => {
        const nextValues = { ...prev, ...patch };
        if (source !== 'title' && titleAuto && ('gender' in patch || 'dateOfBirth' in patch)) {
          nextValues.title = suggestedTitle(nextValues.gender, nextValues.dateOfBirth) || nextValues.title;
        }
        return nextValues;
      });
    },
    [titleAuto],
  );

  /**
   * Puts the caret in a zone. When the zone is on the other side, or on a document that is just being swapped in,
   * the focus waits for that face to be rendered (layout effect below), so it is never dropped on the way.
   */
  const focusZone = useCallback((key: ZoneKey) => {
    const entry = ORDER[valuesRef.current.documentType].find((o) => o.key === key);
    if (!entry) return;
    setSide(entry.side);
    if (!wideRef.current) {
      setSheetZone(key);
      return;
    }
    setPendingFocus({ key, at: Date.now() });
  }, []);

  useLayoutEffect(() => {
    if (!pendingFocus) return;
    const kind = valuesRef.current.documentType;
    const entry = ORDER[kind].find((o) => o.key === pendingFocus.key);
    const find = () =>
      docRef.current
        ?.querySelector<HTMLElement>(`[data-doc-kind="${kind}"] [data-face="${entry?.side}"]:not([inert]) [data-zone="${pendingFocus.key}"]`)
        ?.querySelector<HTMLElement>(FOCUSABLE);
    const target = find();
    if (target) {
      target.focus();
      setPendingFocus(null);
      return;
    }
    const id = requestAnimationFrame(() => {
      find()?.focus();
      setPendingFocus(null);
    });
    return () => cancelAnimationFrame(id);
  }, [pendingFocus, side, values.documentType]);

  const nextZone = useCallback(
    (key: ZoneKey) => {
      const list = ORDER[valuesRef.current.documentType];
      const following = list[list.findIndex((o) => o.key === key) + 1];
      if (following) focusZone(following.key);
      else saveRef.current?.focus();
    },
    [focusZone],
  );

  const onMrzFill = useCallback(
    (patch: Partial<TravellerValues>) => {
      update(patch);
      if (!wideRef.current) {
        // Phones: the editor stays open on its "filled" note; the picture turns to the face it filled.
        setSide('front');
        return;
      }
      // Show the "filled" mark, then turn to the face and put the caret on the first line the lines filled.
      const kind = patch.documentType ?? valuesRef.current.documentType;
      const first = ORDER[kind].find((o) => o.side === 'front' && o.key !== 'documentType' && patch[o.key as keyof TravellerValues]);
      window.setTimeout(() => focusZone(first?.key ?? 'familyName'), 500);
    },
    [update, focusZone],
  );

  const editors = useEditors({ values, update, errors, titleAuto, issuerAuto: false, onMrzFill });
  const { editor, display, invalid, errorFor, text, note, suggested } = editors;

  // Show once where to start: the first empty required zone pulses shortly after the dialog opens.
  useEffect(() => {
    if (!open) return;
    setPulse(nextMissing(initial));
    const id = window.setTimeout(() => setPulse(null), 3400);
    return () => window.clearTimeout(id);
  }, [open, docKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const pages = t.pages;
  const ctx: DocContextValue = {
    mode: 'inline',
    editor,
    display,
    invalid,
    active: null,
    pulse,
    next: nextZone,
    mrzStatus: setMrz,
    pages,
  };
  const printCtx: DocContextValue = { ...ctx, mode: 'print', active: sheetZone, pulse: null, next: () => {} };

  const reset = () => {
    setValues(initial);
    setTitleAuto(!editing);
    setSavedDocument(editing);
    setSubmitted(false);
    setFailed(false);
    setMrz({ kind: 'idle' });
    setHint(null);
    setSide('front');
    setSheetZone(null);
    setDocKey((k) => k + 1);
  };

  const firstInvalid = (found: Errors) => order.find(({ key }) => key in found)?.key;

  const save = () => {
    // While saving the button keeps its focus (aria-disabled), so a second press does nothing and focus stays put.
    if (saving) return;
    setSubmitted(true);
    setMrz({ kind: 'idle' });
    const found = validate(values);
    const first = firstInvalid(found);
    if (first) {
      requestAnimationFrame(() => focusZone(first));
      return;
    }
    setSaving(true);
    setFailed(false);
    window.setTimeout(() => {
      setSaving(false);
      if (failNext.current) {
        // `?scenario=fail`: the first attempt fails, as a dropped connection would. Focus stays on "Try again".
        failNext.current = false;
        setFailed(true);
        saveRef.current?.focus();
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
    if (!dirty) return close();
    // Escape or "Keep editing" hands focus back to what asked to close (Cancel, ×, or the zone Escape came from).
    openerRef.current = document.activeElement as HTMLElement | null;
    setConfirmDiscard(true);
  };

  /** The focused zone's help, shown in the footer (on the document it never floats over the next line). */
  const readHint = (target: HTMLElement) => {
    const zone = target.closest<HTMLElement>('[data-zone]')?.dataset.zone as ZoneKey | undefined;
    if (!zone) return setHint(null);
    const problem = zone !== 'mrz' ? errorFor(zone as keyof TravellerValues, 'field') : undefined;
    if (problem) return setHint({ text: problem, danger: true });
    const ids = target.getAttribute('aria-describedby')?.split(' ') ?? [];
    const words = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el?.hasAttribute('data-doc-hint')))
      .map((el) => el.textContent ?? '')
      .join(' ');
    setHint(words ? { text: words, danger: false } : null);
  };
  const onDeskFocus = (e: FocusEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('[data-zone]')) setPulse(null);
    readHint(target);
  };
  const onDeskBlur = (e: FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHint(null);
  };
  const onDeskInput = (e: React.FormEvent) => {
    const target = e.target as HTMLElement;
    requestAnimationFrame(() => readHint(target));
  };

  const HeaderIcon = editing ? UserPen : UserPlus;
  const Forward = rtl ? ArrowLeft : ArrowRight;
  const label = (key: ZoneKey) => {
    const c = DOC[zoneCaption(key, values.documentType)];
    return rtl ? c.ar : c.en;
  };

  const switches = (
    <>
      <Segmented
        label={t.switches.documentType}
        value={values.documentType}
        onChange={(documentType) => update({ documentType })}
        segments={[
          { value: 'PASSPORT', label: t.passport, icon: BookUser },
          { value: 'NATIONAL_ID', label: t.nationalId, icon: IdCard },
        ]}
      />
      <Segmented
        label={t.switches.side}
        value={side}
        onChange={setSide}
        segments={[
          { value: 'front', label: t.switches.front },
          { value: 'back', label: t.switches.back },
        ]}
      />
    </>
  );

  const removeDocument = () => {
    setSavedDocument(false);
    setValues((v) => ({ ...v, documentNumber: '', issuingCountry: '', expiresOn: '' }));
  };
  const savedNote = savedDocument && values.documentNumber && (
    <div className="flex min-w-0 shrink-0 items-center gap-1 rounded-xl border border-border bg-card py-0.5 ps-3 pe-0.5">
      <ShieldCheck className="size-4 shrink-0 text-success-ink" aria-hidden />
      <p className="min-w-0 truncate text-sm font-semibold text-ink">
        {isPassport ? t.saved.passport : t.saved.id}{' '}
        <bdi dir="ltr" className="font-mono tracking-widest">
          {values.documentNumber.slice(-4)}
        </bdi>
      </p>
      <button
        type="button"
        onClick={removeDocument}
        className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-danger-ink transition-colors outline-none before:absolute before:-inset-y-0.5 hover:bg-danger-soft focus-visible:ring-2 focus-visible:ring-danger/40 relative"
      >
        <Trash2 className="size-4" aria-hidden />
        {isPassport ? t.saved.removePassport : t.saved.removeId}
      </button>
    </div>
  );

  const first = firstInvalid(errors);
  const mrzTrouble = mrz.kind === 'invalid';
  const mrzFilled = mrz.kind === 'filled';
  // The one polite live summary of the dialog: saving, failure, how many lines to check, the MRZ result.
  const live = saving
    ? t.footer.saving
    : failed
      ? t.footer.failed
      : errorCount > 0
        ? fill(t.footer.errors, { n: errorCount })
        : mrzTrouble || mrzFilled
          ? say(mrz)
          : '';
  const status = failed ? (
    <p className="flex min-w-0 items-center gap-2 text-sm font-semibold text-danger-ink">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      <span className="min-w-0">{t.footer.failed}</span>
    </p>
  ) : hint ? (
    <p className={cn('flex min-w-0 items-center gap-2 text-sm font-medium', hint.danger ? 'text-danger-ink' : 'text-ink-muted')} aria-hidden>
      {hint.danger ? <CircleAlert className="size-4 shrink-0" /> : <Info className="size-4 shrink-0" />}
      <span className="min-w-0 truncate" dir="auto">
        {hint.text}
      </span>
    </p>
  ) : errorCount > 0 ? (
    <p className="flex min-w-0 flex-wrap items-center gap-x-2 text-sm font-semibold text-danger-ink">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      {fill(t.footer.errors, { n: errorCount })}
      {first && (
        <button
          type="button"
          onClick={() => focusZone(first)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-1.5 text-sm font-semibold text-brand-ink underline decoration-danger underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-action/50"
        >
          {t.footer.goFirst}
          <Forward className="size-4" aria-hidden />
        </button>
      )}
    </p>
  ) : mrzTrouble || mrzFilled ? (
    <p className={cn('flex min-w-0 items-center gap-2 text-sm font-semibold', mrzTrouble ? 'text-danger-ink' : 'text-success-ink')}>
      {mrzTrouble ? <CircleAlert className="size-4 shrink-0" aria-hidden /> : <CircleCheck className="size-4 shrink-0" aria-hidden />}
      <span className="min-w-0 truncate" title={say(mrz)}>
        {say(mrz)}
      </span>
    </p>
  ) : next ? (
    <button
      type="button"
      onClick={() => focusZone(next)}
      className="-ms-2 inline-flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm font-semibold text-ink-muted transition-colors outline-none hover:text-brand-ink focus-visible:ring-2 focus-visible:ring-action/50"
    >
      <PencilLine className="size-4 shrink-0" aria-hidden />
      <span className="truncate">{fill(t.footer.next, { field: label(next) })}</span>
      <Forward className="size-4 shrink-0" aria-hidden />
    </button>
  ) : (
    <p className="flex items-center gap-2 text-sm font-semibold text-success-ink">
      <CircleCheck className="size-4 shrink-0" aria-hidden />
      {t.footer.ready}
    </p>
  );
  // Phones have "Fill the next line" above the rows: the footer speaks there only when it matters.
  const statusMatters = failed || errorCount > 0 || mrzTrouble || mrzFilled;

  return (
    <>
      <AccountBackdrop saved={saved} onAdd={reopen} />
      <SavedToast name={toast} onReopen={reopen} onDismiss={() => setToast(null)} />

      <Dialog.Root open={open} onOpenChange={(o) => (o ? setOpen(true) : requestClose())}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none md:grid md:place-items-center md:p-3">
            <Dialog.Content
              onOpenAutoFocus={(e) => {
                // Keep focus on the dialog itself: the pulse shows where to start, nothing lights up uninvited.
                e.preventDefault();
                (e.currentTarget as HTMLElement | null)?.focus();
              }}
              onPointerDownOutside={(e) => e.preventDefault()}
              onInteractOutside={(e) => e.preventDefault()}
              className={cn(
                'flex h-dvh w-full flex-col overflow-hidden bg-card text-ink outline-none',
                'md:h-[min(860px,calc(100dvh-24px))] md:w-[min(1320px,calc(100vw-24px))] md:max-w-none md:rounded-3xl md:border md:border-border md:shadow-2xl',
                'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] motion-reduce:animate-none',
              )}
            >
              {/* Header (fixed, one compact row from lg): what this is and how to fill it, the two switches, progress. */}
              <header className="shrink-0 border-b border-border px-4 pt-2 pb-3 md:px-5 md:py-2">
                <div className="flex items-center gap-3">
                  <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-action-soft text-brand-ink xl:grid" aria-hidden>
                    <HeaderIcon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Dialog.Title className="truncate text-base leading-6 font-bold text-brand-ink md:text-lg md:leading-6">
                      {editing ? t.dialog.editTitle : t.dialog.addTitle}
                    </Dialog.Title>
                    <Dialog.Description className="truncate text-[13px] leading-5 text-ink-muted max-md:sr-only">
                      {wide ? t.dialog.subtitle : t.dialog.subtitlePhone}
                    </Dialog.Description>
                  </div>
                  <div className="hidden shrink-0 items-center gap-2 lg:flex">{switches}</div>
                  <ProgressRing done={done} total={total} />
                  <button
                    type="button"
                    onClick={requestClose}
                    aria-label={t.dialog.close}
                    className="-me-1.5 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-ink-muted transition-colors outline-none hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/50"
                  >
                    <X className="size-5" aria-hidden />
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-[3fr_2fr] gap-2 md:flex md:justify-end lg:hidden">{switches}</div>
              </header>

              {wide ? (
                /* The desk: the document fills it at its true ratio, never a scroll. */
                <DocContext.Provider value={ctx}>
                  <div
                    ref={docRef}
                    data-desk
                    className="relative min-h-0 flex-1 bg-surface-2 p-3 dark:bg-background"
                    onFocusCapture={onDeskFocus}
                    onBlurCapture={onDeskBlur}
                    onInputCapture={onDeskInput}
                  >
                    <div className="relative size-full">
                      <DocumentStage key={docKey} values={values} side={side} fit="contain" onMrzFill={onMrzFill} />
                    </div>
                  </div>
                </DocContext.Provider>
              ) : (
                /* Phones: one scroll region — the document as a picture, then its lines as large rows. */
                <div ref={docRef} data-desk className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-surface-2 px-4 py-4 dark:bg-background">
                  {savedNote}
                  <DocContext.Provider value={printCtx}>
                    <DocumentThumbnail key={docKey} values={values} side={side} />
                  </DocContext.Provider>
                  <button
                    type="button"
                    onClick={() => focusZone(next ?? first ?? order[0].key)}
                    className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-action px-4 text-sm font-bold text-action-foreground outline-none hover:bg-action-hover focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-2"
                  >
                    <PencilLine className="size-4" aria-hidden />
                    {next ? `${t.sheet.start}: ${label(next)}` : t.sheet.edit}
                  </button>
                  <ZoneList
                    order={order}
                    captionOf={(k) => zoneCaption(k, values.documentType)}
                    text={text}
                    printed={(k) => (k === 'dateOfBirth' || k === 'expiresOn' ? docDate(values[k]) : display(k))}
                    note={note}
                    error={(k) => (k === 'mrz' ? undefined : errorFor(k as keyof TravellerValues, 'field'))}
                    optional={(k) => OPTIONAL.includes(k) || (DOC_TRIO.includes(k) && !(values.documentNumber || values.issuingCountry || values.expiresOn))}
                    suggested={suggested}
                    active={sheetZone}
                    onOpen={focusZone}
                  />
                  <div className="rounded-2xl border border-border bg-card p-4">
                    <p className="text-sm font-bold text-brand-ink">{t.back.why}</p>
                    <ul className="mt-2 list-disc space-y-1 ps-5 text-sm leading-6 text-ink">
                      {t.back.reasons.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                  <DocContext.Provider value={ctx}>
                    <ZoneSheet
                      zone={sheetZone}
                      order={order}
                      captionOf={(k) => zoneCaption(k, values.documentType)}
                      editor={editor}
                      valueOf={(k) => (k === 'mrz' ? '' : String(values[k as keyof TravellerValues] ?? ''))}
                      onZone={(k) => {
                        if (k) {
                          const entry = ORDER[valuesRef.current.documentType].find((o) => o.key === k);
                          if (entry) setSide(entry.side);
                        }
                        setSheetZone(k);
                      }}
                    />
                  </DocContext.Provider>
                </div>
              )}

              {/* Footer (fixed, compact): status on the start side; the saved document and the actions on the end side. */}
              <footer className="shrink-0 border-t border-border bg-card px-4 py-2 md:px-5">
                <p className="sr-only" aria-live="polite" aria-atomic="true">
                  {live}
                </p>
                {/* Tablets: the status takes its own row, so it never wraps into a column beside the saved note and buttons. */}
                <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center md:gap-x-3 md:gap-y-1 lg:flex-nowrap">
                  <div className={cn('flex min-h-11 min-w-0 flex-1 items-center md:basis-full lg:basis-0', !statusMatters && 'max-md:hidden')}>{status}</div>
                  {wide && savedNote}
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 md:ms-auto md:flex md:shrink-0">
                    <button
                      type="button"
                      onClick={requestClose}
                      className="min-h-11 cursor-pointer rounded-xl border border-border-strong bg-card px-5 text-sm font-semibold text-brand-ink transition-colors outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50"
                    >
                      {t.footer.cancel}
                    </button>
                    <button
                      ref={saveRef}
                      type="button"
                      onClick={save}
                      aria-disabled={saving || undefined}
                      className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-action px-6 text-sm font-bold text-action-foreground transition-colors outline-none hover:bg-action-hover focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-disabled:cursor-progress aria-disabled:opacity-80"
                    >
                      {saving ? (
                        <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                      ) : failed ? (
                        <RotateCcw className="size-4" aria-hidden />
                      ) : null}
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
              // "Keep editing" or Escape: back to what asked to close. "Discard" closes the dialog itself.
              e.preventDefault();
              if (openerRef.current?.isConnected) openerRef.current.focus();
            }}
            className="fixed inset-x-4 top-1/2 z-[81] mx-auto max-w-sm -translate-y-1/2 rounded-2xl border border-border bg-card p-5 text-ink shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] motion-reduce:animate-none"
          >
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
