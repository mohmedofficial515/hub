import { useEffect, useId, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookUser, FileText, IdCard, Mars, Tag, Trash2, User, UserRound, Venus } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { PROFILE_COUNTRIES } from '@lab/mocks/countries';
import { cn } from '@lab/utils';
import {
  ChoiceChips,
  CountrySelect,
  DateField,
  Select,
  TITLES,
  TextField,
  addYears,
  ageCategory,
  fill,
  passportValidity,
  todayIso,
  type Errors,
  type Relationship,
  type Title,
  type TravellerValues,
} from '../../kit';
import { messages } from '../i18n';

const PRIMARY = ['SELF', 'SPOUSE', 'CHILD', 'PARENT', 'SIBLING'] as const;
const OTHERS = ['RELATIVE', 'FRIEND', 'COLLEAGUE', 'OTHER'] as const;
type RelationChip = (typeof PRIMARY)[number] | 'MORE';

export type FieldKey = keyof Pick<
  TravellerValues,
  'relationship' | 'title' | 'givenName' | 'familyName' | 'dateOfBirth' | 'gender' | 'nationality' | 'documentType' | 'documentNumber' | 'issuingCountry' | 'expiresOn'
>;

export interface FormBodyProps {
  values: TravellerValues;
  update: (patch: Partial<TravellerValues>, source?: 'title' | 'issuer') => void;
  errors: Errors;
  titleAuto: boolean;
  issuerAuto: boolean;
  /** Edit mode with a document on file. */
  savedDocument: boolean;
  onRemoveDocument: () => void;
  /** Fields just filled from the passport lines, lit once so the customer sees what changed. */
  flash: ReadonlySet<FieldKey>;
}

/**
 * One field's cell. `reserve` keeps room for the note line (hint or error) even while it is empty, so showing every
 * error at once never pushes the form taller than the dialog.
 */
function Slot({ field, flash, className, children }: { field: FieldKey; flash?: boolean; className?: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <div
      data-field={field}
      className={cn(
        'relative isolate min-w-0 scroll-my-6',
        // Every cell, chip rows included, keeps the same reserve under its control (the note line), so all rows share
        // one rhythm and an error never grows a row.
        'md:min-h-[var(--slot)]',
        className,
      )}
    >
      <AnimatePresence>
        {flash && !reduce && (
          <motion.span
            aria-hidden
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

/** A quiet section heading: a word and one line of why, no icon tile, no card. */
function Heading({ id, title, hint, aside }: { id: string; title: string; hint: string; aside?: ReactNode }) {
  return (
    <div className="col-span-full min-w-0">
      <div className="flex min-w-0 items-center justify-between gap-4">
        <h3 id={id} className="text-base leading-6 font-bold text-brand-ink">
          {title}
        </h3>
        {aside}
      </div>
      {/* On short viewports the hint is read, not shown: the header already says "as in the passport". */}
      <p className="mt-0.5 text-sm leading-5 text-ink-muted [@media(max-height:769px)]:sr-only">{hint}</p>
    </div>
  );
}

/** Tall enough for the long notes (the two section hints, the under-6-months reason). Matches the CSS `769px` breakpoints. */
export function useTallViewport() {
  const query = '(min-height: 770px)';
  const [tall, setTall] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const list = matchMedia(query);
    const on = () => setTall(list.matches);
    list.addEventListener('change', on);
    return () => list.removeEventListener('change', on);
  }, []);
  return tall;
}

/** Both sections share the dialog's grid: 1 column on phones, 2 from md, and from lg a 3-column subgrid (2 + 1) so rows line up. */
const SECTION =
  'grid min-w-0 grid-cols-1 content-start gap-x-6 gap-y-[var(--row)] md:grid-cols-2 lg:grid-cols-subgrid lg:grid-rows-subgrid lg:row-span-5 xl:gap-x-8';

export function FormBody({ values: v, update, errors, titleAuto, issuerAuto, savedDocument, onRemoveDocument, flash }: FormBodyProps) {
  const t = useT(messages);
  const locale = useLocale();
  const reduce = useReducedMotion();
  const ids = useId();
  const today = todayIso();
  const tall = useTallViewport();
  const [moreRelations, setMoreRelations] = useState(OTHERS.includes(v.relationship as (typeof OTHERS)[number]));

  const isPassport = v.documentType === 'PASSPORT';
  const error = (key: keyof TravellerValues): string | undefined => {
    const code = errors[key];
    if (!code) return undefined;
    if (code === 'required') {
      if (!isPassport && (key === 'givenName' || key === 'familyName')) return t.errors.requiredId[key];
      return t.errors.required[key as keyof typeof t.errors.required];
    }
    return t.errors[code];
  };

  const isPrimary = PRIMARY.includes(v.relationship as (typeof PRIMARY)[number]);
  // "Other..." keeps the relationship already chosen until one is picked from its list.
  const chipValue: RelationChip | '' = moreRelations ? 'MORE' : isPrimary ? (v.relationship as RelationChip) : v.relationship ? 'MORE' : '';

  const soon = passportValidity(v.expiresOn) === 'soon';
  const expiredText = isPassport ? t.errors.expired : t.errors.expiredId;
  // The n / max counter only near the limit; the cap itself is kept by slicing.
  const near = (text: string, max: number) => (text.length >= max * 0.8 ? max : undefined);

  const badge = (text: string, tone: 'info' | 'warning') => (
    <span className={cn('rounded-full px-2 py-0.5 text-2xs font-bold', tone === 'info' ? 'bg-info-soft text-info-ink' : 'bg-warning-soft text-warning-ink')}>{text}</span>
  );
  const ageBadge = (date: Date) => {
    const c = ageCategory(date.toISOString().slice(0, 10));
    return c ? badge(t.age[c], 'info') : null;
  };

  const code = (text: string) => (
    <span dir="ltr" className="rounded-md bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
      {text}
    </span>
  );

  return (
    <div
      className={cn(
        'grid gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_1px_minmax(0,1fr)] lg:grid-rows-[repeat(5,auto)] lg:gap-x-6 lg:gap-y-[var(--row)] xl:gap-x-8',
        // Dark: the chosen segment sits on a raised surface, not a hole darker than its track.
        'dark:[&_[role=radiogroup].grid>[aria-checked=true]]:bg-surface-3 dark:[&_[role=radiogroup].grid>[aria-checked=true]]:ring-action/70',
      )}
    >
      {/* The traveller: who they are, as printed in the passport. */}
      <section aria-labelledby={`${ids}-who`} className={cn(SECTION, 'lg:col-span-2')}>
        <Heading id={`${ids}-who`} title={t.sections.traveller} hint={isPassport ? t.sections.travellerHint : t.sections.travellerHintId} />

        <Slot field="relationship" className="col-span-full">
          <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
            <ChoiceChips<RelationChip>
              label={t.relationship}
              optional
              variant="wrap"
              value={chipValue}
              hint={moreRelations && isPrimary ? fill(t.keptRelation, { r: t.relations[v.relationship as RelationChip] }) : undefined}
              onChange={(c) => {
                if (c === 'MORE') {
                  setMoreRelations(true);
                } else {
                  setMoreRelations(false);
                  update({ relationship: c });
                }
              }}
              choices={[...PRIMARY, 'MORE' as const].map((r) => ({ value: r, label: t.relations[r] }))}
            />
            <AnimatePresence initial={false}>
              {chipValue === 'MORE' && (
                <motion.div
                  initial={{ opacity: 0, x: reduce ? 0 : locale === 'ar' ? 8 : -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0.01 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}
                  className="w-full min-w-0 sm:w-44"
                >
                  <Select
                    label={t.otherRelation}
                    value={OTHERS.includes(v.relationship as (typeof OTHERS)[number]) ? v.relationship : ''}
                    onChange={(r) => update({ relationship: r as Relationship })}
                    icon={UserRound}
                    options={OTHERS.map((r) => ({ value: r, label: t.relations[r] }))}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Slot>

        <Slot field="givenName" flash={flash.has('givenName')}>
          <TextField
            label={t.givenName}
            value={v.givenName}
            onChange={(givenName) => update({ givenName: givenName.slice(0, 50) })}
            mode="passport-name"
            icon={User}
            max={near(v.givenName, 50)}
            placeholder={error('givenName') ? undefined : isPassport ? t.placeholders.name : t.placeholders.nameId}
            autoComplete="given-name"
            error={error('givenName')}
          />
        </Slot>
        <Slot field="familyName" flash={flash.has('familyName')}>
          <TextField
            label={t.familyName}
            value={v.familyName}
            onChange={(familyName) => update({ familyName: familyName.slice(0, 50) })}
            mode="passport-name"
            icon={User}
            max={near(v.familyName, 50)}
            placeholder={error('familyName') ? undefined : isPassport ? t.placeholders.name : t.placeholders.nameId}
            autoComplete="family-name"
            error={error('familyName')}
          />
        </Slot>
        <Slot field="dateOfBirth" flash={flash.has('dateOfBirth')}>
          <DateField
            label={t.dateOfBirth}
            value={v.dateOfBirth}
            onChange={(dateOfBirth) => update({ dateOfBirth })}
            min="1900-01-01"
            max={today}
            startView="years"
            defaultYear={1990}
            describe={ageBadge}
            error={error('dateOfBirth')}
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
        <Slot field="title" flash={flash.has('title')}>
          <Select
            label={t.title}
            value={v.title}
            onChange={(title) => update({ title: title as Title }, 'title')}
            icon={Tag}
            options={TITLES.map((x) => ({
              value: x,
              // Owner: the local word with the printed code, e.g. "السيدة (MRS)".
              label: locale === 'ar' ? `${t.titles[x].label} (${x})` : t.titles[x].label,
              description: t.titles[x].description,
              trailing: locale === 'ar' ? undefined : code(x),
            }))}
            hint={titleAuto && v.title ? t.titleSuggested : undefined}
          />
        </Slot>
        <Slot field="nationality" flash={flash.has('nationality')}>
          <CountrySelect
            label={t.nationality}
            value={v.nationality}
            onChange={(nationality) => update({ nationality })}
            use="nationality"
            optional
            suggested={[PROFILE_COUNTRIES.nationality, PROFILE_COUNTRIES.residence]}
          />
        </Slot>
      </section>

      {/* A hairline between the two groups from lg: grouping without a card. */}
      <div aria-hidden className="hidden bg-border lg:row-span-5 lg:block" />

      {/* The travel document: optional until the first international booking. */}
      <section aria-labelledby={`${ids}-doc`} className={SECTION}>
        <Heading
          id={`${ids}-doc`}
          title={t.sections.document}
          hint={t.sections.documentHint}
          aside={
            savedDocument ? (
              <button
                type="button"
                onClick={onRemoveDocument}
                className="relative -my-2.5 -me-2 inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-danger-ink transition-colors outline-none hover:bg-danger-soft focus-visible:ring-2 focus-visible:ring-danger/40"
              >
                <Trash2 className="size-4" aria-hidden />
                {isPassport ? t.removeDocument : t.removeId}
              </button>
            ) : undefined
          }
        />
        <Slot field="documentType" flash={flash.has('documentType')}>
          <ChoiceChips<'PASSPORT' | 'NATIONAL_ID'>
            label={t.documentType}
            value={v.documentType}
            onChange={(documentType) => update({ documentType })}
            choices={[
              { value: 'PASSPORT', label: t.passport, icon: BookUser },
              { value: 'NATIONAL_ID', label: t.nationalId, icon: IdCard },
            ]}
          />
        </Slot>
        <Slot field="documentNumber" flash={flash.has('documentNumber')}>
          <TextField
            label={isPassport ? t.passportNumber : t.idNumber}
            value={v.documentNumber}
            onChange={(documentNumber) => update({ documentNumber: documentNumber.slice(0, 20) })}
            mode="document-number"
            icon={FileText}
            max={near(v.documentNumber, 20)}
            placeholder={error('documentNumber') ? undefined : t.placeholders.number}
            autoComplete="off"
            hint={savedDocument ? fill(isPassport ? t.savedDocument : t.savedId, { last: `⁦••${v.documentNumber.slice(-4)}⁩` }) : undefined}
            error={error('documentNumber')}
          />
        </Slot>
        <Slot field="issuingCountry" flash={flash.has('issuingCountry')}>
          <CountrySelect
            label={t.issuingCountry}
            value={v.issuingCountry}
            onChange={(issuingCountry) => update({ issuingCountry }, 'issuer')}
            use="document"
            suggested={v.nationality ? [v.nationality, PROFILE_COUNTRIES.residence] : [PROFILE_COUNTRIES.nationality]}
            hint={issuerAuto && v.issuingCountry ? t.issuerHint : undefined}
            error={error('issuingCountry')}
          />
        </Slot>
        <Slot field="expiresOn" flash={flash.has('expiresOn')}>
          <DateField
            label={t.expiresOn}
            value={v.expiresOn}
            onChange={(expiresOn) => update({ expiresOn })}
            min={today}
            minMessage={expiredText}
            max={addYears(today, 20)}
            startView="years"
            defaultYear={Number(today.slice(0, 4)) + 5}
            describe={soon ? () => badge(t.soonBadge, 'warning') : undefined}
            hint={soon && tall ? t.soonHint : undefined}
            error={errors.expiresOn === 'expired' ? expiredText : error('expiresOn')}
          />
        </Slot>
      </section>
    </div>
  );
}
