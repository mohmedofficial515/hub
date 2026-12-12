import type { ReactNode } from 'react';
import { BadgeCheck, CalendarClock, Zap } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { Flag, type TravellerValues } from '../../kit';
import { DOC, messages } from '../i18n';
import { MrzLines, PITCH, Paper, Portrait, Stamp, StaticZone, Zone, box, mmOf, useDoc } from './doc-bits';
import { countryValue } from './editors';
import { MrzBand, type MrzFill } from './mrz-band';
import { buildTd3, iso3 } from './mrz';

/** ICAO 9303 Part 4: the TD3 data page is 125 × 88 mm (ratio 1.4205). Every position below is in millimetres. */
export const TD3 = { w: 125, h: 88 } as const;
const mm = mmOf(TD3.w);
const V = 3.05; // value size; captions are 0.66 of it
const BAND = 23.2; // zone VII, the machine-readable zone
const MRZ = { rows: 2 as const, fontMm: 3.25, lineHeight: 4.4, gap: 2 };
const MRZ_TOP = TD3.h - 3 - (MRZ.rows * MRZ.lineHeight + MRZ.gap);

/**
 * The issuing state's code and flag, from the chosen issuing state only. Until one is chosen: the MRZ filler
 * `<<<` and an empty dashed flag box, never a guess.
 */
export function IssuerMark({ issuer, mmSize, flag }: { issuer: string; mmSize: (n: number) => string; flag: [number, number] }) {
  return (
    <span className="flex shrink-0 items-center" style={{ gap: mmSize(1.4) }} aria-hidden>
      <span className={issuer ? 'font-mono font-bold tracking-widest text-brand-ink' : 'font-mono font-semibold tracking-widest text-ink-subtle'}>
        {iso3(issuer) || '<<<'}
      </span>
      <span
        className={
          issuer
            ? 'block overflow-hidden rounded-[2px] ring-1 ring-border'
            : 'block rounded-[2px] border border-dashed border-border-strong'
        }
        style={{ width: mmSize(flag[0]), height: mmSize(flag[1]) }}
      >
        {issuer && <Flag code={issuer} className="block size-full object-cover" />}
      </span>
    </span>
  );
}

function Header({ title, right, sub }: { title: { en: string; ar: string }; right?: ReactNode; sub?: ReactNode }) {
  return (
    <div className="absolute flex items-center justify-between gap-[1em]" style={box(mm, 4, 2.8, 117, 8)}>
      <div className="min-w-0 leading-tight">
        <p className="font-bold tracking-[0.22em] text-brand-ink" style={{ fontSize: mm(2.6) }}>
          {title.en} <span className="tracking-normal text-ink-muted">/ {title.ar}</span>
        </p>
        {sub && (
          <p className="truncate font-semibold tracking-[0.1em] text-ink-muted uppercase" style={{ fontSize: mm(2.05) }}>
            {sub}
          </p>
        )}
      </div>
      {right && <span style={{ fontSize: mm(2.4) }}>{right}</span>}
    </div>
  );
}

/**
 * The passport data page, printed left to right as the real object whatever the page language: zone I header,
 * zone V portrait on the left, zone II personal data on the right, zone VII machine-readable zone at the foot.
 * Every printed value is the live control itself. The issuing state appears where a real page has it: the header
 * code, its own zone, the MRZ.
 */
export function PassportFront({ values: v }: { values: TravellerValues }) {
  const doc = useDoc();
  const initials = `${v.givenName.trim()[0] ?? ''}${v.familyName.trim()[0] ?? ''}`;
  const mrz = buildTd3(v);
  return (
    <Paper mm={mm} radius={2.5} inset={1.6} label={doc.pages.passportFront}>
      <Header title={DOC.passport} right={<IssuerMark issuer={v.issuingCountry} mmSize={mm} flag={[7.2, 4.8]} />} />

      {/* Zone V: portrait, with the relationship stamped over its corner. */}
      <div style={box(mm, 4.2, 13, 32, 41)}>
        <Portrait initials={initials} fontMm={2} mm={mm} />
      </div>
      {v.relationship && <Stamp mm={mm} at={[17.5, 46.8, 19, 8.6]} relation={v.relationship} fontMm={2.5} />}

      {/* Zone I (right part) + zone II, in reading order. */}
      <Zone k="documentType" caption="documentType" mm={mm} at={[40, 12.6, 12, 7.6]} size={V} />
      <Zone k="issuingCountry" caption="issuingCountry" mm={mm} at={[54.5, 12.6, 24.5, 7.6]} size={V} />
      <Zone k="documentNumber" caption="passportNo" mm={mm} at={[81, 12.6, 40, 7.6]} size={V} />
      <Zone k="familyName" caption="familyName" mm={mm} at={[40, 20.6, 81, 7.6]} size={V} />
      <Zone k="givenName" caption="givenName" mm={mm} at={[40, 28.6, 60, 7.6]} size={V} />
      <Zone k="title" caption="title" mm={mm} at={[103, 28.6, 18, 7.6]} size={V} />
      <Zone k="nationality" caption="nationality" mm={mm} at={[40, 36.6, 81, 7.6]} size={V} />
      <Zone k="dateOfBirth" caption="dateOfBirth" mm={mm} at={[40, 44.6, 50, 7.6]} size={V} />
      <Zone k="gender" caption="gender" mm={mm} at={[93, 44.6, 28, 7.6]} size={V} />
      <Zone k="expiresOn" caption="expiresOn" mm={mm} at={[40, 52.6, 81, 7.6]} size={V} />

      {/* Zone VII: 2 × 44 at the 2.54 mm pitch, centred, live from the data with ICAO check digits. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-dashed border-border" style={{ height: mm(BAND) }} aria-hidden />
      <MrzLines
        mm={mm}
        lines={mrz}
        x={(TD3.w - 44 * PITCH) / 2}
        top={MRZ_TOP}
        lineHeight={MRZ.lineHeight}
        gap={MRZ.gap}
        fontMm={MRZ.fontMm}
        dim={!v.familyName && !v.givenName}
      />
    </Paper>
  );
}

/**
 * The facing page (observations): what the model holds beyond the data page — the relationship to the account
 * holder, the nationality against the issuing state, why we ask — and the machine-readable band as a paste box
 * sitting exactly where the printed lines are on the front.
 */
export function PassportBack({ values: v, onMrzFill }: { values: TravellerValues; onMrzFill: MrzFill }) {
  const t = useT(messages);
  const doc = useDoc();
  const rtl = useLocale() === 'ar';
  const holder = [v.title, v.givenName, v.familyName].filter(Boolean).join(' ');
  const relation =
    v.nationality && v.issuingCountry
      ? v.nationality === v.issuingCountry
        ? t.back.nationalitySame
        : t.back.nationalityDiffers
      : '';
  const icons = [BadgeCheck, CalendarClock, Zap];
  return (
    <Paper mm={mm} radius={2.5} inset={1.6} label={doc.pages.passportBack}>
      <Header title={DOC.observations} sub={holder ? `${DOC.holder.en}: ${holder}` : undefined} />

      <Zone k="relationship" caption="relationship" mm={mm} at={[4.5, 13.4, 56, 8.6]} size={V} />
      <StaticZone caption="nationality" mm={mm} at={[64.5, 13.4, 56.5, 8.6]} size={V}>
        {v.nationality ? (
          <span className="flex min-w-0 items-center gap-[0.5em]">
            {countryValue(v.nationality, true)}
            {relation && (
              <span dir="auto" className="truncate font-sans text-[0.6em] font-semibold tracking-normal text-ink-muted normal-case">
                {relation}
              </span>
            )}
          </span>
        ) : (
          <span className="font-sans font-medium tracking-normal text-ink-muted normal-case">{t.back.nationalityNone}</span>
        )}
      </StaticZone>

      {/* Why we ask: in the page language, a printed box sized to its words, centred in the free space. */}
      {doc.mode === 'inline' && (
        <div className="absolute flex items-center justify-center" style={box(mm, 4.5, 23.5, 116.5, 39)}>
          <div
            dir={rtl ? 'rtl' : 'ltr'}
            className="w-fit max-w-full rounded-[0.6em] border border-dashed border-border-strong"
            style={{ fontSize: mm(2.6), paddingBlock: mm(3), paddingInline: mm(4.5) }}
          >
            <p className="font-bold text-brand-ink" style={{ fontSize: '1.05em' }}>
              {t.back.why}
            </p>
            <ul className="mt-[0.55em] space-y-[0.5em]">
              {t.back.reasons.map((r, i) => {
                const Icon = icons[i];
                return (
                  <li key={i} className="flex items-start gap-[0.6em] leading-[1.45] font-medium text-ink">
                    <Icon className="mt-[0.2em] size-[1.05em] shrink-0 text-action-ink" aria-hidden />
                    <span>{r}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      <MrzBand mm={mm} docW={TD3.w} height={BAND} rows={MRZ.rows} fontMm={MRZ.fontMm} lineHeight={MRZ.lineHeight} gap={MRZ.gap} onFill={onMrzFill} />
    </Paper>
  );
}
