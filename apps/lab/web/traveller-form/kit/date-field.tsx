import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Popover } from 'radix-ui';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { ClearButton, controlSurface, Field, type Appearance } from './field';
import { fill, kitMessages } from './i18n';

type View = 'years' | 'months' | 'days';

export interface DateFieldProps {
  /**
   * `document`: printed on a travel document (see `Appearance`): the digits on a dotted baseline, `describe` drawn at
   * the end of that line, the spelled-out date in the hint that floats under the box while it has focus.
   */
  appearance?: Appearance;
  label: string;
  /** ISO `YYYY-MM-DD`, or '' while empty or not yet a full, valid date. */
  value: string;
  onChange: (iso: string) => void;
  /** Earliest / latest date allowed, ISO. Typed dates outside get a message; the calendar greys them. */
  min?: string;
  max?: string;
  /** Message for a typed date before `min` / after `max` (e.g. "This document has expired"); defaults to the range text. */
  minMessage?: string;
  maxMessage?: string;
  /** View the calendar opens on while empty: `years` for a date of birth, `days` for a trip. */
  startView?: View;
  /** Year the calendar shows while empty. */
  defaultYear?: number;
  /** Shown after the spelled-out date, e.g. the age category for a birth date. */
  describe?: (date: Date) => ReactNode;
  hint?: string;
  error?: string;
  optional?: boolean;
  /** Replaces the kit's `DD / MM / YYYY` placeholder (e.g. Latin on a document in the Arabic UI). */
  placeholder?: string;
  /** Shows the value in this form while the input does not have focus (e.g. `18 JUL 1993`); typing is unchanged. */
  formatValue?: (iso: string) => string;
  className?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
const toIso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
const fromIso = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d };
};
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const asDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits become 0-9, so a customer typing on an Arabic keyboard is understood. */
function latinDigits(text: string): string {
  return text.replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) & 0xf));
}

/**
 * The digits typed so far, laid out `DD / MM / YYYY`. While typing at the end, a day starting 4-9 or a month starting
 * 2-9 cannot have a second digit, so a leading zero is added and the cursor moves on: "4" → "04 / ". An edit in the
 * middle (`autoPad` false) never shifts digits into another part, so a date is not changed silently.
 */
function layout(digits: string, autoPad = true): string {
  let d = digits;
  if (autoPad) {
    if (d.length >= 1 && Number(d[0]) > 3) d = `0${d}`;
    if (d.length >= 3 && Number(d[2]) > 1) d = `${d.slice(0, 2)}0${d.slice(2)}`;
  }
  d = d.slice(0, 8);
  const parts = [d.slice(0, 2), d.slice(2, 4), d.slice(4, 8)].filter(Boolean);
  let out = parts.join(' / ');
  if (autoPad && (d.length === 2 || d.length === 4) && digits.length > 0) out += ' / ';
  return out;
}

/** A whole date pasted or autofilled in another shape: `1993-07-18`, `18/7/1993`, `18.07.1993`. */
function wholeDate(raw: string): string | null {
  const text = raw.trim();
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(text);
  if (m) return `${m[3].padStart(2, '0')}${m[2].padStart(2, '0')}${m[1]}`;
  m = /^(\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{4})$/.exec(text);
  if (m) return `${m[1].padStart(2, '0')}${m[2].padStart(2, '0')}${m[3]}`;
  return null;
}

function parse(text: string): { iso: string; complete: boolean; real: boolean } {
  const d = text.replace(/\D/g, '');
  if (d.length < 8) return { iso: '', complete: false, real: false };
  const day = Number(d.slice(0, 2));
  const month = Number(d.slice(2, 4));
  const year = Number(d.slice(4, 8));
  const real = month >= 1 && month <= 12 && day >= 1 && year >= 1000 && day <= daysIn(year, month);
  return { iso: real ? toIso(year, month, day) : '', complete: true, real };
}

const display = (iso: string) => {
  if (!iso) return '';
  const { y, m, d } = fromIso(iso);
  return `${pad(d)} / ${pad(m)} / ${y}`;
};

/**
 * One date input: type the digits (slashes are added, Arabic digits accepted), or open the calendar, which jumps
 * year → month → day. The value is ISO; the line under it spells the date out in the page language so a swapped
 * day and month is caught at a glance.
 */
export function DateField({
  appearance = 'field',
  label,
  value,
  onChange,
  min,
  max,
  minMessage,
  maxMessage,
  startView = 'days',
  defaultYear,
  describe,
  hint,
  error,
  optional,
  placeholder,
  formatValue,
  className,
}: DateFieldProps) {
  const t = useT(kitMessages);
  const locale = useLocale();
  const doc = appearance === 'document';
  const [text, setText] = useState(display(value));
  const [focused, setFocused] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  // A value set from outside (MRZ fill, a reset) replaces what is typed. What this field emitted itself is skipped, so
  // a typed date that is out of range (emitted as '') stays on screen with its message instead of being wiped.
  const emitted = useRef(value);
  const emit = (iso: string) => {
    emitted.current = iso;
    onChange(iso);
  };
  useEffect(() => {
    if (value === emitted.current) return;
    emitted.current = value;
    setText(display(value));
    setLocalError(null);
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  const long = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    [locale],
  );
  const short = useMemo(
    () => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    [locale],
  );

  const check = (iso: string, real: boolean, complete: boolean): string | null => {
    if (!complete) return null;
    if (!real) return t.dateInvalid;
    if (min && iso < min) return minMessage ?? fill(t.dateBefore, { date: short.format(asDate(min)) });
    if (max && iso > max) return maxMessage ?? fill(t.dateAfter, { date: short.format(asDate(max)) });
    return null;
  };

  const onType = (raw: string, caret: number | null) => {
    const latin = latinDigits(raw);
    // Only a paste or autofill (several characters at once) is read as a whole date; a single edit never is.
    const pasted = raw.length - text.length > 1 ? wholeDate(latin) : null;
    let digits = pasted ?? latin.replace(/\D/g, '');
    // Backspace over a " / " removes the digit before it rather than being undone by the layout.
    if (!pasted && raw.length < text.length && digits === text.replace(/\D/g, '')) digits = digits.slice(0, -1);
    const atEnd = caret === null || caret >= raw.length;
    const next = layout(digits, Boolean(pasted) || atEnd);
    setText(next);
    const { iso, complete, real } = parse(next);
    const problem = check(iso, real, complete);
    setLocalError(problem);
    emit(problem ? '' : iso);
  };

  const pick = (iso: string) => {
    setText(display(iso));
    setLocalError(null);
    emit(iso);
    setOpen(false);
    inputRef.current?.focus();
  };

  const shown = localError ?? error;
  const readout = value ? (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="font-semibold text-ink">{long.format(asDate(value))}</span>
      {describe?.(asDate(value))}
      {/* A standing note (e.g. "must be valid on the travel date") stays under the spelled-out date. */}
      {hint && <span className="basis-full">{hint}</span>}
    </span>
  ) : (
    hint ?? t.dateFormatHint
  );
  // On a document the line under the box is a floating note: the spelled-out date (and the standing hint) only.
  const docReadout = value ? [long.format(asDate(value)), hint].filter(Boolean).join(' · ') : (hint ?? t.dateFormatHint);
  // A finished value may be shown in another form (`18 JUL 1993`) while the field is not being edited.
  const shownText = formatValue && value && !focused && text === display(value) ? formatValue(value) : text;

  return (
    <Field appearance={appearance} label={label} hint={doc ? docReadout : readout} error={shown ?? undefined} optional={optional} className={className}>
      {({ id, describedBy, invalid }) => (
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Anchor asChild>
            <div
              className={
                doc
                  ? 'flex h-[1.45em] w-full min-w-0 items-center gap-[0.3em] border-b border-dotted border-ink-subtle'
                  : controlSurface
              }
            >
              <input
                ref={inputRef}
                id={id}
                dir="ltr"
                inputMode="numeric"
                autoComplete="off"
                value={shownText}
                placeholder={placeholder ?? t.datePlaceholder}
                onChange={(e) => onType(e.target.value, e.target.selectionStart)}
                onFocus={() => setFocused(true)}
                onBlur={() => {
                  setFocused(false);
                  const { complete } = parse(text);
                  if (text && !complete) setLocalError(t.dateInvalid);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' && e.altKey) {
                    e.preventDefault();
                    setOpen(true);
                  }
                }}
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                className={
                  doc
                    ? 'h-full max-w-full min-w-[4ch] flex-none border-0 bg-transparent p-0 [field-sizing:content] font-mono text-[1em] leading-[1.45em] font-semibold tracking-[0.06em] text-brand-ink uppercase tabular-nums outline-none placeholder:text-[0.8em] placeholder:font-normal placeholder:tracking-[0.04em] placeholder:text-ink-muted'
                    : 'h-full min-w-0 flex-1 bg-transparent font-semibold tracking-wider tabular-nums outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-ink-muted rtl:text-end'
                }
              />
              {/* On a document the note (age, validity) sits right after the printed date; the rest of the line still focuses the input. */}
              {doc && value && describe && <span className="ms-[0.4em] flex shrink-0 items-center">{describe(asDate(value))}</span>}
              {doc && <span aria-hidden className="min-w-0 flex-1 cursor-text self-stretch" onClick={() => inputRef.current?.focus()} />}
              {text && !doc && (
                <ClearButton
                  label={t.clear}
                  onClick={() => {
                    setText('');
                    setLocalError(null);
                    emit('');
                    inputRef.current?.focus();
                  }}
                />
              )}
              <Popover.Trigger asChild>
                <button
                  type="button"
                  aria-label={t.openCalendar}
                  className={
                    doc
                      ? "relative grid size-[1.35em] shrink-0 cursor-pointer place-items-center rounded-[0.3em] text-ink-muted transition-colors before:absolute before:-inset-[max(0.25rem,calc((2.75rem-1.35em)/2))] before:content-[''] hover:bg-action-soft hover:text-brand-ink focus-visible:ring-2 focus-visible:ring-action focus-visible:outline-none"
                      : "-me-1.5 relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg before:absolute before:-inset-1 before:content-[''] bg-action-soft text-brand-ink transition-colors hover:bg-action hover:text-action-foreground focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:outline-none"
                  }
                >
                  <CalendarDays className={doc ? 'size-[0.8em]' : 'size-4'} aria-hidden />
                </button>
              </Popover.Trigger>
            </div>
          </Popover.Anchor>
          <Popover.Portal>
            <Popover.Content
              ref={calendarRef}
              align="end"
              sideOffset={6}
              collisionPadding={12}
              // The calendar puts focus on the chosen (or today's) cell itself.
              onOpenAutoFocus={(e) => {
                // Focus the chosen (or today's, or first) cell once the popover can take it; focusing during mount
                // lost the race with the popover's own focus handling, so keyboard users stayed outside.
                e.preventDefault();
                requestAnimationFrame(() => {
                  const root = calendarRef.current;
                  (
                    root?.querySelector<HTMLButtonElement>('[role=group] button[aria-pressed="true"]:not(:disabled)') ??
                    root?.querySelector<HTMLButtonElement>('[role=group] button[data-today]:not(:disabled)') ??
                    root?.querySelector<HTMLButtonElement>('[role=group] button:not(:disabled)')
                  )?.focus();
                });
              }}
              className="z-[150] w-[21.5rem] rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
            >
              <Calendar
                value={value}
                min={min}
                max={max}
                startView={value ? 'days' : startView}
                defaultYear={defaultYear}
                onPick={pick}
              />
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}
    </Field>
  );
}

/** Year grid → month grid → days. The heading button climbs back up a level. */
function Calendar({
  value,
  min,
  max,
  startView,
  defaultYear,
  onPick,
}: {
  value: string;
  min?: string;
  max?: string;
  startView: View;
  defaultYear?: number;
  onPick: (iso: string) => void;
}) {
  const t = useT(kitMessages);
  const locale = useLocale();
  const rtl = locale === 'ar';
  const today = new Date();
  const todayIso = toIso(today.getFullYear(), today.getMonth() + 1, today.getDate());
  const seed = value ? fromIso(value) : { y: defaultYear ?? today.getFullYear(), m: today.getMonth() + 1, d: 1 };
  const [view, setView] = useState<View>(startView);
  const [year, setYear] = useState(seed.y);
  const [month, setMonth] = useState(seed.m);
  const [pageStart, setPageStart] = useState(seed.y - ((seed.y - 1) % 12) - 0);

  const minY = min ? fromIso(min).y : 1900;
  const maxY = max ? fromIso(max).y : today.getFullYear() + 30;
  const monthName = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' });
  const monthShort = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' });
  const dayName = new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' });
  const weekStart = rtl ? 6 : 1; // Saturday in Arabic, Monday otherwise
  const out = (iso: string) => Boolean((min && iso < min) || (max && iso > max));

  const Prev = rtl ? ChevronRight : ChevronLeft;
  const Next = rtl ? ChevronLeft : ChevronRight;
  const step = (dir: 1 | -1) => {
    if (view === 'years') setPageStart((p) => p + dir * 12);
    else if (view === 'months') setYear((y) => y + dir);
    else {
      const next = month + dir;
      if (next < 1) {
        setMonth(12);
        setYear((y) => y - 1);
      } else if (next > 12) {
        setMonth(1);
        setYear((y) => y + 1);
      } else setMonth(next);
    }
  };

  const heading =
    view === 'years'
      ? `${pageStart} – ${pageStart + 11}`
      : view === 'months'
        ? String(year)
        : `${monthName.format(new Date(Date.UTC(year, month - 1, 1)))} ${year}`;

  // Keyboard: arrows move between cells (mirrored in RTL), PageUp/PageDown change the page. After a level is picked,
  // focus lands on the chosen or first cell of the next grid, so it never falls back to the page.
  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const grid = gridRef.current;
    const target =
      grid?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]:not(:disabled)') ??
      grid?.querySelector<HTMLButtonElement>('button[data-today]:not(:disabled)') ??
      grid?.querySelector<HTMLButtonElement>('button:not(:disabled)');
    target?.focus();
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps
  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault();
      step(e.key === 'PageUp' ? -1 : 1);
      return;
    }
    const cols = view === 'days' ? 7 : 3;
    const moves: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowDown: cols,
      ArrowUp: -cols,
    };
    const delta = moves[e.key];
    if (!delta) return;
    const cells = [...(gridRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
    const at = cells.indexOf(document.activeElement as HTMLButtonElement);
    const next = cells[at + delta];
    if (at < 0 || !next || next.disabled) return;
    e.preventDefault();
    next.focus();
  };
  const dayLabel = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  const cell =
    'grid cursor-pointer place-items-center rounded-lg text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-action/50 disabled:cursor-not-allowed disabled:opacity-30';

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setView(view === 'days' ? 'months' : 'years')}
          disabled={view === 'years'}
          aria-label={view === 'days' ? t.pickMonth : t.pickYear}
          className="flex h-11 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-bold text-brand-ink hover:bg-surface-3 disabled:cursor-default disabled:hover:bg-transparent"
        >
          <bdi dir={view === 'years' ? 'ltr' : undefined}>{heading}</bdi>
        </button>
        <div className="flex gap-1">
          {[
            { dir: -1 as const, Icon: Prev, label: t.prev },
            { dir: 1 as const, Icon: Next, label: t.next },
          ].map(({ dir, Icon, label }) => (
            <button
              key={dir}
              type="button"
              onClick={() => step(dir)}
              aria-label={label}
              className="grid size-11 cursor-pointer place-items-center rounded-lg text-ink-muted hover:bg-surface-3 hover:text-ink focus-visible:ring-2 focus-visible:ring-action focus-visible:outline-none"
            >
              <Icon className="size-4" aria-hidden />
            </button>
          ))}
        </div>
      </div>

      {view === 'years' && (
        <div ref={gridRef} onKeyDown={onGridKey} className="grid grid-cols-3 gap-1.5" role="group" aria-label={t.pickYear}>
          {Array.from({ length: 12 }, (_, i) => pageStart + i).map((y) => (
            <button
              key={y}
              type="button"
              disabled={y < minY || y > maxY}
              onClick={() => {
                setYear(y);
                setView('months');
              }}
              aria-pressed={y === seed.y && Boolean(value)}
              className={cn(cell, 'h-12', y === seed.y && value ? 'bg-action text-action-foreground' : 'hover:bg-action-soft')}
            >
              {y}
            </button>
          ))}
        </div>
      )}

      {view === 'months' && (
        <div ref={gridRef} onKeyDown={onGridKey} className="grid grid-cols-3 gap-1.5" role="group" aria-label={t.pickMonth}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
            const first = toIso(year, m, 1);
            const last = toIso(year, m, daysIn(year, m));
            const blocked = Boolean((max && first > max) || (min && last < min));
            const on = value && seed.y === year && seed.m === m;
            return (
              <button
                key={m}
                type="button"
                disabled={blocked}
                onClick={() => {
                  setMonth(m);
                  setView('days');
                }}
                aria-pressed={Boolean(on)}
                className={cn(cell, 'h-12', on ? 'bg-action text-action-foreground' : 'hover:bg-action-soft')}
              >
                {monthShort.format(new Date(Date.UTC(year, m - 1, 1)))}
              </button>
            );
          })}
        </div>
      )}

      {view === 'days' && (
        <div ref={gridRef} onKeyDown={onGridKey} role="group" aria-label={heading}>
          <div className="mb-1 grid grid-cols-7" aria-hidden>
            {Array.from({ length: 7 }, (_, i) => (weekStart + i) % 7).map((wd) => (
              <span key={wd} className="grid h-8 place-items-center text-[11px] font-bold text-ink-muted">
                {/* 2023-01-01 was a Sunday (weekday 0) */}
                {dayName.format(new Date(Date.UTC(2023, 0, 1 + wd)))}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {(() => {
              const firstWd = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
              const lead = (firstWd - weekStart + 7) % 7;
              const cells: ReactNode[] = Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />);
              for (let d = 1; d <= daysIn(year, month); d++) {
                const iso = toIso(year, month, d);
                const on = iso === value;
                cells.push(
                  <button
                    key={iso}
                    type="button"
                    disabled={out(iso)}
                    onClick={() => onPick(iso)}
                    aria-pressed={on}
                    aria-label={dayLabel.format(asDate(iso))}
                    data-today={iso === todayIso || undefined}
                    className={cn(
                      cell,
                      'aspect-square',
                      on
                        ? 'bg-action text-action-foreground'
                        : iso === todayIso
                          ? 'text-brand-ink ring-1 ring-action/50 hover:bg-action-soft'
                          : 'text-ink hover:bg-action-soft',
                    )}
                  >
                    {d}
                  </button>,
                );
              }
              return cells;
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
