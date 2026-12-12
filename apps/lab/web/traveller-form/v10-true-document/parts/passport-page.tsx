import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { Flag, countryName, fill, type TravellerValues } from '../../kit';
import { DOC, messages } from '../i18n';
import { Blank, DocField, Live, MrzLines, Portrait, box, capSize, docDate, maskNumber, mmOf, type FieldKey } from './doc-bits';
import { Guilloche } from './guilloche';
import { buildTd3, iso3, maskInLine } from './mrz';

/** ICAO 9303 Part 4: the TD3 data page is 125 × 88 mm (ratio 1.4205). Every position below is in millimetres. */
export const TD3 = { w: 125, h: 88 } as const;
const mm = mmOf(TD3.w);
const SIZES = { caption: 2.2, value: 3.1 };

interface Props {
  values: TravellerValues;
  active: FieldKey | null;
  onJump: (field: FieldKey) => void;
}

/**
 * The passport data page, printed left to right as the real object whatever the page language: zone I header,
 * zone V portrait on the left, zone II personal data on the right, zone VII machine-readable zone at the foot.
 */
export function PassportPage({ values: v, active, onJump }: Props) {
  const t = useT(messages);
  const locale = useLocale();
  // Printed only once chosen: a nationality never stands in for the issuing country (it can differ for dual nationals).
  const issuer = v.issuingCountry;
  const code = iso3(issuer);
  const initials = `${v.givenName.trim()[0] ?? ''}${v.familyName.trim()[0] ?? ''}`;
  const mrz = buildTd3(v);
  const shownMrz = [mrz[0], active === 'documentNumber' ? mrz[1] : maskInLine(mrz[1], 0, v.documentNumber)];
  const label = (field: string) => fill(t.preview.editField, { field });
  const field = (k: FieldKey, at: [number, number, number, number], caption: { en: string; ar: string }, value: React.ReactNode, liveKey: string) => (
    <DocField mm={mm} at={at} field={k} caption={caption} sizes={SIZES} active={active} onJump={onJump} label={label(locale === 'ar' ? caption.ar : caption.en)}>
      <Live k={liveKey} className="font-mono tracking-[0.06em] uppercase">
        {value}
      </Live>
    </DocField>
  );

  return (
    <div
      dir="ltr"
      data-document="td3"
      className="relative w-full overflow-hidden border border-border-strong bg-card shadow-sm dark:bg-surface-2 [container-type:inline-size]"
      style={{ aspectRatio: `${TD3.w} / ${TD3.h}`, borderRadius: mm(2.5) }}
      role="group"
      aria-label={t.preview.heading}
    >
      <Guilloche className="pointer-events-none absolute inset-0 size-full text-brand-ink opacity-[0.05] dark:opacity-[0.08]" />
      {/* The faint inner frame of the printed area. */}
      <div className="pointer-events-none absolute border border-border" style={{ inset: mm(1.6), borderRadius: mm(1.6) }} aria-hidden />

      {/* Zone I: document and issuing state. */}
      <div className="absolute flex items-center justify-between" style={box(mm, 4, 2.8, 117, 8)}>
        <div className="min-w-0 leading-tight">
          <p className="font-bold tracking-[0.22em] text-brand-ink" style={{ fontSize: `max(11px, ${mm(2.6)})` }}>
            {DOC.passport.en} <span className="tracking-normal text-ink-muted">/ {DOC.passport.ar}</span>
          </p>
          <p className="truncate font-semibold tracking-[0.12em] text-ink-muted uppercase" style={{ fontSize: capSize(mm(2.2)) }}>
            {issuer ? countryName(issuer, 'en') : <Blank w={mm(26)} />}
          </p>
        </div>
        <span
          className={cn('block shrink-0 overflow-hidden rounded-[2px]', issuer ? 'ring-1 ring-border' : 'border border-dashed border-border-strong')}
          style={{ width: mm(7.2), height: mm(4.8) }}
          aria-hidden
        >
          {issuer && <Flag code={issuer} className="block size-full object-cover" />}
        </span>
      </div>

      {/* Zone V: portrait. */}
      <div style={box(mm, 4.2, 13, 32, 41)}>
        <Portrait initials={initials} photoLabel={`${DOC.photo.en} / ${DOC.photo.ar}`} fontMm={2} mm={mm} />
      </div>

      {/* Zone I (right part) + zone II: personal data. */}
      {field('documentType', [40, 12.6, 14, 7.6], DOC.type, 'P', 'P')}
      {field('issuingCountry', [55.5, 12.6, 15, 7.6], DOC.code, code || <span className="text-ink-subtle">{'<<<'}</span>, code)}
      {field(
        'documentNumber',
        [72, 12.6, 49, 7.6],
        DOC.passportNo,
        v.documentNumber ? (active === 'documentNumber' ? v.documentNumber : maskNumber(v.documentNumber)) : <Blank w={mm(24)} />,
        `${active === 'documentNumber'}-${v.documentNumber}`,
      )}
      {field('familyName', [40, 20.6, 81, 7.6], DOC.surname, v.familyName || <Blank w={mm(34)} />, v.familyName)}
      {field('givenName', [40, 28.6, 81, 7.6], DOC.givenNames, v.givenName || <Blank w={mm(44)} />, v.givenName)}
      {field(
        'nationality',
        [40, 36.6, 81, 7.6],
        DOC.nationality,
        v.nationality ? `${countryName(v.nationality, 'en')} · ${iso3(v.nationality) || v.nationality}` : <Blank w={mm(30)} />,
        v.nationality,
      )}
      {field('dateOfBirth', [40, 44.6, 47, 7.6], DOC.dateOfBirth, v.dateOfBirth ? docDate(v.dateOfBirth) : <Blank w={mm(24)} />, v.dateOfBirth)}
      {field('gender', [90, 44.6, 31, 7.6], DOC.sex, v.gender || <Blank w={mm(6)} />, v.gender)}
      {field('expiresOn', [40, 52.6, 81, 7.6], DOC.dateOfExpiry, v.expiresOn ? docDate(v.expiresOn) : <Blank w={mm(24)} />, v.expiresOn)}

      {/* Zone VII: the machine-readable zone, 2 × 44 at 2.54 mm pitch, centred, in the bottom 23.2 mm band. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-dashed border-border" style={{ height: mm(23.2) }} aria-hidden />
      <MrzLines mm={mm} lines={shownMrz} x={(TD3.w - 44 * 2.54) / 2} top={TD3.h - 4.5 - 4.4 * 2 - 2} lineHeight={4.4} gap={2} fontMm={3.25} dim={!v.familyName && !v.givenName} />
    </div>
  );
}
