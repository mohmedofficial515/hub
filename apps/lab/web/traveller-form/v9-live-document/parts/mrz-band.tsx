import { useId, useState, type ReactNode } from 'react';
import { CircleAlert, CircleCheck, ClipboardPaste, Info, ScanLine, X } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { EMPTY_TRAVELLER, SAMPLE_MRZ, fill, parseMrz, type TravellerValues } from '../../kit';
import { messages } from '../i18n';
import { Caption, MrzLines, PITCH, box, useDoc, type Mm } from './doc-bits';
import { buildTd1 } from './mrz';

export type MrzStatus =
  | { kind: 'idle' }
  | { kind: 'progress'; line: number; len: number; of: number }
  | { kind: 'filled'; fields: string[] }
  | { kind: 'invalid'; reason: 'chars' | 'shape' | 'check' };
export type MrzFill = (patch: Partial<TravellerValues>, fields: string[]) => void;

/** An ID card example for "try an example", built with real check digits (the kit only ships a TD3 one). */
const SAMPLE_TD1 = buildTd1({
  ...EMPTY_TRAVELLER,
  familyName: 'HASSAN',
  givenName: 'OMAR KHALED',
  documentNumber: 'X12345678',
  issuingCountry: 'EG',
  nationality: 'EG',
  dateOfBirth: '1988-03-12',
  gender: 'M',
  expiresOn: '2031-05-21',
  documentType: 'NATIONAL_ID',
}).join('\n');

const pad = (s: string, n: number) => (s + '<'.repeat(n)).slice(0, n);
/** Placeholders that teach the layout of the lines (what sits where), not data that could be mistaken for real. */
const HINT_TD3 = [pad('P<ISSSURNAME<<GIVEN<NAMES', 44), `DOCNUMBER0NATYYMMDD0SYYMMDD0${'<'.repeat(14)}00`].join('\n');
const HINT_TD1 = [pad('IDISSDOCNUMBER0', 30), `YYMMDD0SYYMMDD0NAT${'<'.repeat(11)}0`, pad('SURNAME<<GIVEN<NAMES', 30)].join('\n');

const FIELD_ORDER = ['name', 'dateOfBirth', 'gender', 'nationality', 'documentNumber', 'issuingCountry', 'expiresOn'] as const;

/** The sentence for a status, for the note and the dialog's live summary. */
export function useMrzText() {
  const t = useT(messages);
  return (s: MrzStatus, short = false): string => {
    switch (s.kind) {
      case 'idle':
        return '';
      case 'progress':
        return short ? `${s.len} / ${s.of}` : fill(t.mrz.progress, { line: s.line, len: s.len, of: s.of });
      case 'filled':
        return short ? t.mrz.filledShort : fill(t.mrz.filled, { fields: s.fields.join(t.mrz.separator) });
      case 'invalid':
        return short ? t.mrz.short[s.reason] : t.mrz.reasons[s.reason];
    }
  };
}

/**
 * Reads pasted or typed lines as they arrive and says where they stand: how far the current line is, that they are
 * not machine lines, that they do not match their check digits (the kit's reader refuses those), or what was filled.
 */
function useMrzReader(onFill: MrzFill, onStatus?: (s: MrzStatus) => void) {
  const t = useT(messages);
  const [text, setText] = useState('');
  const [status, setStatusState] = useState<MrzStatus>({ kind: 'idle' });
  const setStatus = (s: MrzStatus) => {
    setStatusState(s);
    onStatus?.(s);
  };
  const read = (raw: string) => {
    setText(raw);
    const lines = raw
      .toUpperCase()
      .replace(/ /g, '')
      .split(/\r?\n/)
      .filter(Boolean);
    if (!lines.length) return setStatus({ kind: 'idle' });
    if (lines.some((l) => /[^A-Z0-9<]/.test(l))) return setStatus({ kind: 'invalid', reason: 'chars' });
    if (!/^[PIAC]/.test(lines[0])) return setStatus({ kind: 'invalid', reason: 'shape' });
    const passport = lines[0][0] === 'P';
    const of = passport ? 44 : 30;
    const rows = passport ? 2 : 3;
    if (lines.length > rows || lines.some((l) => l.length > of)) return setStatus({ kind: 'invalid', reason: 'shape' });
    const open = lines.findIndex((l) => l.length < of);
    if (open >= 0 || lines.length < rows) {
      const line = open >= 0 ? open : lines.length;
      return setStatus({ kind: 'progress', line: line + 1, len: lines[line]?.length ?? 0, of });
    }
    const patch = parseMrz(lines.join('\n'));
    if (!patch) return setStatus({ kind: 'invalid', reason: 'check' });
    const has = (k: keyof TravellerValues) => Boolean(patch[k]);
    const fields = FIELD_ORDER.filter((k) => (k === 'name' ? has('givenName') || has('familyName') : has(k))).map((k) => t.mrz.fields[k]);
    setStatus({ kind: 'filled', fields });
    onFill(patch, fields);
    return undefined;
  };
  return { text, status, read };
}

/** The phone editor's version: a labelled textarea, an example, and the note of what was filled or what is wrong. */
export function MrzPasteField({ idCard, onFill }: { idCard: boolean; onFill: MrzFill }) {
  const t = useT(messages);
  const say = useMrzText();
  const id = useId();
  const { text, status, read } = useMrzReader(onFill);
  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-brand-ink">
          {idCard ? t.mrz.idLabel : t.mrz.label}
        </label>
        <button
          type="button"
          onClick={() => read(idCard ? SAMPLE_TD1 : SAMPLE_MRZ)}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg px-2 text-sm font-semibold text-brand-ink underline decoration-action underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-action/50"
        >
          {t.mrz.example}
        </button>
      </div>
      <p id={`${id}-lead`} className="text-xs leading-5 font-medium text-ink-muted">
        {idCard ? t.mrz.idLead : t.mrz.lead}
      </p>
      <textarea
        id={id}
        dir="ltr"
        rows={idCard ? 3 : 2}
        wrap="off"
        value={text}
        onChange={(e) => read(e.target.value)}
        placeholder={idCard ? HINT_TD1 : HINT_TD3}
        spellCheck={false}
        autoCapitalize="characters"
        autoComplete="off"
        aria-invalid={status.kind === 'invalid' || undefined}
        aria-describedby={status.kind === 'idle' ? `${id}-lead` : `${id}-lead ${id}-note`}
        className="block w-full resize-none overflow-x-auto rounded-xl border border-border-strong bg-background px-3 py-2.5 font-mono text-[11px] leading-relaxed whitespace-pre text-ink uppercase shadow-xs outline-none placeholder:text-ink-muted focus:border-action focus:ring-4 focus:ring-action/15 aria-[invalid=true]:border-danger"
      />
      {status.kind !== 'idle' && (
        <p
          id={`${id}-note`}
          role="status"
          className={cn(
            'flex items-start gap-2 rounded-xl px-3 py-2 text-xs leading-5 font-semibold',
            status.kind === 'filled' ? 'bg-success-soft text-success-ink' : status.kind === 'invalid' ? 'bg-danger-soft text-danger-ink' : 'bg-surface-2 text-ink-muted',
          )}
        >
          <StatusIcon status={status} className="mt-0.5 size-4 shrink-0" />
          {say(status)}
        </p>
      )}
    </div>
  );
}

function StatusIcon({ status, className }: { status: MrzStatus; className: string }) {
  if (status.kind === 'filled') return <CircleCheck className={className} aria-hidden />;
  if (status.kind === 'invalid') return <CircleAlert className={className} aria-hidden />;
  return <Info className={className} aria-hidden />;
}

interface BandProps {
  mm: Mm;
  /** Document width and the band height, in mm. */
  docW: number;
  height: number;
  /** Number of lines and their characters: 2 × 44 (TD3) or 3 × 30 (TD1). */
  rows: 2 | 3;
  fontMm: number;
  lineHeight: number;
  gap: number;
  /** Live lines built from the data (ID back). Without them the band is a paste box only (passport back). */
  live?: string[];
  dimLive?: boolean;
  /** Top of the caption row inside the band, mm. */
  capTop?: number;
  onFill: MrzFill;
}

/**
 * The machine-readable band, as both output and input: on the card's back it prints the live lines and turns into
 * a paste box on demand; on the passport's notes page it is the paste box. Pasted text sits on the true 2.54 mm
 * character pitch (letter-spacing = pitch − 1ch), so it lines up exactly where the printed characters would be.
 */
export function MrzBand({ mm, docW, height, rows, fontMm, lineHeight, gap, live, dimLive, capTop = 0.9, onFill }: BandProps) {
  const t = useT(messages);
  const say = useMrzText();
  const doc = useDoc();
  const id = useId();
  const chars = rows === 2 ? 44 : 30;
  const [pasting, setPasting] = useState(!live);
  const { text, status, read } = useMrzReader(
    (patch, fields) => {
      onFill(patch, fields);
      // The page moves focus to the filled face first; the printed lines come back after that, so focus is never dropped.
      if (live) window.setTimeout(() => setPasting(false), 900);
    },
    (s) => doc.mrzStatus(s),
  );
  const idCard = rows === 3;
  const x = (docW - chars * PITCH) / 2;
  const linesH = rows * lineHeight + (rows - 1) * gap;
  const top = height - 3 - linesH; // inside the band, 3 mm bottom margin (ICAO effective reading zone)
  // The paste box: one text line per printed line, centred on its printed row, ending inside the printed frame.
  const taTop = top - gap / 2;
  const taH = rows * (lineHeight + gap) - gap / 2;
  const capH = Math.min(3.6, taTop - capTop - 0.3);

  const captionRow = (
    <div
      className="absolute flex items-center justify-between gap-[1em]"
      style={{ ...box(mm, x, capTop, chars * PITCH, capH), fontSize: mm(fontMm * 0.66) }}
    >
      <span className="min-w-0 truncate font-medium text-ink-muted">
        <Caption k="mrz" />
      </span>
      {doc.mode === 'inline' && (
        <span className="flex shrink-0 items-center gap-[0.8em]">
          {status.kind !== 'idle' && (
            <span
              title={say(status)}
              className={cn(
                'inline-flex items-center gap-[0.3em] rounded-full px-[0.6em] font-sans leading-[1.7] font-bold',
                status.kind === 'filled' ? 'bg-success-soft text-success-ink' : status.kind === 'invalid' ? 'bg-danger-soft text-danger-ink' : 'bg-surface-3 text-ink-muted',
              )}
            >
              <StatusIcon status={status} className="size-[1.1em]" />
              <span aria-hidden>{say(status, true)}</span>
            </span>
          )}
          {pasting && <BandButton onClick={() => read(idCard ? SAMPLE_TD1 : SAMPLE_MRZ)}>{t.mrz.example}</BandButton>}
          {pasting && text && (
            <BandButton onClick={() => read('')} label={t.mrz.clear}>
              <X className="size-[1.1em]" aria-hidden />
            </BandButton>
          )}
          {live && (
            <BandButton zoneFocus={!pasting} onClick={() => setPasting((p) => !p)}>
              {pasting ? <ScanLine className="size-[1.1em]" aria-hidden /> : <ClipboardPaste className="size-[1.1em]" aria-hidden />}
              {pasting ? t.mrz.showPrinted : t.mrz.paste}
            </BandButton>
          )}
        </span>
      )}
    </div>
  );

  if (doc.mode === 'print') {
    return (
      <div className="absolute inset-x-0 bottom-0 border-t border-dashed border-border" style={{ height: mm(height) }}>
        {captionRow}
        <MrzLines mm={mm} lines={live ?? (idCard ? HINT_TD1 : HINT_TD3).split('\n')} x={x} top={top} lineHeight={lineHeight} gap={gap} fontMm={fontMm} dim={!live || dimLive} />
      </div>
    );
  }

  return (
    <div data-zone="mrz" className="absolute inset-x-0 bottom-0 border-t border-dashed border-border" style={{ height: mm(height) }}>
      {captionRow}
      {pasting ? (
        <>
          <label htmlFor={id} className="sr-only">
            {idCard ? t.mrz.idLabel : t.mrz.label}
          </label>
          <p id={`${id}-lead`} className="sr-only">
            {idCard ? t.mrz.idLead : t.mrz.lead}
          </p>
          <p id={`${id}-note`} className="sr-only">
            {say(status)}
          </p>
          <textarea
            id={id}
            dir="ltr"
            rows={rows}
            wrap="off"
            value={text}
            onChange={(e) => read(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && live && !text) {
                e.stopPropagation();
                setPasting(false);
              }
            }}
            placeholder={idCard ? HINT_TD1 : HINT_TD3}
            spellCheck={false}
            autoCapitalize="characters"
            autoComplete="off"
            autoFocus={Boolean(live)}
            aria-invalid={status.kind === 'invalid' || undefined}
            aria-describedby={`${id}-lead ${id}-note`}
            className={cn(
              'absolute resize-none overflow-hidden rounded-[0.15em] bg-transparent p-0 font-mono font-semibold whitespace-pre text-ink uppercase outline-none',
              'outline-1 outline-offset-[0.1em] outline-border-strong outline-dashed placeholder:text-ink-subtle hover:bg-action-soft',
              'focus:bg-action-soft focus:outline-2 focus:outline-action focus:outline-solid aria-[invalid=true]:outline-danger',
            )}
            style={{
              ...box(mm, x, taTop, chars * PITCH + 0.6, taH),
              fontSize: mm(fontMm),
              lineHeight: mm(lineHeight + gap),
              letterSpacing: `calc(${mm(PITCH)} - 1ch)`,
            }}
          />
        </>
      ) : (
        <MrzLines mm={mm} lines={live!} x={x} top={top} lineHeight={lineHeight} gap={gap} fontMm={fontMm} dim={dimLive} />
      )}
    </div>
  );
}

/** A small action printed in the band's caption row; its hit area reaches 44 px however small the print is. */
function BandButton({ onClick, children, label, zoneFocus }: { onClick: () => void; children: ReactNode; label?: string; zoneFocus?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      data-zone-focus={zoneFocus || undefined}
      className="relative inline-flex min-w-[1.6em] cursor-pointer items-center justify-center gap-[0.35em] rounded-[0.3em] px-[0.4em] font-sans text-[max(11px,0.95em)] leading-[1.6] font-semibold text-brand-ink underline decoration-action underline-offset-[0.25em] outline-none before:absolute before:-inset-x-1.5 before:-inset-y-[max(0.75rem,calc((2.75rem-1.6em)/2))] before:content-[''] hover:bg-action-soft focus-visible:ring-2 focus-visible:ring-action"
    >
      {children}
    </button>
  );
}
