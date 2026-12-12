import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck, FileText, PencilLine, Plus, Sparkles, TriangleAlert } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { Flag, ageCategory, countryName, fill, passportValidity, type AgeCategory, type TravellerValues } from '../../kit';
import { messages } from '../i18n';
import { FF_AIRLINES, documentStarted, withDefaults, type StepId } from './model';

export function AgeBadge({ category }: { category: AgeCategory | null }) {
  const t = useT(messages);
  if (!category) return null;
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap',
        category === 'ADULT' ? 'bg-surface-3 text-ink' : 'bg-info-soft text-info-ink',
      )}
    >
      {t.age[category]}
    </span>
  );
}

export function ValidityChip({ validity }: { validity: 'ok' | 'soon' | 'expired' | null }) {
  const t = useT(messages);
  if (!validity) return null;
  const Icon = validity === 'ok' ? CircleCheck : validity === 'soon' ? TriangleAlert : CircleAlert;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] leading-snug font-bold',
        validity === 'ok' && 'bg-success-soft text-success-ink',
        validity === 'soon' && 'bg-warning-soft text-warning-ink',
        validity === 'expired' && 'bg-danger-soft text-danger-ink',
      )}
    >
      <Icon className="size-3 shrink-0" aria-hidden />
      {t.validity[validity]}
    </span>
  );
}

export function useFormatDate() {
  const locale = useLocale();
  return (iso: string) =>
    iso
      ? new Intl.DateTimeFormat(`${locale}-u-nu-latn`, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
          new Date(`${iso}T00:00:00Z`),
        )
      : '';
}

interface SummaryProps {
  values: TravellerValues;
  /** Fields the passport lines filled, for the banner on top (empty when typed by hand). */
  filled: readonly string[];
  onEdit: (step: StepId) => void;
}

/** Every fact once, grouped by the step that asks for it, each group with an "Edit" that reopens that step. */
export function Summary({ values: raw, filled, onEdit }: SummaryProps) {
  const t = useT(messages);
  const locale = useLocale();
  const date = useFormatDate();
  const v = withDefaults(raw);
  const category = ageCategory(v.dateOfBirth);
  const hasDoc = documentStarted(v);
  const extras = v.nativeGivenName || v.nativeFamilyName || v.nickname || v.frequentFlyer.length > 0;
  const ticketName = [v.title, v.givenName, v.familyName].filter(Boolean).join(' ');
  const initials = `${v.givenName[0] ?? ''}${v.familyName[0] ?? ''}`;
  const country = (code: string) =>
    code ? (
      <span className="inline-flex items-center gap-2">
        <Flag code={code} />
        {countryName(code, locale)}
      </span>
    ) : (
      t.notSet
    );
  const airline = v.frequentFlyer[0] && FF_AIRLINES.find((a) => a.iata === v.frequentFlyer[0].airlineIata);

  return (
    <div className="flex flex-col gap-4">
      {filled.length > 0 && (
        <div role="status" className="rounded-2xl bg-info-soft p-4 text-info-ink">
          <p className="flex items-center gap-2 text-sm font-bold">
            <Sparkles className="size-4 shrink-0" aria-hidden />
            {t.filledTitle}
          </p>
          <p className="mt-1 text-xs font-medium sm:text-sm">{t.filledBody}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {filled.map((f) => (
              <li key={f} className="rounded-full bg-background px-2.5 py-1 text-xs font-semibold text-ink">
                {t.filled[f] ?? f}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Who: the identity as the airline will print it. */}
      <section className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
        <div className="flex items-start gap-4">
          <span
            dir="ltr"
            aria-hidden
            className="grid size-12 shrink-0 place-items-center rounded-full bg-action-soft text-base font-bold text-action-ink sm:size-14 sm:text-lg"
          >
            {initials || '?'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold tracking-wide text-ink-muted uppercase">{t.ticketName}</p>
            <p dir="ltr" className="mt-0.5 text-base font-bold tracking-wide break-words text-brand-ink sm:text-lg rtl:text-end">
              {ticketName || t.notSet}
            </p>
            {(v.nativeGivenName || v.nativeFamilyName) && (
              <p className="text-sm text-ink-muted">{[v.nativeGivenName, v.nativeFamilyName].filter(Boolean).join(' ')}</p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold',
                  v.relationship ? 'bg-action-soft text-action-ink' : 'bg-danger-soft text-danger-ink',
                )}
              >
                {v.relationship ? t.relationships[v.relationship] : t.noRelationship}
              </span>
              <AgeBadge category={category} />
            </div>
          </div>
          <EditButton label={fill(t.editSection, { section: t.sections.who })} onClick={() => onEdit('who')} />
        </div>
      </section>

      <Group title={t.sections.personal} onEdit={() => onEdit('personal')}>
        <Fact label={t.birth}>{date(v.dateOfBirth) || t.notSet}</Fact>
        <Fact label={t.gender}>{v.gender === 'M' ? t.male : v.gender === 'F' ? t.female : t.notSet}</Fact>
        <Fact label={t.nationality} wide>
          {country(v.nationality)}
        </Fact>
      </Group>

      <Group title={t.sections.document} onEdit={() => onEdit('document')}>
        {hasDoc ? (
          <>
            <Fact label={t.docType}>{v.documentType === 'PASSPORT' ? t.passport : t.nationalId}</Fact>
            <Fact label={t.docNumber}>
              <span dir="ltr" className="font-mono tracking-wider">
                {v.documentNumber || t.notSet}
              </span>
            </Fact>
            <Fact label={t.issuer}>{country(v.issuingCountry)}</Fact>
            <Fact label={t.expiry}>
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {date(v.expiresOn) || t.notSet}
                <ValidityChip validity={passportValidity(v.expiresOn)} />
              </span>
            </Fact>
          </>
        ) : (
          <div className="col-span-full flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm text-ink-muted">
              <FileText className="size-4 shrink-0" aria-hidden />
              {t.noDocument}
            </p>
            <button
              type="button"
              onClick={() => onEdit('document')}
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-border-strong bg-background px-3.5 text-sm font-semibold text-action-ink outline-none hover:bg-action-soft focus-visible:ring-4 focus-visible:ring-action/20"
            >
              <Plus className="size-4" aria-hidden />
              {t.addDocument}
            </button>
          </div>
        )}
      </Group>

      {extras && (
        <Group title={t.sections.more} onEdit={() => onEdit('document')}>
          {v.nickname && <Fact label={t.nickname}>{v.nickname}</Fact>}
          {airline && (
            <Fact label={t.ffNumber}>
              <span className="inline-flex flex-wrap items-center gap-x-2">
                {airline[locale]}
                <span dir="ltr" className="font-mono tracking-wider">
                  {v.frequentFlyer[0].number}
                </span>
              </span>
            </Fact>
          )}
        </Group>
      )}
    </div>
  );
}

function Group({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  const t = useT(messages);
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h4 className="text-sm font-bold text-brand-ink">{title}</h4>
        <EditButton label={fill(t.editSection, { section: title })} onClick={onEdit} />
      </div>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">{children}</dl>
    </section>
  );
}

function Fact({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={cn('min-w-0', wide && 'sm:col-span-2')}>
      <dt className="text-xs font-medium text-ink-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-ink">{children}</dd>
    </div>
  );
}

function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  const t = useT(messages);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="-my-2 -me-2 inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-action-ink outline-none hover:bg-action-soft focus-visible:ring-2 focus-visible:ring-action/50"
    >
      <PencilLine className="size-4" aria-hidden />
      {t.edit}
    </button>
  );
}
