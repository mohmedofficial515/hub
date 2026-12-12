import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookUser, ChevronDown, FileText, IdCard, Mars, Plane, ShieldCheck, Sparkles, Tag, Trash2, TriangleAlert, User, UserRound, Venus } from 'lucide-react';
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
import { MrzLane } from './mrz-lane';
import type { FieldKey } from './passport-card';

const PRIMARY = ['SELF', 'SPOUSE', 'CHILD', 'PARENT', 'SIBLING'] as const;
const OTHERS = ['RELATIVE', 'FRIEND', 'COLLEAGUE', 'OTHER'] as const;
type RelationChip = (typeof PRIMARY)[number] | 'MORE';
const AIRLINES = ['MS', 'SV', 'EK', 'QR', 'TK', 'XY'] as const;

export interface FormPaneProps {
  values: TravellerValues;
  update: (patch: Partial<TravellerValues>, source?: 'title' | 'issuer') => void;
  errors: Errors;
  /** The title / issuer were filled for the customer (shows the "we picked this" hint). */
  titleAuto: boolean;
  issuerAuto: boolean;
  /** Edit mode with a passport on file. */
  savedDocument: boolean;
  onRemoveDocument: () => void;
}

/** Wraps one field so the preview can find it, scroll to it and light its row while it has focus. */
function Slot({ field, children, className }: { field: FieldKey; children: ReactNode; className?: string }) {
  return (
    <div data-field={field} className={cn('min-w-0 scroll-my-8', className)}>
      {children}
    </div>
  );
}

/** A quiet group heading: a word and a hairline, no icon tile, so the form reads as one sheet. */
function GroupTitle({ title, hint, aside }: { title: string; hint?: string; aside?: ReactNode }) {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-3">
        <h3 className="shrink-0 text-xs font-bold tracking-wide text-brand-ink">{title}</h3>
        <span className="h-px flex-1 bg-border" aria-hidden />
        {aside}
      </div>
      {hint && <p className="mt-1 text-xs leading-5 font-medium text-ink-muted">{hint}</p>}
    </div>
  );
}

export function FormPane({ values: v, update, errors, titleAuto, issuerAuto, savedDocument, onRemoveDocument }: FormPaneProps) {
  const t = useT(messages);
  const locale = useLocale();
  const reduce = useReducedMotion();
  const today = todayIso();
  const [moreRelations, setMoreRelations] = useState(OTHERS.includes(v.relationship as (typeof OTHERS)[number]));
  const [moreOpen, setMoreOpen] = useState(false);

  const error = (key: keyof TravellerValues): string | undefined => {
    const code = errors[key];
    if (!code) return undefined;
    if (code === 'required') return t.errors.required[key as keyof typeof t.errors.required];
    return t.errors[code];
  };

  const chipValue: RelationChip | '' = PRIMARY.includes(v.relationship as (typeof PRIMARY)[number])
    ? (v.relationship as RelationChip)
    : moreRelations || v.relationship
      ? 'MORE'
      : '';

  const validity = passportValidity(v.expiresOn);
  const isPassport = v.documentType === 'PASSPORT';
  const ff = v.frequentFlyer[0] ?? { airlineIata: '', number: '' };
  const setFf = (patch: Partial<typeof ff>) => {
    const next = { ...ff, ...patch };
    update({ frequentFlyer: next.airlineIata || next.number ? [next] : [] });
  };

  const ageBadge = (date: Date) => {
    const c = ageCategory(date.toISOString().slice(0, 10));
    return c ? <span className="rounded-full bg-info-soft px-2 py-0.5 text-2xs font-bold text-info-ink">{t.age[c]}</span> : null;
  };

  const code = (text: string) => (
    <span dir="ltr" className="rounded-md bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
      {text}
    </span>
  );

  const reveal = {
    initial: reduce ? { opacity: 0 } : { opacity: 0, height: 0 },
    animate: reduce ? { opacity: 1 } : { opacity: 1, height: 'auto' },
    exit: reduce ? { opacity: 0 } : { opacity: 0, height: 0 },
    transition: { duration: reduce ? 0.01 : 0.22, ease: [0.2, 0.8, 0.2, 1] as const },
  };

  return (
    <div className="space-y-6 px-4 py-5 sm:px-6 sm:py-6">
      <MrzLane onFill={(patch) => update(patch)} />

      {/* Who: one compact row of chips; "Other…" opens a short list under it. */}
      <Slot field="relationship" className="space-y-3">
        <ChoiceChips<RelationChip>
          label={t.relationship}
          optional
          variant="wrap"
          value={chipValue}
          onChange={(c) => {
            if (c === 'MORE') {
              setMoreRelations(true);
              if (PRIMARY.includes(v.relationship as (typeof PRIMARY)[number])) update({ relationship: '' });
            } else {
              setMoreRelations(false);
              update({ relationship: c });
            }
          }}
          choices={[...PRIMARY, 'MORE' as const].map((r) => ({ value: r, label: t.relations[r] }))}
        />
        <AnimatePresence initial={false}>
          {chipValue === 'MORE' && (
            <motion.div {...reveal} className="overflow-hidden sm:max-w-[calc(50%-0.5rem)]">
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
      </Slot>

      <section>
        <GroupTitle title={t.sections.identity} hint={t.nameHint} />
        <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
          <Slot field="givenName">
            <TextField
              label={t.givenName}
              value={v.givenName}
              onChange={(givenName) => update({ givenName })}
              mode="passport-name"
              icon={User}
              max={50}
              placeholder="OMAR KHALED"
              autoComplete="given-name"
              error={error('givenName')}
            />
          </Slot>
          <Slot field="familyName">
            <TextField
              label={t.familyName}
              value={v.familyName}
              onChange={(familyName) => update({ familyName })}
              mode="passport-name"
              icon={User}
              max={50}
              placeholder="HASSAN"
              autoComplete="family-name"
              error={error('familyName')}
            />
          </Slot>
          <Slot field="dateOfBirth">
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
          <Slot field="gender">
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
          <Slot field="title">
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
          <Slot field="nationality">
            <CountrySelect
              label={t.nationality}
              value={v.nationality}
              onChange={(nationality) => update({ nationality })}
              use="nationality"
              optional
              suggested={[PROFILE_COUNTRIES.nationality, PROFILE_COUNTRIES.residence]}
            />
          </Slot>
        </div>
      </section>

      {/* The document as its own group on a quiet surface. */}
      <section className="rounded-2xl border border-border bg-surface-2/60 p-4 sm:p-5">
        <GroupTitle title={t.sections.document} hint={t.sections.documentHint} />
        {savedDocument && (
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card py-1 ps-3 pe-1">
            <ShieldCheck className="size-4 shrink-0 text-success-ink" aria-hidden />
            <p className="min-w-0 flex-1 text-sm font-semibold text-ink">
              {fill(t.savedDocument, { last: '' })}
              <bdi dir="ltr" className="font-mono tracking-widest">
                {v.documentNumber.slice(-4)}
              </bdi>
            </p>
            <button
              type="button"
              onClick={onRemoveDocument}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-danger-ink transition-colors outline-none hover:bg-danger-soft focus-visible:ring-2 focus-visible:ring-danger/40"
            >
              <Trash2 className="size-4" aria-hidden />
              {t.removeDocument}
            </button>
          </div>
        )}
        <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
          <Slot field="documentType">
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
          <Slot field="documentNumber">
            <TextField
              label={isPassport ? t.passportNumber : t.idNumber}
              value={v.documentNumber}
              onChange={(documentNumber) => update({ documentNumber })}
              mode="document-number"
              icon={FileText}
              max={20}
              placeholder="A12345678"
              autoComplete="off"
              error={error('documentNumber')}
            />
          </Slot>
          <Slot field="issuingCountry">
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
          <Slot field="expiresOn">
            <DateField
              label={t.expiresOn}
              value={v.expiresOn}
              onChange={(expiresOn) => update({ expiresOn })}
              min={today}
              max={addYears(today, 20)}
              startView="years"
              defaultYear={Number(today.slice(0, 4)) + 5}
              error={error('expiresOn')}
            />
          </Slot>
          <AnimatePresence initial={false}>
            {validity === 'soon' && (
              <motion.p
                role="status"
                {...reveal}
                className="flex items-start gap-2 overflow-hidden rounded-xl bg-warning-soft px-3 py-2.5 text-xs leading-5 font-semibold text-warning-ink sm:col-span-2"
              >
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                {t.soonWarning}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="rounded-2xl border border-border">
        <button
          type="button"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((o) => !o)}
          className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-start outline-none hover:bg-surface-2/60 focus-visible:ring-2 focus-visible:ring-action/50"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-brand-ink" aria-hidden>
            <Sparkles className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-sm leading-5 font-bold text-brand-ink">
              {t.sections.more}
              <span className="rounded-full bg-surface-3 px-2 py-px text-[11px] font-semibold text-ink-muted">{t.optional}</span>
            </span>
            <span className="block truncate text-xs leading-5 font-medium text-ink-muted">{t.sections.moreHint}</span>
          </span>
          <ChevronDown className={cn('size-5 shrink-0 text-ink-muted transition-transform duration-200 motion-reduce:transition-none', moreOpen && 'rotate-180')} aria-hidden />
        </button>
        <AnimatePresence initial={false}>
          {moreOpen && (
            <motion.div {...reveal} className="overflow-hidden">
              <div className="grid grid-cols-1 gap-x-4 gap-y-5 border-t border-border p-4 sm:grid-cols-2">
                <Slot field="nativeGivenName">
                  <TextField label={t.nativeGivenName} value={v.nativeGivenName} onChange={(nativeGivenName) => update({ nativeGivenName })} optional dir="rtl" lang="ar" max={50} />
                </Slot>
                <Slot field="nativeFamilyName">
                  <TextField label={t.nativeFamilyName} value={v.nativeFamilyName} onChange={(nativeFamilyName) => update({ nativeFamilyName })} optional dir="rtl" lang="ar" max={50} />
                </Slot>
                <p className="-mt-3 text-xs font-medium text-ink-muted sm:col-span-2">{t.nativeHint}</p>
                <Slot field="nickname" className="sm:col-span-2">
                  <TextField label={t.nickname} value={v.nickname} onChange={(nickname) => update({ nickname })} optional icon={Tag} max={30} hint={t.nicknameHint} />
                </Slot>
                <Slot field="frequentFlyer">
                  <Select
                    label={t.airline}
                    value={ff.airlineIata}
                    onChange={(airlineIata) => setFf({ airlineIata })}
                    optional
                    clearable
                    icon={Plane}
                    options={AIRLINES.map((c) => ({ value: c, label: t.airlines[c], trailing: code(c) }))}
                  />
                </Slot>
                <div className="min-w-0">
                  <TextField label={t.ffNumber} value={ff.number} onChange={(number) => setFf({ number })} optional mode="document-number" max={20} disabled={!ff.airlineIata} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}

