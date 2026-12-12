/** The airline departure board and the month selector of v3-fare-board. */
import { useRef, useState } from 'react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import { commonMessages } from '../../common/i18n';
import { fill } from '../../common/data';
import { duration, type RouteData } from '../../common/route';
import { SectionHead } from '../../common/ui';
import { focusRing } from '../../../home/v3-departure-line/parts/field';
import type { Messages } from '../i18n';

export function Board({ t, data }: { t: Messages; data: RouteData }) {
  const locale = useLocale();
  if (!data.airlines.length) return null;
  const a = t.airlines;
  return (
    <section aria-labelledby="board-title">
      <SectionHead id="board-title" title={a.title} lead={a.lead} />
      <div className="overflow-hidden rounded-2xl bg-(--surface-brand) text-(--on-brand)">
        <div className="flex items-center justify-between gap-3 border-b border-(--line-on-brand) px-4 py-3 sm:px-6">
          <p className="text-base font-bold">{t.board.title}</p>
          <p className="truncate text-sm text-(--on-brand-muted)">{t.board.caption}</p>
        </div>
        <div className="hidden grid-cols-[5rem_minmax(0,1fr)_8rem_minmax(0,14rem)] gap-4 border-b border-(--line-on-brand) px-6 py-2 text-sm text-(--on-brand-muted) md:grid" aria-hidden>
          <span />
          <span>{a.airline}</span>
          <span>{a.duration}</span>
          <span>{a.frequency}</span>
        </div>
        <ul className="divide-y divide-(--line-on-brand)">
          {data.airlines.map((x) => {
            const days = Math.min(7, Math.ceil(x.perWeek / (x.perWeek >= 7 ? x.perWeek / 7 : 1)));
            return (
              <li key={x.code} className="grid grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-4 sm:px-6 md:grid-cols-[5rem_minmax(0,1fr)_8rem_minmax(0,14rem)] md:gap-x-4">
                <span translate="no" dir="ltr" className="tnum text-2xl font-bold text-(--highlight) md:text-3xl">
                  {x.code}
                </span>
                <span className="text-lg font-bold">{x.name[locale]}</span>
                <span className="tnum text-end text-base font-semibold md:text-start">
                  <span className="sr-only">{a.duration}: </span>
                  {duration(x.minutes, locale)}
                </span>
                <div className="col-span-3 flex flex-wrap items-center gap-x-3 gap-y-1 md:col-span-1">
                  <span className="flex gap-1" role="img" aria-label={`${t.board.weekDots}: ${fill(t.board.days, { n: Math.min(7, days) })}`}>
                    {Array.from({ length: 7 }, (_, i) => (
                      <span key={i} className={cn('size-2.5 rounded-sm', i < days ? 'bg-(--on-brand)' : 'border border-(--on-brand-muted) opacity-60')} />
                    ))}
                  </span>
                  <span className="text-sm text-(--on-brand-muted)">
                    {x.perWeek >= 7 && <span className="font-semibold text-(--on-brand)">{a.daily} · </span>}
                    <span className="tnum">{fill(a.perWeek, { n: x.perWeek })}</span>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const TODAY_MONTH = 10; // November in the fixed lab "today"

export function MonthPicker({ t, data }: { t: Messages; data: RouteData }) {
  const locale = useLocale();
  const c = commonMessages[locale];
  const [sel, setSel] = useState(TODAY_MONTH);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  if (!data.months) return null;
  const months = data.months;
  const idx = months.map((m) => m.index).filter((n): n is number => n != null);
  const avg = idx.reduce((s, n) => s + n, 0) / idx.length;
  const max = Math.max(...idx);
  const m = months[sel];
  const diff = m.index == null ? null : Math.round(((m.index - avg) / avg) * 100);

  const move = (to: number) => {
    const n = (to + 12) % 12;
    setSel(n);
    refs.current[n]?.focus();
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const rtl = document.documentElement.dir === 'rtl';
    if (e.key === 'ArrowRight') move(i + (rtl ? -1 : 1));
    else if (e.key === 'ArrowLeft') move(i + (rtl ? 1 : -1));
    else if (e.key === 'Home') move(0);
    else if (e.key === 'End') move(11);
    else return;
    e.preventDefault();
  };

  return (
    <section aria-labelledby="when-title">
      <SectionHead id="when-title" title={t.when.title} lead={t.when.lead} />
      <div className="rounded-2xl border border-(--line) bg-(--card) p-4 sm:p-6">
        <div role="tablist" aria-label={t.monthsTablist} className="grid grid-cols-6 gap-1.5 sm:gap-2 lg:grid-cols-12">
          {months.map((mm, i) => {
            const on = i === sel;
            return (
              <button
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                role="tab"
                id={`m-tab-${i}`}
                aria-selected={on}
                aria-controls="m-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setSel(i)}
                onKeyDown={(e) => onKey(e, i)}
                className={cn(
                  'flex min-h-24 flex-col items-center justify-end gap-1 rounded-xl border px-1 pt-2 pb-2 text-center',
                  on ? 'border-(--brand-ink) bg-(--surface-2)' : 'border-transparent hover:bg-(--surface-2)',
                  focusRing,
                )}
              >
                <span className="flex h-10 w-full items-end justify-center" aria-hidden>
                  {mm.index != null && (
                    <span
                      className={cn('w-3/5 max-w-6 rounded-t-sm', on ? 'bg-(--brand-ink)' : mm.level === 'best' ? 'bg-(--action)' : 'bg-(--border-strong)')}
                      style={{ height: `${Math.round((mm.index / max) * 100)}%` }}
                    />
                  )}
                </span>
                <span className="text-sm font-bold text-(--ink)">{c.monthsShort[i].slice(0, locale === 'ar' ? 4 : 3)}</span>
                <span className={cn('text-xs font-semibold', mm.level === 'best' ? 'text-(--action-text)' : 'text-(--ink-muted)')}>{c.levels[mm.level]}</span>
              </button>
            );
          })}
        </div>
        <div id="m-panel" role="tabpanel" aria-labelledby={`m-tab-${sel}`} tabIndex={0} className={cn('mt-5 rounded-xl bg-(--surface-2) p-4 sm:p-5', focusRing)}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="text-xl font-bold text-(--brand-ink)">{c.monthsLong[sel]}</h3>
            <span className="rounded-md bg-(--card) px-2 py-0.5 text-sm font-bold text-(--ink) ring-1 ring-(--line)">{c.levels[m.level]}</span>
            <span className="rounded-md bg-(--surface-3) px-2 py-0.5 text-xs font-bold text-(--ink)">{c.indicative}</span>
          </div>
          <p className="mt-2 max-w-prose text-base leading-relaxed text-(--ink)">{t.monthNotes[sel]}</p>
          <p className="mt-2 text-base font-semibold text-(--brand-ink)">
            {diff == null ? t.when.noData : Math.abs(diff) < 3 ? t.when.average : diff < 0 ? fill(t.when.cheaper, { n: Math.abs(diff) }) : fill(t.when.dearer, { n: diff })}
            {diff != null && <span className="font-normal text-(--ink-muted)"> · {t.when.vsYear}</span>}
          </p>
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-(--ink-muted)">{t.when.bars}</p>
        </div>
      </div>
    </section>
  );
}
