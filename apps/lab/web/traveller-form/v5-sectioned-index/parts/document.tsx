import { BookUser, FileText, IdCard, RotateCcw } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import {
  ChoiceChips,
  CountrySelect,
  DateField,
  Flag,
  TextField,
  addYears,
  countryName,
  passportValidity,
  todayIso,
  type Errors,
  type TravellerValues,
} from '../../kit';
import type { Messages } from '../i18n';
import { Flash } from './section-card';

export type DocMode = 'none' | 'saved' | 'editing' | 'removed';

interface DocumentProps {
  t: Messages;
  values: TravellerValues;
  set: <K extends keyof TravellerValues>(key: K, value: TravellerValues[K]) => void;
  errors: Errors;
  errorText: (key: keyof TravellerValues) => string | undefined;
  flash: Set<string>;
  mode: DocMode;
  /** The document as saved (edit mode), for the saved row and for undo. */
  saved: Pick<TravellerValues, 'documentType' | 'documentNumber' | 'issuingCountry' | 'expiresOn'> | null;
  onReplace: () => void;
  onRemove: () => void;
  onUndo: () => void;
}

export function ValidityChip({ t, expiresOn }: { t: Messages; expiresOn: string }) {
  const v = passportValidity(expiresOn);
  if (!v) return null;
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap',
        v === 'ok' && 'bg-success-soft text-success-ink',
        v === 'soon' && 'bg-warning-soft text-warning-ink',
        v === 'expired' && 'bg-danger-soft text-danger-ink',
      )}
    >
      {t.validity[v]}
    </span>
  );
}

/** Travel document: type, number, issuer, expiry; in edit mode the saved document shows as a row first. */
export function DocumentFields({ t, values, set, errorText, flash, mode, saved, onReplace, onRemove, onUndo }: DocumentProps) {
  const locale = useLocale();
  const today = todayIso();
  const dateFmt = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  if (mode === 'saved' && saved) {
    const last4 = saved.documentNumber.slice(-4);
    const validity = passportValidity(saved.expiresOn);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-border bg-surface-2 p-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-background text-ink-muted ring-1 ring-border" aria-hidden>
            {saved.documentType === 'PASSPORT' ? <BookUser className="size-5" /> : <IdCard className="size-5" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink">
              <span>{saved.documentType === 'PASSPORT' ? t.passport : t.nationalId}</span>
              <span dir="ltr" className="font-mono tracking-wider text-ink-muted">
                •••• {last4}
              </span>
              <ValidityChip t={t} expiresOn={saved.expiresOn} />
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-muted">
              <Flag code={saved.issuingCountry} className="h-3 w-[18px] shrink-0 rounded-[2px] object-cover" />
              {countryName(saved.issuingCountry, locale)} · {t.expires(dateFmt.format(new Date(`${saved.expiresOn}T00:00:00Z`)))}
            </p>
          </div>
          <div className="flex shrink-0 gap-1.5 max-sm:w-full max-sm:justify-end">
            <button
              type="button"
              onClick={onReplace}
              className="inline-flex h-11 cursor-pointer items-center rounded-lg bg-background px-3.5 text-sm font-bold text-action-ink ring-1 ring-border outline-none hover:bg-action-soft focus-visible:ring-2 focus-visible:ring-action/60"
            >
              {t.replace}
            </button>
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex h-11 cursor-pointer items-center rounded-lg px-3.5 text-sm font-bold text-danger-ink outline-none hover:bg-danger-soft focus-visible:ring-2 focus-visible:ring-danger/50"
            >
              {t.remove}
            </button>
          </div>
        </div>
        {validity === 'soon' && <p className="px-0.5 text-xs font-medium text-warning-ink">{t.soonNote}</p>}
      </div>
    );
  }

  if (mode === 'removed') {
    return (
      <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border-strong p-3.5">
        <p className="text-sm font-medium text-ink-muted">{t.removedDoc}</p>
        <button
          type="button"
          onClick={onUndo}
          className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-bold text-action-ink outline-none hover:bg-action-soft focus-visible:ring-2 focus-visible:ring-action/60"
        >
          <RotateCcw className="size-4" aria-hidden />
          {t.undo}
        </button>
      </div>
    );
  }

  const validity = passportValidity(values.expiresOn);
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
      <Flash on={flash.has('documentType')} field="documentType" className="sm:col-span-2">
        <ChoiceChips
          label={t.docType}
          value={values.documentType}
          onChange={(v) => set('documentType', v)}
          choices={[
            { value: 'PASSPORT', label: t.passport, icon: BookUser },
            { value: 'NATIONAL_ID', label: t.nationalId, icon: IdCard },
          ]}
        />
      </Flash>
      <Flash on={flash.has('documentNumber')} field="documentNumber">
        <TextField
          label={t.docNumber[values.documentType]}
          value={values.documentNumber}
          onChange={(v) => set('documentNumber', v)}
          mode="document-number"
          icon={FileText}
          max={20}
          placeholder="A12345678"
          hint={t.docNumberHint}
          error={errorText('documentNumber')}
        />
      </Flash>
      <Flash on={flash.has('issuingCountry')} field="issuingCountry">
        <CountrySelect
          label={t.issuer}
          value={values.issuingCountry}
          onChange={(v) => set('issuingCountry', v)}
          use="document"
          suggested={values.nationality ? [values.nationality] : []}
          hint={values.nationality && values.issuingCountry === values.nationality ? t.issuerHint : undefined}
          error={errorText('issuingCountry')}
        />
      </Flash>
      <Flash on={flash.has('expiresOn')} field="expiresOn" className="sm:col-span-2">
        <DateField
          label={t.expiry}
          value={values.expiresOn}
          onChange={(v) => set('expiresOn', v)}
          min={today}
          max={addYears(today, 20)}
          describe={(d) => <ValidityChip t={t} expiresOn={d.toISOString().slice(0, 10)} />}
          error={errorText('expiresOn')}
        />
        {validity === 'soon' && (
          <p className="mt-2 rounded-lg bg-warning-soft px-3 py-2 text-xs leading-relaxed font-semibold text-warning-ink">{t.soonNote}</p>
        )}
      </Flash>
    </div>
  );
}
