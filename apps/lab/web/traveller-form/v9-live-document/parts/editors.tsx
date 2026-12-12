import { useCallback, type ReactNode } from 'react';
import { BookUser, IdCard, Mars, Tag, UserRound, Venus } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { PROFILE_COUNTRIES } from '@lab/mocks/countries';
import {
  CountrySelect,
  DateField,
  Flag,
  RELATIONSHIPS,
  Select,
  TITLES,
  TextField,
  addYears,
  ageCategory,
  countryName,
  fill,
  passportValidity,
  todayIso,
  type Appearance,
  type Errors,
  type Relationship,
  type SelectOption,
  type Title,
  type TravellerValues,
} from '../../kit';
import { DOC, PLACEHOLDER, messages } from '../i18n';
import { Chip, docDate, type ZoneKey } from './doc-bits';
import { iso3 } from './mrz';
import { MrzPasteField } from './mrz-band';

export interface EditorDeps {
  values: TravellerValues;
  update: (patch: Partial<TravellerValues>, source?: 'title' | 'issuer') => void;
  errors: Errors;
  titleAuto: boolean;
  issuerAuto: boolean;
  onMrzFill: (patch: Partial<TravellerValues>, fields: string[]) => void;
}

/** Which caption of `DOC` names a zone; the passport says "Passport No.", the card "Document No.". */
export function captionOf(
  key: Exclude<ZoneKey, 'mrz'>,
  kind: TravellerValues['documentType'],
): keyof typeof DOC {
  if (key === 'documentNumber') return kind === 'PASSPORT' ? 'passportNo' : 'documentNo';
  return key;
}

const flagClass = 'h-[0.72em] w-[1.08em] shrink-0 rounded-[2px] object-cover ring-1 ring-border';

/**
 * One place that knows how to edit each zone. The same kit control is drawn in two appearances: `document`
 * (inline on the page, Latin captions) and `field` (the phone's bottom-sheet editor, page-language labels).
 */
export function useEditors({ values: v, update, errors, titleAuto, issuerAuto, onMrzFill }: EditorDeps) {
  const t = useT(messages);
  const locale = useLocale();
  const today = todayIso();
  const isPassport = v.documentType === 'PASSPORT';

  const errorFor = useCallback(
    (key: keyof TravellerValues, appearance: Appearance): string | undefined => {
      const code = errors[key];
      if (!code) return undefined;
      const set = appearance === 'document' ? t.errors.short : t.errors.long;
      return code === 'required' ? set[key as keyof typeof set] : set[code];
    },
    [errors, t],
  );

  const ageChip = (iso: string) => {
    const c = ageCategory(iso);
    return c ? <Chip tone="info">{t.age[c]}</Chip> : null;
  };
  const validityChip = (iso: string) => {
    const s = passportValidity(iso);
    return s ? (
      <Chip tone={s === 'ok' ? 'success' : s === 'soon' ? 'warning' : 'danger'}>{t.validity[s]}</Chip>
    ) : null;
  };

  const editor = (key: ZoneKey, appearance: Appearance): ReactNode => {
    const doc = appearance === 'document';
    if (key === 'mrz') return <MrzPasteField idCard={!isPassport} onFill={onMrzFill} />;
    const c = DOC[captionOf(key, v.documentType)];
    const label = doc ? `${c.en} / ${c.ar}` : locale === 'ar' ? c.ar : c.en;
    const common = { appearance, label } as const;

    switch (key) {
      case 'documentType':
        return (
          <Select
            {...common}
            value={v.documentType}
            onChange={(documentType) =>
              update({ documentType: documentType as TravellerValues['documentType'] })
            }
            searchable={false}
            options={(['PASSPORT', 'NATIONAL_ID'] as const).map((d) => ({
              value: d,
              label: t.docTypes[d].label,
              description: t.docTypes[d].description,
              leading:
                d === 'PASSPORT' ? (
                  <BookUser className="size-4 shrink-0 text-ink-muted" aria-hidden />
                ) : (
                  <IdCard className="size-4 shrink-0 text-ink-muted" aria-hidden />
                ),
            }))}
            renderValue={(o) => (
              <span className="truncate">{doc ? (o.value === 'PASSPORT' ? 'P' : 'ID') : o.label}</span>
            )}
          />
        );
      case 'issuingCountry':
        return (
          <>
          <CountrySelect
            {...common}
            value={v.issuingCountry}
            onChange={(issuingCountry) => update({ issuingCountry }, 'issuer')}
            use="document"
            placeholder={doc ? PLACEHOLDER.code : undefined}
            suggested={
              v.nationality ? [v.nationality, PROFILE_COUNTRIES.residence] : [PROFILE_COUNTRIES.nationality]
            }
            hint={issuerAuto && v.issuingCountry ? t.hints.issuer : undefined}
            error={errorFor('issuingCountry', appearance)}
            renderValue={doc ? (o: SelectOption) => countryValue(o.value, false) : undefined}
          />
          {!v.issuingCountry && v.nationality && <IssuerSuggestion code={v.nationality} doc={doc} onUse={() => update({ issuingCountry: v.nationality }, 'issuer')} />}
          </>
        );
      case 'nationality':
        return (
          <CountrySelect
            {...common}
            value={v.nationality}
            onChange={(nationality) => update({ nationality })}
            use="nationality"
            optional={!doc}
            clearable={!doc}
            placeholder={doc ? PLACEHOLDER.country : undefined}
            hint={t.hints.nationality}
            suggested={[PROFILE_COUNTRIES.nationality, PROFILE_COUNTRIES.residence]}
            renderValue={doc ? (o: SelectOption) => countryValue(o.value, true) : undefined}
          />
        );
      case 'documentNumber':
        return (
          <TextField
            {...common}
            value={v.documentNumber}
            onChange={(documentNumber) => update({ documentNumber })}
            mode="document-number"
            max={20}
            placeholder={PLACEHOLDER.documentNumber}
            autoComplete="off"
            hint={t.hints.number}
            error={errorFor('documentNumber', appearance)}
          />
        );
      case 'familyName':
      case 'givenName':
        return (
          <TextField
            {...common}
            value={v[key]}
            onChange={(text) => update({ [key]: text })}
            mode="passport-name"
            max={50}
            placeholder={doc ? PLACEHOLDER[key] : key === 'givenName' ? 'OMAR KHALED' : 'HASSAN'}
            autoComplete={key === 'givenName' ? 'given-name' : 'family-name'}
            hint={t.hints.name}
            error={errorFor(key, appearance)}
          />
        );
      case 'title':
        return (
          <Select
            {...common}
            value={v.title}
            onChange={(title) => update({ title: title as Title }, 'title')}
            icon={Tag}
            searchable={false}
            placeholder={doc ? PLACEHOLDER.title : undefined}
            options={TITLES.map((x) => ({
              value: x,
              // Owner: the local word with the printed code, e.g. "السيدة (MRS)".
              label: locale === 'ar' ? `${t.titles[x].label} (${x})` : t.titles[x].label,
              description: t.titles[x].description,
            }))}
            // A title filled from gender and age is a suggestion until the customer picks one (even the same one).
            renderValue={
              doc
                ? (o) => (
                    <span className="flex min-w-0 items-center gap-[0.35em]">
                      <span className="truncate">{o.value}</span>
                      {titleAuto && <Chip tone="info">{t.suggested}</Chip>}
                    </span>
                  )
                : undefined
            }
            hint={titleAuto && v.title ? t.hints.title : undefined}
          />
        );
      case 'gender':
        return (
          <Select
            {...common}
            value={v.gender}
            onChange={(gender) => update({ gender: gender as TravellerValues['gender'] })}
            searchable={false}
            placeholder={doc ? PLACEHOLDER.gender : undefined}
            options={[
              {
                value: 'M',
                label: t.male,
                leading: <Mars className="size-4 shrink-0 text-ink-muted" aria-hidden />,
                trailing: code('M'),
              },
              {
                value: 'F',
                label: t.female,
                leading: <Venus className="size-4 shrink-0 text-ink-muted" aria-hidden />,
                trailing: code('F'),
              },
            ]}
            renderValue={doc ? (o) => <span className="truncate">{o.value}</span> : undefined}
            error={errorFor('gender', appearance)}
          />
        );
      case 'dateOfBirth':
        return (
          <DateField
            {...common}
            value={v.dateOfBirth}
            onChange={(dateOfBirth) => update({ dateOfBirth })}
            min="1900-01-01"
            max={today}
            startView="years"
            defaultYear={1990}
            placeholder={doc ? PLACEHOLDER.date : undefined}
            formatValue={doc ? docDate : undefined}
            describe={(d) => ageChip(d.toISOString().slice(0, 10))}
            error={errorFor('dateOfBirth', appearance)}
          />
        );
      case 'expiresOn':
        return (
          <DateField
            {...common}
            value={v.expiresOn}
            onChange={(expiresOn) => update({ expiresOn })}
            min={today}
            max={addYears(today, 20)}
            startView="years"
            defaultYear={Number(today.slice(0, 4)) + 5}
            placeholder={doc ? PLACEHOLDER.date : undefined}
            formatValue={doc ? docDate : undefined}
            describe={(d) => validityChip(d.toISOString().slice(0, 10))}
            hint={passportValidity(v.expiresOn) === 'soon' ? t.hints.soon : undefined}
            error={errorFor('expiresOn', appearance)}
          />
        );
      case 'relationship':
        return (
          <Select
            {...common}
            value={v.relationship}
            onChange={(r) => update({ relationship: r as Relationship })}
            icon={UserRound}
            searchable={false}
            optional={!doc}
            clearable
            placeholder={doc ? PLACEHOLDER.relationship : undefined}
            hint={t.hints.relationship}
            options={RELATIONSHIPS.map((r) => ({ value: r, label: t.relations[r], trailing: code(r) }))}
            renderValue={doc ? (o) => <span className="truncate">{o.value}</span> : undefined}
          />
        );
    }
  };

  /** The same values as plain print, for the phone map. */
  const display = (key: ZoneKey): ReactNode => {
    const blank = <span className="font-normal text-ink-muted">{' '}</span>;
    switch (key) {
      case 'documentType':
        return isPassport ? 'P' : 'ID';
      case 'issuingCountry':
        return v.issuingCountry ? countryValue(v.issuingCountry, false) : blank;
      case 'nationality':
        return v.nationality ? countryValue(v.nationality, true) : blank;
      case 'dateOfBirth':
        return v.dateOfBirth ? (
          <span className="inline-flex items-center gap-[0.3em]">
            {docDate(v.dateOfBirth)} {ageChip(v.dateOfBirth)}
          </span>
        ) : (
          blank
        );
      case 'expiresOn':
        return v.expiresOn ? (
          <span className="inline-flex items-center gap-[0.3em]">
            {docDate(v.expiresOn)} {validityChip(v.expiresOn)}
          </span>
        ) : (
          blank
        );
      case 'mrz':
        return null;
      default:
        return v[key] || blank;
    }
  };

  const invalid = (key: ZoneKey) => key !== 'mrz' && Boolean(errors[key as keyof TravellerValues]);

  /** The value as words, for the phone rows and their screen-reader names ('' when empty). */
  const text = (key: ZoneKey): string => {
    switch (key) {
      case 'documentType':
        return t.docTypes[v.documentType].label;
      case 'issuingCountry':
      case 'nationality':
        return v[key] ? `${countryName(v[key], locale)} (${iso3(v[key]) || v[key]})` : '';
      case 'dateOfBirth':
      case 'expiresOn':
        return v[key] ? docDate(v[key]) : '';
      case 'title':
        return v.title ? (locale === 'ar' ? `${t.titles[v.title].label} (${v.title})` : t.titles[v.title].label) : '';
      case 'gender':
        return v.gender ? (v.gender === 'M' ? t.male : t.female) : '';
      case 'relationship':
        return v.relationship ? t.relations[v.relationship] : '';
      case 'mrz':
        return '';
      default:
        return v[key];
    }
  };

  /** The note a date carries (age category, validity), for the phone rows. */
  const note = (key: ZoneKey): ReactNode =>
    key === 'dateOfBirth' && v.dateOfBirth ? ageChip(v.dateOfBirth) : key === 'expiresOn' && v.expiresOn ? validityChip(v.expiresOn) : null;

  /** A value the page filled for the customer and not yet confirmed (the title from gender and age). */
  const suggested = (key: ZoneKey) => key === 'title' && titleAuto && Boolean(v.title);

  return { editor, display, invalid, errorFor, text, note, suggested };
}

/**
 * The nationality offered for the empty issuing state, as one explicit tap ("Use EGY"): never printed as if chosen.
 * On the document it sits on the empty value line; in the phone editor it is a button under the list.
 */
function IssuerSuggestion({ code: iso, doc, onUse }: { code: string; doc: boolean; onUse: () => void }) {
  const t = useT(messages);
  const locale = useLocale();
  const three = iso3(iso) || iso;
  const label = fill(t.suggest.label, { country: countryName(iso, locale) });
  return (
    <button
      type="button"
      onClick={onUse}
      aria-label={label}
      title={label}
      className={
        doc
          ? "absolute end-[1.5em] bottom-[0.2em] z-10 inline-flex cursor-pointer items-center gap-[0.3em] rounded-full border border-dashed border-action bg-card px-[0.5em] font-sans text-[0.6em] leading-[1.8] font-bold text-brand-ink outline-none before:absolute before:-inset-y-[max(0.5rem,calc((2.75rem-1.8em)/2))] before:inset-x-0 before:content-[''] hover:bg-action-soft focus-visible:ring-2 focus-visible:ring-action dark:bg-surface-2"
          : 'mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-action px-3 text-sm font-semibold text-brand-ink outline-none hover:bg-action-soft focus-visible:ring-2 focus-visible:ring-action/50'
      }
    >
      <Flag code={iso} className={doc ? 'h-[1em] w-[1.5em] rounded-[2px] object-cover' : 'h-4 w-6 rounded-[3px] object-cover'} />
      {fill(t.suggest.use, { code: doc ? `${three}?` : `${countryName(iso, locale)} (${three})` })}
    </button>
  );
}

function code(text: string) {
  return (
    <span
      dir="ltr"
      className="rounded-md bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted"
    >
      {text}
    </span>
  );
}

/** Flag + ISO 3166 alpha-3 code (the MRZ form), with the English name when the zone is wide. */
export function countryValue(isoCode: string, withName: boolean) {
  const three = iso3(isoCode) || isoCode;
  return (
    <span className="flex min-w-0 items-center gap-[0.35em]">
      <Flag code={isoCode} className={flagClass} />
      <span className="truncate">{withName ? `${countryName(isoCode, 'en')} · ${three}` : three}</span>
    </span>
  );
}
