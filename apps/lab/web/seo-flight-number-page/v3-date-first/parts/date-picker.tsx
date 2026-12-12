/**
 * The date strip: 14 days, a horizontal scroller with snap. Days with no flight are grey and not selectable (they
 * stay in the row so the week keeps its shape). Radio semantics: one choice, arrow keys move, the choice drives the ticket.
 */
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { DATES_SEEN, fmtDate, money, type DatePrice, type FlightData } from '../../_shared/data';
import { fill } from '../../_shared/strings';
import { focusRing, SectionTitle } from '../../_shared/ui';
import { messages } from '../i18n';

export function DatePicker({ f, value, onChange }: { f: FlightData; value: string | null; onChange: (d: DatePrice) => void }) {
  const t = useT(messages);
  const l = useLocale();
  const seen = fmtDate(DATES_SEEN, l, { day: 'numeric', month: 'short' });
  return (
    <section aria-labelledby="dates" className="space-y-3">
      <SectionTitle id="dates" hint={<span className="text-sm text-(--ink-muted)">{t.x.pickLead}</span>}>{t.x.pickTitle}</SectionTitle>
      <div role="radiogroup" aria-label={t.x.pickAria} className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0">
        {f.dates.map((d) => {
          const on = d.iso === value;
          return (
            <button
              key={d.iso}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={!d.operates}
              onClick={() => onChange(d)}
              className={cn(
                'flex min-h-24 w-[5.25rem] shrink-0 sm:w-auto snap-start flex-col items-center justify-center gap-0.5 rounded-lg border px-1 text-center',
                focusRing,
                on ? 'border-2 border-(--brand-ink) bg-(--brand-soft)' : 'border-(--line) bg-(--card) hover:bg-(--surface-2)',
                !d.operates && 'cursor-not-allowed bg-(--surface-2) text-(--ink-muted) hover:bg-(--surface-2)',
              )}
            >
              <span className="text-xs">{fmtDate(d.iso, l, { weekday: 'short' })}</span>
              <span className={cn('text-xl leading-none font-bold', d.operates && 'text-(--brand-ink)')}>{fmtDate(d.iso, l, { day: 'numeric' })}</span>
              <span className="text-xs">{fmtDate(d.iso, l, { month: 'short' })}</span>
              <span className={cn('text-xs font-semibold', d.operates ? 'text-(--ink)' : '')}>
                {!d.operates ? t.x.noFlightDay : d.price != null ? money(d.price, 'SAR', l).replace(/\s/g, '\u00a0') : t.noFare}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-sm text-(--ink-muted)">{fill(t.datesNote, { date: seen })}</p>
    </section>
  );
}
