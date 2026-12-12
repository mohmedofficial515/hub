import { Info, Mars, User, Venus } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useT } from '@lab/i18n';
import { PROFILE_COUNTRIES } from '@lab/mocks/countries';
import { ChoiceChips, CountrySelect, DateField, TITLES, TextField, ageCategory, todayIso, type Gender, type Title, type TravellerValues } from '../../kit';
import { messages } from '../i18n';
import { PassportArt } from './passport-art';
import { AgeBadge } from './summary';

interface StepPersonalProps {
  values: TravellerValues;
  set: <K extends keyof TravellerValues>(key: K, value: TravellerValues[K]) => void;
  onTitle: (title: Title) => void;
  titleSuggested: boolean;
  errorOf: (key: keyof TravellerValues) => string | undefined;
}

export function StepPersonal({ values, set, onTitle, titleSuggested, errorOf }: StepPersonalProps) {
  const t = useT(messages);
  const reduce = useReducedMotion();
  const category = ageCategory(values.dateOfBirth);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface-2 p-3 sm:p-4">
        <PassportArt focus="names" className="w-28 sm:w-36" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-brand-ink">{t.nameHintTitle}</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted sm:text-sm">{t.nameHint}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
        <div data-field="givenName">
          <TextField
            label={t.givenName}
            value={values.givenName}
            onChange={(v) => set('givenName', v)}
            mode="passport-name"
            icon={User}
            max={50}
            placeholder="OMAR KHALED"
            autoComplete="off"
            error={errorOf('givenName')}
          />
        </div>
        <div data-field="familyName">
          <TextField
            label={t.familyName}
            value={values.familyName}
            onChange={(v) => set('familyName', v)}
            mode="passport-name"
            icon={User}
            max={50}
            placeholder="HASSAN"
            autoComplete="off"
            error={errorOf('familyName')}
          />
        </div>

        <div data-field="dateOfBirth">
          <DateField
            label={t.birth}
            value={values.dateOfBirth}
            onChange={(v) => set('dateOfBirth', v)}
            max={todayIso()}
            min="1900-01-01"
            startView="years"
            defaultYear={1990}
            hint={t.birthHint}
            error={errorOf('dateOfBirth')}
            describe={(d) => <AgeBadge category={ageCategory(d.toISOString().slice(0, 10))} />}
          />
        </div>
        <div data-field="gender">
          <ChoiceChips<Gender>
            label={t.gender}
            value={values.gender}
            onChange={(v) => set('gender', v)}
            choices={[
              { value: 'M', label: t.male, icon: Mars },
              { value: 'F', label: t.female, icon: Venus },
            ]}
            error={errorOf('gender')}
          />
        </div>
      </div>

      <AnimatePresence initial={false}>
        {(category === 'CHILD' || category === 'INFANT') && (
          <motion.p
            key="child-note"
            initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <span className="flex items-start gap-2 rounded-xl bg-info-soft px-3 py-2.5 text-xs leading-relaxed font-medium text-info-ink sm:text-sm">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              {t.childNote}
            </span>
          </motion.p>
        )}
      </AnimatePresence>

      <div data-field="title">
        <ChoiceChips<Title>
          label={t.title}
          value={values.title}
          onChange={onTitle}
          variant="wrap"
          choices={TITLES.map((x) => ({ value: x, label: t.titles[x] }))}
          hint={titleSuggested && values.title ? t.titleSuggested : undefined}
        />
      </div>

      <div data-field="nationality">
        <CountrySelect
          label={t.nationality}
          value={values.nationality}
          onChange={(v) => set('nationality', v)}
          use="nationality"
          suggested={[PROFILE_COUNTRIES.nationality, PROFILE_COUNTRIES.residence]}
          hint={t.nationalityHint}
          optional
          clearable
          error={errorOf('nationality')}
        />
      </div>
    </div>
  );
}
