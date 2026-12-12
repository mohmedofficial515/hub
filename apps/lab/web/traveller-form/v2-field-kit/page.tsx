import { useState } from 'react';
import { BadgeCheck, CalendarClock, FileText, Mars, User, Users, Venus } from 'lucide-react';
import { useT } from '@lab/i18n';
import { PROFILE_COUNTRIES } from '@lab/mocks/countries';
import { ChoiceChips, CountrySelect, DateField, Select, TextField, addYears, ageCategory, todayIso } from '../kit';
import { messages } from './i18n';

/** A specimen sheet of the field kit: every control in its states, before any layout uses it. */
export default function Page() {
  const t = useT(messages);
  const [name, setName] = useState('');
  const [doc, setDoc] = useState('');
  const [birth, setBirth] = useState('');
  const [expiry, setExpiry] = useState('2026-12-20');
  const [gender, setGender] = useState<'M' | 'F' | ''>('');
  const [relation, setRelation] = useState('');
  const [nationality, setNationality] = useState('');
  const [issuer, setIssuer] = useState('EG');
  const [phone, setPhone] = useState('');
  const [time, setTime] = useState('');
  const today = todayIso();

  const category = (d: Date) => {
    const c = ageCategory(d.toISOString().slice(0, 10));
    return c ? <span className="rounded-full bg-info-soft px-2 py-0.5 text-[11px] font-bold text-info-ink">{t.age[c]}</span> : null;
  };

  return (
    <main className="min-h-dvh bg-surface-2 px-4 py-10 text-ink">
      <div className="mx-auto max-w-4xl space-y-8">
        <header>
          <h1 className="text-2xl font-bold text-brand-ink">{t.title}</h1>
          <p className="mt-1 text-sm text-ink-muted">{t.subtitle}</p>
        </header>

        <Section title={t.sections.text}>
          <TextField label={t.givenName} value={name} onChange={setName} mode="passport-name" icon={User} max={50} hint={t.givenNameHint} placeholder="AHMED" />
          <TextField label={t.docNumber} value={doc} onChange={setDoc} mode="document-number" icon={FileText} placeholder="A12345678" />
          <TextField label={t.errorExample} value="محمد" onChange={() => {}} icon={User} error={t.errorText} />
          <TextField label={t.disabledExample} value="GOTEAV" onChange={() => {}} disabled icon={User} />
        </Section>

        <Section title={t.sections.date}>
          <DateField label={t.birth} value={birth} onChange={setBirth} max={today} min="1900-01-01" startView="years" defaultYear={1990} describe={category} />
          <DateField
            label={t.expiry}
            value={expiry}
            onChange={setExpiry}
            min={today}
            max={addYears(today, 20)}
            hint={t.expiryHint}
          />
        </Section>

        <Section title={t.sections.select}>
          <ChoiceChips
            label={t.gender}
            value={gender}
            onChange={setGender}
            choices={[
              { value: 'M', label: t.male, icon: Mars },
              { value: 'F', label: t.female, icon: Venus },
            ]}
          />
          <Select
            label={t.relation}
            value={relation}
            onChange={setRelation}
            icon={Users}
            clearable
            options={t.relations.map((r) => ({ value: r.value, label: r.label, description: r.description }))}
            hint={t.relationHint}
          />
          <Select
            label={t.timeLabel}
            value={time}
            onChange={setTime}
            icon={CalendarClock}
            options={t.times.map((x, i) => ({ value: String(i), label: x, group: i < 2 ? t.morning : t.evening }))}
          />
          <Select
            label={t.statusLabel}
            value=""
            onChange={() => {}}
            icon={BadgeCheck}
            error={t.statusError}
            options={[{ value: 'a', label: 'A' }]}
          />
        </Section>

        <Section title={t.sections.country}>
          <CountrySelect
            label={t.nationality}
            value={nationality}
            onChange={setNationality}
            use="nationality"
            suggested={[PROFILE_COUNTRIES.nationality, PROFILE_COUNTRIES.residence]}
            hint={t.nationalityHint}
          />
          <CountrySelect label={t.issuer} value={issuer} onChange={setIssuer} use="document" suggested={nationality ? [nationality] : []} />
          <CountrySelect label={t.phoneCountry} value={phone} onChange={setPhone} use="phone" optional clearable />
          <CountrySelect label={t.offExample} value="RU" onChange={() => {}} use="nationality" hint={t.offHint} />
        </Section>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-xs">
      <h2 className="mb-5 text-sm font-bold tracking-wide text-ink-muted uppercase">{title}</h2>
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">{children}</div>
    </section>
  );
}
