import { motion, useReducedMotion } from 'framer-motion';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { Flag, countryName, fill, type TravellerValues } from '../../kit';
import { DOC, messages } from '../i18n';
import { Blank, DocField, Live, MrzLines, Portrait, box, capSize, docDate, maskNumber, mmOf, type FieldKey } from './doc-bits';
import { Guilloche } from './guilloche';
import { buildTd1, iso3, maskInLine } from './mrz';

/** ICAO 9303 Part 5 / ISO 7810 ID-1: 85.6 × 53.98 mm (ratio 1.586), corner radius 3.18 mm. Positions in mm. */
export const TD1 = { w: 85.6, h: 53.98, r: 3.18 } as const;
const mm = mmOf(TD1.w);
const SIZES = { caption: 1.6, value: 2.3 };

interface Props {
  values: TravellerValues;
  active: FieldKey | null;
  onJump: (field: FieldKey) => void;
  /** Showing the back (the three MRZ lines). */
  back: boolean;
}

function Shell({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div
      className="absolute inset-0 overflow-hidden border border-border-strong bg-card shadow-sm dark:bg-surface-2 [container-type:inline-size]"
      style={{ borderRadius: mm(TD1.r) }}
      role="group"
      aria-label={label}
    >
      <Guilloche className="pointer-events-none absolute inset-0 size-full text-brand-ink opacity-[0.05] dark:opacity-[0.08]" />
      <div className="pointer-events-none absolute border border-border" style={{ inset: mm(1.2), borderRadius: mm(TD1.r - 1.2) }} aria-hidden />
      {children}
    </div>
  );
}

/**
 * The national ID card at its true ID-1 shape. The front carries the portrait on the left and the data on the
 * right; the back carries the three 30-character MRZ lines. Turning it over is a 3D flip, a crossfade with reduced motion.
 */
export function IdCard({ values: v, active, onJump, back }: Props) {
  const t = useT(messages);
  const locale = useLocale();
  const reduce = useReducedMotion();
  // Printed only once chosen: a nationality never stands in for the issuing country.
  const issuer = v.issuingCountry;
  const code = iso3(issuer);
  const initials = `${v.givenName.trim()[0] ?? ''}${v.familyName.trim()[0] ?? ''}`;
  const mrz = buildTd1(v);
  const shown = [active === 'documentNumber' ? mrz[0] : maskInLine(mrz[0], 5, v.documentNumber), mrz[1], mrz[2]];
  const label = (field: string) => fill(t.preview.editField, { field });
  const field = (k: FieldKey, at: [number, number, number, number], caption: { en: string; ar: string }, value: React.ReactNode, liveKey: string) => (
    <DocField mm={mm} at={at} field={k} caption={caption} sizes={SIZES} active={active} onJump={onJump} label={label(locale === 'ar' ? caption.ar : caption.en)}>
      <Live k={liveKey} className="font-mono tracking-[0.05em] uppercase">
        {value}
      </Live>
    </DocField>
  );

  const header = (
    <div className="absolute flex items-center justify-between" style={box(mm, 3.4, 2.4, 78.8, 7)}>
      <div className="min-w-0 leading-tight">
        <p className="font-bold tracking-[0.2em] text-brand-ink" style={{ fontSize: `max(11px, ${mm(1.95)})` }}>
          {DOC.idCard.en} <span className="tracking-normal text-ink-muted">/ {DOC.idCard.ar}</span>
        </p>
        <p className="truncate font-semibold tracking-[0.12em] text-ink-muted uppercase" style={{ fontSize: capSize(mm(1.6)) }}>
          {issuer ? countryName(issuer, 'en') : <Blank w={mm(20)} />}
        </p>
      </div>
      <span className="flex shrink-0 items-center" style={{ gap: mm(1.2) }}>
        <span className="font-mono font-bold tracking-widest text-brand-ink" style={{ fontSize: capSize(mm(1.8)) }}>
          {code || '<<<'}
        </span>
        <span
          className={cn('block overflow-hidden rounded-[2px]', issuer ? 'ring-1 ring-border' : 'border border-dashed border-border-strong')}
          style={{ width: mm(5.4), height: mm(3.6) }}
          aria-hidden
        >
          {issuer && <Flag code={issuer} className="block size-full object-cover" />}
        </span>
      </span>
    </div>
  );

  const flip = reduce
    ? { initial: false, animate: { opacity: 1 } }
    : { initial: false, animate: { rotateY: back ? 180 : 0 }, transition: { duration: 0.6, ease: [0.3, 0.7, 0.2, 1] as const } };

  return (
    <div
      dir="ltr"
      data-document="td1"
      className="relative w-full"
      style={{ aspectRatio: `${TD1.w} / ${TD1.h}`, perspective: '1600px' }}
    >
      <motion.div {...flip} className="absolute inset-0 [transform-style:preserve-3d]">
        <motion.div
          className="absolute inset-0 [backface-visibility:hidden]"
          animate={reduce ? { opacity: back ? 0 : 1 } : undefined}
          style={{ pointerEvents: back ? 'none' : 'auto' }}
          aria-hidden={back}
          inert={back || undefined}
        >
          <Shell label={locale === 'ar' ? `${DOC.idCard.ar}، الوجه` : `${DOC.idCard.en}, front`}>
            {header}
            <div style={box(mm, 3.6, 11.4, 22, 28.4)}>
              <Portrait initials={initials} photoLabel={`${DOC.photo.en} / ${DOC.photo.ar}`} fontMm={1.6} mm={mm} />
            </div>
            {field('familyName', [29, 10.8, 53.2, 6.3], DOC.surname, v.familyName || <Blank w={mm(24)} />, v.familyName)}
            {field('givenName', [29, 17.1, 53.2, 6.3], DOC.givenNames, v.givenName || <Blank w={mm(30)} />, v.givenName)}
            {field('gender', [29, 23.4, 11, 6.3], DOC.sex, v.gender || <Blank w={mm(4)} />, v.gender)}
            {field('nationality', [42, 23.4, 40.2, 6.3], DOC.nationality, iso3(v.nationality) || v.nationality || <Blank w={mm(10)} />, v.nationality)}
            {field(
              'dateOfBirth',
              [29, 29.7, 26, 6.3],
              DOC.dateOfBirth,
              v.dateOfBirth ? docDate(v.dateOfBirth) : <Blank w={mm(17)} />,
              v.dateOfBirth,
            )}
            {field(
              'expiresOn',
              [57, 29.7, 25.2, 6.3],
              DOC.dateOfExpiry,
              v.expiresOn ? docDate(v.expiresOn) : <Blank w={mm(17)} />,
              v.expiresOn,
            )}
            {field(
              'documentNumber',
              [29, 36, 53.2, 6.3],
              DOC.documentNo,
              v.documentNumber ? (active === 'documentNumber' ? v.documentNumber : maskNumber(v.documentNumber)) : <Blank w={mm(20)} />,
              `${active === 'documentNumber'}-${v.documentNumber}`,
            )}
          </Shell>
        </motion.div>

        <motion.div
          className="absolute inset-0 [backface-visibility:hidden]"
          animate={reduce ? { opacity: back ? 1 : 0 } : undefined}
          style={{ pointerEvents: back ? 'auto' : 'none', rotateY: reduce ? 0 : 180 }}
          aria-hidden={!back}
          inert={!back || undefined}
        >
          <Shell label={locale === 'ar' ? `${DOC.idCard.ar}، الخلف` : `${DOC.idCard.en}, back`}>
            <div className="absolute flex items-center justify-between" style={box(mm, 3.4, 3, 78.8, 6)}>
              <p className="font-semibold text-ink-muted" style={{ fontSize: capSize(mm(1.6)) }}>
                {DOC.issuingState.en} / <span lang="ar">{DOC.issuingState.ar}</span>
                <span className="ms-[0.6em] font-mono font-bold tracking-widest text-brand-ink">{code || '<<<'}</span>
              </p>
            </div>
            {/* TD1 MRZ: 3 × 30 at 2.54 mm pitch, bottom band with 3 mm margins. */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-dashed border-border" style={{ height: mm(19.5) }} aria-hidden />
            <MrzLines mm={mm} lines={shown} x={(TD1.w - 30 * 2.54) / 2} top={TD1.h - 3 - 4 * 3 - 1.1 * 2} lineHeight={4} gap={1.1} fontMm={2.95} dim={!v.familyName && !v.givenName} />
          </Shell>
        </motion.div>
      </motion.div>
    </div>
  );
}
