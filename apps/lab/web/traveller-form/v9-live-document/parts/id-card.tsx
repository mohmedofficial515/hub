import { useLocale, useT } from '@lab/i18n';
import type { TravellerValues } from '../../kit';
import { DOC, messages } from '../i18n';
import { Paper, Portrait, Stamp, StaticZone, Zone, box, mmOf, useDoc } from './doc-bits';
import { countryValue } from './editors';
import { MrzBand, type MrzFill } from './mrz-band';
import { buildTd1 } from './mrz';

/** ICAO 9303 Part 5 / ISO 7810 ID-1: 85.6 × 53.98 mm (ratio 1.586), corner radius 3.18 mm. Positions in mm. */
export const TD1 = { w: 85.6, h: 53.98, r: 3.18 } as const;
const mm = mmOf(TD1.w);
const V = 2.25;
const HEAD = 2.05;

function Title() {
  return (
    <p className="absolute truncate font-bold tracking-[0.2em] text-brand-ink" style={{ ...box(mm, 3.4, 3.4, 45, 4), fontSize: mm(1.95) }}>
      {DOC.idCard.en} <span className="tracking-normal text-ink-muted">/ {DOC.idCard.ar}</span>
    </p>
  );
}

/**
 * The card's face: portrait on the left with the relationship stamp, the data on the right in reading order.
 * The issuing state is its own header zone (and the MRZ on the back), never repeated.
 */
export function IdFront({ values: v }: { values: TravellerValues }) {
  const doc = useDoc();
  const initials = `${v.givenName.trim()[0] ?? ''}${v.familyName.trim()[0] ?? ''}`;
  return (
    <Paper mm={mm} radius={TD1.r} inset={1.2} label={doc.pages.idFront}>
      <Title />
      <Zone k="documentType" caption="documentType" mm={mm} at={[49.5, 2.4, 11.5, 6.6]} size={HEAD} />
      <Zone k="issuingCountry" caption="issuingCountry" mm={mm} at={[63, 2.4, 19.2, 6.6]} size={HEAD} />

      <div style={box(mm, 3.6, 11.4, 22, 28.4)}>
        <Portrait initials={initials} fontMm={1.6} mm={mm} />
      </div>
      {v.relationship && <Stamp mm={mm} at={[10.5, 36.2, 15.5, 6.6]} relation={v.relationship} fontMm={1.9} />}

      <Zone k="familyName" caption="familyName" mm={mm} at={[29, 10.8, 53.2, 6.3]} size={V} />
      <Zone k="givenName" caption="givenName" mm={mm} at={[29, 17.1, 38.5, 6.3]} size={V} />
      <Zone k="title" caption="title" mm={mm} at={[69.5, 17.1, 12.7, 6.3]} size={V} />
      <Zone k="gender" caption="gender" mm={mm} at={[29, 23.4, 13.5, 6.3]} size={V} />
      <Zone k="nationality" caption="nationality" mm={mm} at={[45, 23.4, 37.2, 6.3]} size={V} />
      <Zone k="dateOfBirth" caption="dateOfBirth" mm={mm} at={[29, 29.7, 53.2, 6.3]} size={V} />
      <Zone k="expiresOn" caption="expiresOn" mm={mm} at={[29, 36, 53.2, 6.3]} size={V} />
      <Zone k="documentNumber" caption="documentNo" mm={mm} at={[29, 42.3, 53.2, 6.3]} size={V} />
    </Paper>
  );
}

/** The card's back: the extras the model holds, why we ask, and the 3 × 30 MRZ (live, or a paste box). */
export function IdBack({ values: v, onMrzFill }: { values: TravellerValues; onMrzFill: MrzFill }) {
  const t = useT(messages);
  const doc = useDoc();
  const rtl = useLocale() === 'ar';
  const lines = buildTd1(v);
  return (
    <Paper mm={mm} radius={TD1.r} inset={1.2} label={doc.pages.idBack}>
      <Title />

      <Zone k="relationship" caption="relationship" mm={mm} at={[3.6, 9.4, 38, 6.6]} size={HEAD} />
      <StaticZone caption="nationality" mm={mm} at={[45.5, 9.4, 36.7, 6.6]} size={HEAD}>
        {v.nationality ? (
          countryValue(v.nationality, true)
        ) : (
          <span className="font-sans font-medium tracking-normal text-ink-muted normal-case">{t.back.nationalityNone}</span>
        )}
      </StaticZone>

      {doc.mode === 'inline' && (
        <div className="absolute flex items-center justify-center" style={box(mm, 3.6, 16.6, 78.6, 16.6)}>
          <div
            dir={rtl ? 'rtl' : 'ltr'}
            className="w-fit max-w-full rounded-[0.6em] border border-dashed border-border-strong"
            style={{ fontSize: mm(1.6), paddingInline: mm(2.4), paddingBlock: mm(1.3) }}
          >
            <p className="font-bold text-brand-ink">{t.back.why}</p>
            <ul className="mt-[0.3em] list-disc space-y-[0.15em] ps-[1.1em] leading-[1.4] font-medium text-ink marker:text-ink-subtle">
              {t.back.reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* TD1 MRZ: 3 × 30 at the 2.54 mm pitch in the bottom band, live from the data with ICAO check digits. */}
      <MrzBand
        mm={mm}
        docW={TD1.w}
        height={20.5}
        rows={3}
        fontMm={2.95}
        lineHeight={4}
        gap={1.1}
        capTop={0.3}
        live={lines}
        dimLive={!v.familyName && !v.givenName}
        onFill={onMrzFill}
      />
    </Paper>
  );
}
