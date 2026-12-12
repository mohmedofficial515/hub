/** Sections of v2-route-dossier below the search card. A section whose data is missing returns null. */
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import { commonMessages } from '../../common/i18n';
import { fill, type Level } from '../../common/data';
import { duration, type RouteData } from '../../common/route';
import { container, MonthStrip, PriceBars, SectionHead } from '../../common/ui';
import type { Messages } from '../i18n';

export function FactBar({ t, data }: { t: Pick<Messages, 'facts' | 'typical' | 'km' | 'nonstopYes' | 'factsTitle'>; data: RouteData }) {
  const locale = useLocale();
  const weekly = data.airlines.reduce((n, a) => n + a.perWeek, 0);
  const facts: Array<[string, string]> = [
    [t.facts.duration, fill(t.typical, { d: duration(data.minutes, locale) })],
    [t.facts.distance, fill(t.km, { n: data.distanceKm.toLocaleString('en') })],
    [t.facts.nonstop, data.nonstop ? t.nonstopYes : '-'],
  ];
  if (data.airlines.length) facts.push([t.facts.airlines, String(data.airlines.length)], [t.facts.weekly, `${weekly}`]);
  return (
    <section aria-label={t.factsTitle} className={cn(container, 'pt-6 lg:pt-8')}>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-(--line) bg-(--line) sm:grid-cols-3 lg:grid-cols-5">
        {facts.map(([k, v], i) => (
          <div key={i} className={cn('bg-(--card) px-4 py-3', facts.length % 2 === 1 && i === facts.length - 1 && 'col-span-2 sm:col-span-1')}>
            <dt className="text-sm text-(--ink-muted)">{k}</dt>
            <dd className="tnum mt-0.5 text-lg font-bold text-(--brand-ink)">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Airlines({ t, data }: { t: Messages; data: RouteData }) {
  const locale = useLocale();
  if (!data.airlines.length) return null;
  const a = t.airlines;
  return (
    <section aria-labelledby="airlines-title">
      <SectionHead id="airlines-title" title={a.title} lead={a.lead} />
      <div className="overflow-hidden rounded-2xl border border-(--line) bg-(--card)">
        <div className="hidden grid-cols-[minmax(0,2fr)_1fr_1.4fr] gap-4 border-b border-(--line) bg-(--surface-2) px-5 py-2.5 text-sm font-semibold text-(--ink-muted) md:grid" aria-hidden>
          <span>{a.airline}</span>
          <span>{a.duration}</span>
          <span>{a.frequency}</span>
        </div>
        <ul className="divide-y divide-(--line)">
          {data.airlines.map((x) => (
            <li key={x.code} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 px-4 py-3.5 sm:px-5 md:grid-cols-[minmax(0,2fr)_1fr_1.4fr] md:gap-4">
              <div className="col-span-2 flex items-center gap-3 md:col-span-1">
                <span translate="no" className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-(--surface-3) text-sm font-bold text-(--brand-ink)">
                  {x.code}
                </span>
                <span className="text-base font-bold text-(--brand-ink)">{x.name[locale]}</span>
              </div>
              <span className="tnum text-base text-(--ink)">
                <span className="text-(--ink-muted) md:sr-only">{a.duration}: </span>
                {duration(x.minutes, locale)}
              </span>
              <span className="text-base text-(--ink)">
                <span className="text-(--ink-muted) md:sr-only">{a.frequency}: </span>
                {x.perWeek >= 7 && <span className="font-semibold">{a.daily} · </span>}
                <span className="tnum">{fill(a.perWeek, { n: x.perWeek })}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function WhenToGo({ t, data }: { t: Messages; data: RouteData }) {
  const locale = useLocale();
  const c = commonMessages[locale];
  if (!data.months) return null;
  const levels: Record<Level, string> = c.levels;
  return (
    <section aria-labelledby="when-title">
      <SectionHead id="when-title" title={t.when.title} lead={t.when.lead} />
      <MonthStrip months={data.months} labels={c.monthsShort} levels={levels} legendTitle={t.when.legend} />
      <div className="mt-6 rounded-2xl border border-(--line) bg-(--card) p-4 sm:p-5">
        <p className="mb-4 flex items-center gap-2 text-base font-bold text-(--brand-ink)">
          <span className="rounded-md bg-(--surface-3) px-2 py-0.5 text-xs font-bold text-(--ink)">{c.indicative}</span>
          {t.when.barsTitle}
        </p>
        <PriceBars months={data.months} labels={c.monthsShort} caption={t.when.bars} noData={t.when.noData} />
      </div>
    </section>
  );
}
