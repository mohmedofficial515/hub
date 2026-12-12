import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Popover } from 'radix-ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookUser, Check, ChevronDown, FileText, IdCard, Mars, Tag, Trash2, Undo2, User, Venus } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { PROFILE_COUNTRIES } from '@lab/mocks/countries';
import { cn } from '@lab/utils';
import {
  ChoiceChips,
  CountrySelect,
  DateField,
  Flag,
  Select,
  TITLES,
  TextField,
  addYears,
  ageCategory,
  countryName,
  fill,
  passportValidity,
  todayIso,
  type DocumentType,
  type Errors,
  type Relationship,
  type Title,
  type TravellerValues,
} from '../../kit';
import { messages } from '../i18n';
import type { FieldKey } from './doc-bits';

const PRIMARY = ['SELF', 'SPOUSE', 'CHILD', 'PARENT', 'SIBLING'] as const;
const OTHERS = ['RELATIVE', 'FRIEND', 'COLLEAGUE', 'OTHER'] as const;
type Primary = (typeof PRIMARY)[number];
type Other = (typeof OTHERS)[number];

/** Name and number limits; the counter shows only from 80 %, where it starts to matter. */
const NAME_MAX = 50;
const NUMBER_MAX = 20;
const near = (value: string, max: number) => (value.length >= max * 0.8 ? max : undefined);

export type UpdateSource = 'title' | 'issuer';

export interface FormPaneProps {
  values: TravellerValues;
  update: (patch: Partial<TravellerValues>, source?: UpdateSource) => void;
  errors: Errors;
  /** The title was suggested from gender and age and not confirmed yet. */
  titleAuto: boolean;
  /** Edit mode with a document on file. */
  savedDocument: boolean;
  onRemoveDocument: () => void;
  /** The saved document was just removed: its note line offers Undo for a few seconds. */
  removed: boolean;
  onUndoRemove: () => void;
  /** Fields a paste of the printed lines just filled: they light once (none with reduced motion). */
  flash: ReadonlySet<FieldKey>;
}

/**
 * One cell of the grid. From `md` every cell keeps the same height (`--slot`: label, control and one note line), so a
 * hint or an error fills space that is already there and every row is separated the same way.
 */
function Slot({ field, flash, className, children }: { field: FieldKey; flash?: boolean; className?: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <div data-field={field} className={cn('relative isolate min-w-0 scroll-my-6 md:min-h-[var(--slot)]', className)}>
      <AnimatePresence>
        {flash && !reduce && (
          <motion.span
            aria-hidden
            data-flash
            className="pointer-events-none absolute -inset-x-2.5 -inset-y-2 -z-10 rounded-2xl bg-action-soft"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, times: [0, 0.15, 0.55, 1], ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>
      {children}
    </div>
  );
}

/** A section heading: the word, then one line saying why it matters, on the same line where it fits. */
function Heading({ id, title, why, aside }: { id: string; title: string; why: string; aside?: ReactNode }) {
  return (
    <div className={cn('mb-[var(--head-gap)] flex flex-wrap items-center gap-x-3 gap-y-1', aside ? 'min-h-9' : 'min-h-6')}>
      <h3 id={id} className="shrink-0 text-base leading-6 font-bold text-brand-ink">
        {title}
      </h3>
      <p className="min-w-0 flex-1 basis-64 text-[13px] leading-5 font-medium text-ink-muted">{why}</p>
      {aside}
    </div>
  );
}

/**
 * A small action on a field's note line (Remove, Undo, the issuer suggestion): 24 px tall at the bottom of the cell,
 * its hit area reaching 2 px up (never over the control) and 20 px down into the space under the last row: 46 px.
 */
const noteAction = cn(
  'absolute bottom-0 inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-1 text-xs font-semibold outline-none',
  "before:absolute before:-inset-x-2 before:-top-0.5 before:-bottom-5 before:content-[''] hover:underline focus-visible:ring-2",
);

const chip = (on: boolean) =>
  cn(
    'inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold whitespace-nowrap sm:px-4',
    'transition-[color,background-color,border-color,box-shadow] duration-150 outline-none',
    'focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-card',
    on ? 'border-action bg-action-soft text-brand-ink' : 'border-border-strong bg-background text-ink-muted hover:border-ink-subtle hover:text-ink',
  );

/**
 * Relationship: five common answers as radio chips, and "Other" as a chip that opens a short list. Opening the list
 * never clears the current answer; it changes only when the customer picks one.
 */
function RelationChips({ value, onChange }: { value: TravellerValues['relationship']; onChange: (r: Relationship) => void }) {
  const t = useT(messages);
  const rtl = useLocale() === 'ar';
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const [open, setOpen] = useState(false);
  const isOther = (OTHERS as readonly string[]).includes(value);
  const current = PRIMARY.findIndex((r) => r === value);

  const onKey = (e: KeyboardEvent, i: number) => {
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    let next = -1;
    if (e.key === forward || e.key === 'ArrowDown') next = (i + 1) % PRIMARY.length;
    if (e.key === back || e.key === 'ArrowUp') next = (i - 1 + PRIMARY.length) % PRIMARY.length;
    if (next < 0) return;
    e.preventDefault();
    onChange(PRIMARY[next]);
    refs.current[next]?.focus();
  };

  const onListKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...(listRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  };

  return (
    // The question sits on the chips' own line from lg (its own line on phones), so the row costs one chip height.
    <div className="flex flex-wrap items-center gap-2">
          <span id={labelId} className="basis-full px-0.5 text-sm font-semibold text-brand-ink lg:me-2 lg:basis-auto">
            {t.relationship}{' '}
            <span className="ms-1 rounded-full border border-border px-2 py-0.5 align-middle text-[11px] font-semibold text-ink-muted">{t.optional}</span>
          </span>
          {/* `contents`: the radios and "Other" wrap as one row of chips, while the group stays a group for assistive tech. */}
          <div role="radiogroup" aria-labelledby={labelId} className="contents">
            {PRIMARY.map((r, i) => (
              <button
                key={r}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={value === r}
                tabIndex={i === Math.max(0, current) ? 0 : -1}
                onClick={() => onChange(r)}
                onKeyDown={(e) => onKey(e, i)}
                className={chip(value === r)}
              >
                {t.relations[r]}
              </button>
            ))}
          </div>
          <Popover.Root open={open} onOpenChange={setOpen}>
            <Popover.Trigger asChild>
              <button
                type="button"
                data-relation-other
                aria-label={isOther ? fill(t.otherButton, { value: t.relations[value as Other] }) : undefined}
                className={chip(isOther)}
              >
                {isOther ? t.relations[value as Other] : t.relations.MORE}
                <ChevronDown className={cn('size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none', open && 'rotate-180')} aria-hidden />
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                align="start"
                sideOffset={6}
                collisionPadding={12}
                dir={rtl ? 'rtl' : 'ltr'}
                onOpenAutoFocus={(e) => {
                  e.preventDefault();
                  requestAnimationFrame(() => (listRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]') ?? listRef.current?.querySelector('button'))?.focus());
                }}
                className="z-[70] w-56 rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none"
              >
                <div ref={listRef} role="group" aria-label={t.otherMenu} onKeyDown={onListKey}>
                  <p className="px-3 pt-1.5 pb-1 text-xs font-semibold text-ink-muted" aria-hidden>
                    {t.otherMenu}
                  </p>
                  {OTHERS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={value === r}
                      onClick={() => {
                        onChange(r);
                        setOpen(false);
                      }}
                      className={cn(
                        'flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 text-start text-sm font-semibold outline-none',
                        'hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50',
                        value === r ? 'text-brand-ink' : 'text-ink',
                      )}
                    >
                      {t.relations[r]}
                      {value === r && <Check className="size-4 text-action" aria-hidden />}
                    </button>
                  ))}
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
    </div>
  );
}

/**
 * Document type as a compact switch on the section's heading line (it costs the form no row). 36 px tall with a
 * 44 px hit area; arrows move and choose, focus stays on the chosen option.
 */
function DocTypeSwitch({ value, onChange }: { value: DocumentType; onChange: (d: DocumentType) => void }) {
  const t = useT(messages);
  const rtl = useLocale() === 'ar';
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const options: Array<{ value: DocumentType; label: string; icon: typeof BookUser }> = [
    { value: 'PASSPORT', label: t.passport, icon: BookUser },
    { value: 'NATIONAL_ID', label: t.nationalId, icon: IdCard },
  ];
  const onKey = (e: KeyboardEvent, i: number) => {
    const keys = rtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    if (![...keys, 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const next = (i + 1) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={t.documentType} data-field="documentType" className="flex h-9 shrink-0 gap-0.5 rounded-xl border border-ink-subtle bg-surface-2 p-0.5">
      {options.map((o, i) => {
        const on = o.value === value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              'relative inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-semibold whitespace-nowrap outline-none',
              "before:absolute before:-inset-y-[7px] before:inset-x-0 before:content-['']",
              'transition-[color,background-color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-1 focus-visible:ring-offset-surface-2',
              on ? 'bg-card text-brand-ink shadow-sm ring-1 ring-action/50 [&_svg]:text-action' : 'text-ink-muted hover:text-ink',
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * The form: two sections on a grid that keeps one rhythm. Three columns from `xl` (so the whole form fits beside the
 * document on laptop screens), two from `md`, one on phones.
 */
export function FormPane({ values: v, update, errors, titleAuto, savedDocument, onRemoveDocument, removed, onUndoRemove, flash }: FormPaneProps) {
  const t = useT(messages);
  const locale = useLocale();
  const today = todayIso();
  const uid = useId();
  const isId = v.documentType === 'NATIONAL_ID';
  const as = isId ? t.asInId : t.asInPassport;

  const error = (key: keyof TravellerValues): string | undefined => {
    const code = errors[key];
    if (!code) return undefined;
    if (code === 'required') return (isId ? t.errors.requiredId : t.errors.required)[key as keyof typeof t.errors.required];
    if (code === 'expired') return isId ? t.expiredMessageId : t.expiredMessage;
    return t.errors[code];
  };

  const ageChip = (date: Date) => {
    const c = ageCategory(date.toISOString().slice(0, 10));
    return c ? <span className="rounded-full bg-info-soft px-2 py-0.5 text-2xs font-bold text-info-ink">{t.age[c]}</span> : null;
  };
  const validityChip = (date: Date) =>
    passportValidity(date.toISOString().slice(0, 10)) === 'soon' ? (
      <span data-soon-chip className="rounded-full bg-warning-soft px-2 py-0.5 text-2xs font-bold whitespace-nowrap text-warning-ink">
        {t.soonChip}
      </span>
    ) : null;

  const titleLabel = (x: Title) => (locale === 'ar' ? `${t.titles[x].label} (${x})` : t.titles[x].label);
  const suggestIssuer = !v.issuingCountry && Boolean(v.nationality);

  return (
    <div className="space-y-[var(--section)] overflow-clip px-4 py-6 sm:px-6 md:pt-[var(--body-y)] md:pb-[max(var(--body-y),21px)]">
      <section aria-labelledby={`${uid}-who`}>
        <Heading id={`${uid}-who`} title={t.sections.traveller} why={isId ? t.sections.travellerWhyId : t.sections.travellerWhy} />
        <div className="space-y-[var(--row)]">
          <Slot field="relationship" flash={flash.has('relationship')} className="md:min-h-0">
            <RelationChips value={v.relationship} onChange={(relationship) => update({ relationship })} />
          </Slot>
          <div className="grid grid-cols-1 gap-x-4 gap-y-[var(--row)] md:grid-cols-2 lg:grid-cols-[1fr_1fr_1.15fr]">
            <Slot field="givenName" flash={flash.has('givenName')}>
              <TextField
                label={t.givenName}
                value={v.givenName}
                onChange={(givenName) => update({ givenName: givenName.slice(0, NAME_MAX) })}
                mode="passport-name"
                icon={User}
                max={near(v.givenName, NAME_MAX)}
                placeholder={as}
                autoComplete="given-name"
                error={error('givenName')}
              />
            </Slot>
            <Slot field="familyName" flash={flash.has('familyName')}>
              <TextField
                label={t.familyName}
                value={v.familyName}
                onChange={(familyName) => update({ familyName: familyName.slice(0, NAME_MAX) })}
                mode="passport-name"
                icon={User}
                max={near(v.familyName, NAME_MAX)}
                placeholder={as}
                autoComplete="family-name"
                error={error('familyName')}
              />
            </Slot>
            <Slot field="gender" flash={flash.has('gender')}>
              <ChoiceChips<'M' | 'F'>
                label={t.gender}
                value={v.gender}
                onChange={(gender) => update({ gender })}
                choices={[
                  { value: 'M', label: t.male, icon: Mars },
                  { value: 'F', label: t.female, icon: Venus },
                ]}
                error={error('gender')}
              />
            </Slot>
            <Slot field="dateOfBirth" flash={flash.has('dateOfBirth')}>
              <DateField
                label={t.dateOfBirth}
                value={v.dateOfBirth}
                onChange={(dateOfBirth) => update({ dateOfBirth })}
                min="1900-01-01"
                max={today}
                minMessage={t.dobTooOld}
                maxMessage={t.errors.future}
                startView="years"
                defaultYear={1990}
                describe={ageChip}
                error={error('dateOfBirth')}
              />
            </Slot>
            <Slot field="title" flash={flash.has('title')}>
              <Select
                label={t.title}
                value={v.title}
                onChange={(title) => update({ title: title as Title }, 'title')}
                icon={Tag}
                placeholder={t.titlePlaceholder}
                options={TITLES.map((x) => ({
                  value: x,
                  // Owner: the local word with the printed code, e.g. "السيدة (MRS)".
                  label: titleLabel(x),
                  description: t.titles[x].description,
                  trailing:
                    locale === 'ar' ? undefined : (
                      <span dir="ltr" className="rounded-md bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
                        {x}
                      </span>
                    ),
                }))}
                renderValue={(o) => (
                  <>
                    <span className="truncate font-semibold">{o.label}</span>
                    {titleAuto && (
                      <span data-title-suggested className="shrink-0 rounded-full bg-info-soft px-2 py-0.5 text-2xs font-bold text-info-ink">
                        {t.titleSuggested}
                      </span>
                    )}
                  </>
                )}
                hint={!v.gender && !v.title ? t.titleWaiting : titleAuto && v.title ? t.titleSuggestedHint : undefined}
              />
            </Slot>
            <Slot field="nationality" flash={flash.has('nationality')}>
              <CountrySelect
                label={t.nationality}
                value={v.nationality}
                onChange={(nationality) => update({ nationality })}
                use="nationality"
                placeholder={t.nationalityPlaceholder}
                optional
                suggested={[PROFILE_COUNTRIES.nationality, PROFILE_COUNTRIES.residence]}
              />
            </Slot>
          </div>
        </div>
      </section>

      <section aria-labelledby={`${uid}-doc`}>
        <Heading
          id={`${uid}-doc`}
          title={t.sections.document}
          why={t.sections.documentWhy}
          aside={
            <DocTypeSwitch value={v.documentType} onChange={(documentType) => update({ documentType })} />
          }
        />
        <div className="grid grid-cols-1 gap-x-4 gap-y-[var(--row)] md:grid-cols-2 lg:grid-cols-[1fr_1fr_1.15fr]">
          <Slot field="documentNumber" flash={flash.has('documentNumber')}>
            <TextField
              label={isId ? t.idNumber : t.passportNumber}
              value={v.documentNumber}
              onChange={(documentNumber) => update({ documentNumber: documentNumber.slice(0, NUMBER_MAX) })}
              mode="document-number"
              icon={FileText}
              max={near(v.documentNumber, NUMBER_MAX)}
              placeholder={t.numberPlaceholder}
              autoComplete="off"
              // The saved number's last four digits (digits only: the bullet glyphs rendered as boxes in Cairo at 12 px).
              hint={savedDocument ? fill(isId ? t.savedNoteId : t.savedNote, { last: v.documentNumber.slice(-4) }) : undefined}
              error={error('documentNumber')}
            />
            {/* Edit mode: the saved document is removed from its own note line, and can be put back from the same line
                for a few seconds. The hit areas grow downwards only (this is the last row), never over the field. */}
            {savedDocument && !errors.documentNumber && (
              <button
                type="button"
                data-remove-document
                onClick={onRemoveDocument}
                aria-label={isId ? t.removeLabelId : t.removeLabel}
                className={cn(noteAction, 'end-0 text-danger-ink focus-visible:ring-danger/40')}
              >
                <Trash2 className="size-3.5" aria-hidden />
                {t.remove}
              </button>
            )}
            {removed && !v.documentNumber && (
              <p data-removed-note className="absolute inset-x-0 bottom-0 flex h-6 items-center justify-between gap-2 px-0.5 text-xs font-semibold text-ink-muted">
                <span className="truncate">{isId ? t.removedNoteId : t.removedNote}</span>
                <button
                  type="button"
                  data-undo-remove
                  onClick={onUndoRemove}
                  aria-label={isId ? t.undoLabelId : t.undoLabel}
                  className={cn(noteAction, 'relative text-brand-ink underline decoration-action underline-offset-4 focus-visible:ring-action/50')}
                >
                  <Undo2 className="size-3.5" aria-hidden />
                  {t.undo}
                </button>
              </p>
            )}
          </Slot>
          <Slot field="issuingCountry" flash={flash.has('issuingCountry')}>
            <CountrySelect
              label={t.issuingCountry}
              value={v.issuingCountry}
              onChange={(issuingCountry) => update({ issuingCountry }, 'issuer')}
              use="document"
              placeholder={t.issuerPlaceholder}
              suggested={v.nationality ? [v.nationality, PROFILE_COUNTRIES.residence] : [PROFILE_COUNTRIES.nationality]}
              error={error('issuingCountry')}
            />
            {/* No phantom issuer: the nationality is only offered, on the field's empty note line, as one tap. */}
            {suggestIssuer && !errors.issuingCountry && (
              <button
                type="button"
                data-issuer-suggest
                onClick={() => {
                  update({ issuingCountry: v.nationality }, 'issuer');
                  // The suggestion goes away with the tap: focus moves to the field it filled.
                  requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-field="issuingCountry"] [role="combobox"]')?.focus());
                }}
                className={cn(noteAction, 'start-0 max-w-full text-brand-ink focus-visible:ring-action/50')}
              >
                <Flag code={v.nationality} className="h-3 w-[18px] shrink-0 rounded-[2px] object-cover" />
                <span className="truncate underline decoration-action underline-offset-4">{fill(t.issuerSuggestText, { country: countryName(v.nationality, locale) })}</span>
              </button>
            )}
          </Slot>
          <Slot field="expiresOn" flash={flash.has('expiresOn')}>
            <DateField
              label={t.expiresOn}
              value={v.expiresOn}
              onChange={(expiresOn) => update({ expiresOn })}
              min={today}
              max={addYears(today, 20)}
              minMessage={isId ? t.expiredMessageId : t.expiredMessage}
              maxMessage={t.expiryTooFar}
              startView="years"
              defaultYear={Number(today.slice(0, 4)) + 5}
              describe={validityChip}
              error={error('expiresOn')}
            />
          </Slot>
        </div>
      </section>
    </div>
  );
}
