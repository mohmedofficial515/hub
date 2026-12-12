import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookUser, ChevronDown, Hash, IdCard, Plane, Smile, User } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import {
  ChoiceChips,
  CountrySelect,
  DateField,
  Select,
  TextField,
  addYears,
  passportValidity,
  todayIso,
  type DocumentType,
  type TravellerValues,
} from '../../kit';
import { messages } from '../i18n';
import { FF_AIRLINES } from './model';
import { PassportArt } from './passport-art';
import { ValidityChip } from './summary';

interface StepDocumentProps {
  values: TravellerValues;
  set: <K extends keyof TravellerValues>(key: K, value: TravellerValues[K]) => void;
  errorOf: (key: keyof TravellerValues) => string | undefined;
  /** Opens "More" on load (edit mode with extras saved). */
  moreOpen?: boolean;
}

export function StepDocument({ values, set, errorOf, moreOpen = false }: StepDocumentProps) {
  const t = useT(messages);
  const locale = useLocale();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(moreOpen);
  const today = todayIso();
  const ff = values.frequentFlyer[0] ?? { airlineIata: '', number: '' };
  const setFf = (patch: Partial<typeof ff>) => {
    const next = { ...ff, ...patch };
    set('frequentFlyer', next.airlineIata || next.number ? [next] : []);
  };
  // The issuer shows the nationality until the customer picks another one (see `withDefaults`).
  const issuer = values.issuingCountry || values.nationality;

  return (
    <div className="flex flex-col gap-5">
      <div data-field="documentType">
        <ChoiceChips<DocumentType>
          label={t.docType}
          value={values.documentType}
          onChange={(v) => set('documentType', v)}
          choices={[
            { value: 'PASSPORT', label: t.passport, icon: BookUser },
            { value: 'NATIONAL_ID', label: t.nationalId, icon: IdCard },
          ]}
        />
      </div>

      <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface-2 p-3 sm:p-4">
        <PassportArt focus="number" className="w-28 sm:w-36" />
        <p className="min-w-0 text-xs leading-relaxed text-ink-muted sm:text-sm">{t.docArtHint}</p>
      </div>

      <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
        <div data-field="documentNumber">
          <TextField
            label={t.docNumber}
            value={values.documentNumber}
            onChange={(v) => set('documentNumber', v)}
            mode="document-number"
            icon={Hash}
            max={20}
            placeholder="A12345678"
            autoComplete="off"
            hint={t.docNumberHint}
            error={errorOf('documentNumber')}
          />
        </div>
        <div data-field="issuingCountry">
          <CountrySelect
            label={t.issuer}
            value={issuer}
            onChange={(v) => set('issuingCountry', v)}
            use="document"
            suggested={values.nationality ? [values.nationality] : []}
            hint={!values.issuingCountry && values.nationality ? t.issuerHint : undefined}
            error={errorOf('issuingCountry')}
          />
        </div>
        <div data-field="expiresOn" className="sm:col-span-2">
          <DateField
            label={t.expiry}
            value={values.expiresOn}
            onChange={(v) => set('expiresOn', v)}
            min={today}
            max={addYears(today, 20)}
            startView="years"
            defaultYear={Number(today.slice(0, 4)) + 3}
            error={errorOf('expiresOn')}
            describe={(d) => <ValidityChip validity={passportValidity(d.toISOString().slice(0, 10))} />}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="v4-more"
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-2 text-start transition-colors outline-none hover:bg-surface-2 focus-visible:ring-4 focus-visible:ring-action/20"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-brand-ink">{t.more}</span>
            <span className="block truncate text-xs text-ink-muted">{t.moreHint}</span>
          </span>
          <ChevronDown className={cn('size-4 shrink-0 text-ink-muted transition-transform duration-200', open && 'rotate-180')} aria-hidden />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id="v4-more"
              key="more"
              initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 gap-x-4 gap-y-5 border-t border-border p-4 sm:grid-cols-2">
                <TextField
                  label={t.nativeGiven}
                  value={values.nativeGivenName}
                  onChange={(v) => set('nativeGivenName', v)}
                  icon={User}
                  optional
                  dir="auto"
                  max={50}
                />
                <TextField
                  label={t.nativeFamily}
                  value={values.nativeFamilyName}
                  onChange={(v) => set('nativeFamilyName', v)}
                  icon={User}
                  optional
                  dir="auto"
                  max={50}
                />
                <TextField
                  label={t.nickname}
                  value={values.nickname}
                  onChange={(v) => set('nickname', v)}
                  icon={Smile}
                  optional
                  max={30}
                  hint={t.nicknameHint}
                  className="sm:col-span-2"
                />
                <Select
                  label={t.ffAirline}
                  value={ff.airlineIata}
                  onChange={(v) => setFf({ airlineIata: v })}
                  icon={Plane}
                  optional
                  clearable
                  options={FF_AIRLINES.map((a) => ({
                    value: a.iata,
                    label: a[locale],
                    trailing: (
                      <span dir="ltr" className="rounded-md bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
                        {a.iata}
                      </span>
                    ),
                  }))}
                />
                <TextField
                  label={t.ffNumber}
                  value={ff.number}
                  onChange={(v) => setFf({ number: v })}
                  mode="document-number"
                  icon={Hash}
                  optional
                  max={20}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
