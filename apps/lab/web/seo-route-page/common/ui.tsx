/**
 * Small pieces shared by the four SEO versions: breadcrumbs, the dated price stamp (with its two fallbacks),
 * the collapsible FAQ, the 12-month demand strip, the indicative price bars and link chips.
 * Every string comes in through props, so the versions keep all text in their own i18n.ts.
 */
import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight, SearchX } from 'lucide-react';
import { useLocale, type Locale } from '@lab/i18n';
import { cn } from '@lab/utils';
import { focusRing } from '../../home/v3-departure-line/parts/field';
import { money, shortDate } from '../../home/v3-departure-line/parts/format';
import { commonMessages } from './i18n';
import { daysBetween, fareState, fill, TODAY, type FarePoint, type Level, type MonthInfo } from './data';

export const container = 'mx-auto w-full max-w-[80rem] px-4 sm:px-6 lg:px-8';

/* ---------------- breadcrumbs (a real ordered list, ready for BreadcrumbList) ---------------- */

export function Breadcrumbs({ items, label, onBrand }: { items: Array<{ label: string; href?: string }>; label: string; onBrand?: boolean }) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-sm">
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1">
              {last ? (
                <span aria-current="page" className={cn('font-semibold', onBrand ? 'text-(--on-brand)' : 'text-(--ink)')}>
                  {it.label}
                </span>
              ) : (
                <a
                  href={it.href ?? '#'}
                  className={cn(
                    'inline-flex min-h-11 items-center rounded-md px-1 underline-offset-4 hover:underline',
                    onBrand ? 'text-(--on-brand-muted) hover:text-(--on-brand)' : 'text-(--ink-muted) hover:text-(--ink)',
                    focusRing,
                    onBrand && 'focus-visible:outline-(--on-brand)',
                  )}
                >
                  {it.label}
                </a>
              )}
              {!last && <ChevronRight className={cn('size-4 rtl:-scale-x-100', onBrand ? 'text-(--on-brand-muted)' : 'text-(--ink-subtle)')} aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------------- price stamp ---------------- */

function ago(days: number, locale: Locale): string {
  const p = commonMessages[locale].price;
  if (days <= 0) return p.today;
  if (days === 1) return p.yesterday;
  if (days === 2) return p.two;
  return fill(days <= 10 ? p.few : p.many, { n: days });
}

/**
 * "From $118 · seen 19 Nov · 2 days ago". A fare older than 30 days or missing becomes a plain fallback with the
 * search button instead; there is never a price without its date.
 */
export function PriceStamp({
  fare,
  tone = 'card',
  className,
  compact,
}: {
  fare: FarePoint | null | undefined;
  tone?: 'card' | 'brand';
  className?: string;
  compact?: boolean;
}) {
  const locale = useLocale();
  const p = commonMessages[locale].price;
  const state = fareState(fare);
  const brand = tone === 'brand';
  const muted = brand ? 'text-(--on-brand-muted)' : 'text-(--ink-muted)';

  if (state !== 'fresh' || !fare) {
    return (
      <div className={cn('flex items-start gap-3', className)} role="note">
        <SearchX className={cn('mt-0.5 size-5 shrink-0', muted)} aria-hidden />
        <div className="min-w-0">
          <p className={cn('text-base font-bold', brand ? 'text-(--on-brand)' : 'text-(--brand-ink)')}>
            {state === 'stale' ? p.staleTitle : p.noneTitle}
          </p>
          <p className={cn('mt-1 max-w-prose text-sm leading-relaxed', muted)}>{state === 'stale' ? p.staleBody : p.noneBody}</p>
        </div>
      </div>
    );
  }
  const days = daysBetween(fare.seenAt, TODAY);
  return (
    <div className={className}>
      <p className={cn('text-sm font-semibold', muted)}>{p.from}</p>
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <span
          dir="ltr"
          translate="no"
          className={cn('tnum font-bold leading-none', compact ? 'text-3xl' : 'text-4xl sm:text-5xl', brand ? 'text-(--on-brand)' : 'text-(--brand-ink)')}
        >
          {money(fare.amount, fare.currency).replace(/\.00$/, '')}
        </span>
        <span className={cn('tnum text-sm font-semibold', muted)}>
          <time dateTime={fare.seenAt}>{fill(p.seen, { date: shortDate(fare.seenAt, locale) })}</time>
          {' · '}
          {ago(days, locale)}
        </span>
      </p>
      {!compact && <p className={cn('mt-2 max-w-md text-sm leading-relaxed', muted)}>{p.note}</p>}
    </div>
  );
}

/* ---------------- section heading ---------------- */

export function SectionHead({ id, title, lead, aside }: { id: string; title: string; lead?: string; aside?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div className="min-w-0">
        <h2 id={id} className="text-2xl leading-snug font-bold text-(--brand-ink) md:text-3xl">
          {title}
        </h2>
        {lead && <p className="mt-1 max-w-2xl text-base leading-relaxed text-(--ink-muted)">{lead}</p>}
      </div>
      {aside}
    </header>
  );
}

/* ---------------- FAQ ---------------- */

export function Faq({ items, defaultOpen = 0, idBase }: { items: Array<{ q: string; a: string }>; defaultOpen?: number | null; idBase: string }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  return (
    <div className="divide-y divide-(--line) rounded-2xl border border-(--line) bg-(--card)">
      {items.map((it, i) => {
        const isOpen = open === i;
        const bid = `${idBase}-q${i}`;
        return (
          <div key={i}>
            <h3>
              <button
                type="button"
                id={bid}
                aria-expanded={isOpen}
                aria-controls={`${bid}-a`}
                onClick={() => setOpen(isOpen ? null : i)}
                className={cn('flex min-h-14 w-full items-center justify-between gap-4 px-4 py-3 text-start text-base font-bold text-(--brand-ink) hover:bg-(--surface-2) sm:px-5', focusRing, 'focus-visible:outline-offset-[-2px]', i === 0 && 'rounded-t-2xl', i === items.length - 1 && !isOpen && 'rounded-b-2xl')}
              >
                <span>{it.q}</span>
                <ChevronDown className={cn('size-5 shrink-0 text-(--ink-muted) transition-transform duration-200', isOpen && 'rotate-180')} aria-hidden />
              </button>
            </h3>
            <div id={`${bid}-a`} role="region" aria-labelledby={bid} className={cn('grid transition-[grid-template-rows] duration-200', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
              <div className="overflow-hidden">
                <p className="max-w-prose px-4 pb-4 text-base leading-relaxed text-(--ink) sm:px-5">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- demand strip and indicative price bars ---------------- */

const levelStyle: Record<Level, string> = {
  best: 'bg-(--action-soft) border-(--action-text) text-(--action-text)',
  good: 'bg-(--surface-2) border-(--line) text-(--ink)',
  busy: 'bg-(--highlight-soft) border-(--line) text-(--ink)',
  peak: 'bg-(--surface-3) border-(--border-strong) text-(--ink)',
};

export function MonthStrip({ months, labels, levels, legendTitle }: { months: MonthInfo[]; labels: readonly string[]; levels: Record<Level, string>; legendTitle: string }) {
  return (
    <div>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-12">
        {months.map((m, i) => (
          <li key={i} className={cn('flex min-h-16 flex-col items-center justify-center rounded-xl border px-1 py-2 text-center', levelStyle[m.level], m.level === 'best' && 'border-2')}>
            <span className="text-sm font-bold">{labels[i]}</span>
            <span className="text-xs font-semibold">{levels[m.level]}</span>
          </li>
        ))}
      </ul>
      <p className="sr-only">{legendTitle}</p>
    </div>
  );
}

/** Bars of the fare index per month. Always labelled indicative by the caller; months without data stay empty. */
export function PriceBars({ months, labels, caption, noData, selected }: { months: MonthInfo[]; labels: readonly string[]; caption: string; noData: string; selected?: number }) {
  const max = Math.max(...months.map((m) => m.index ?? 0), 1);
  const uid = useId();
  return (
    <figure>
      <div role="img" aria-label={caption} className="flex h-36 items-end gap-1 sm:gap-2" id={uid}>
        {months.map((m, i) => (
          <div key={i} className="flex h-full flex-1 flex-col justify-end">
            {m.index == null ? (
              <span title={noData} className="h-1 rounded-full border-t border-dashed border-(--border-strong)" />
            ) : (
              <span
                className={cn('block w-full rounded-t-md', i === selected ? 'bg-(--brand-ink)' : m.level === 'best' ? 'bg-(--action)' : 'bg-(--border-strong)')}
                style={{ height: `${Math.round((m.index / max) * 100)}%` }}
              />
            )}
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-1 sm:gap-2" aria-hidden>
        {labels.map((l, i) => (
          <span key={i} className={cn('flex-1 text-center text-xs', i === selected ? 'font-bold text-(--ink)' : 'text-(--ink-muted)')}>
            {l.slice(0, 3)}
          </span>
        ))}
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-(--ink-muted)">{caption}</figcaption>
    </figure>
  );
}

/* ---------------- chips ---------------- */

export function Chips({ items, label }: { items: Array<{ label: string; href?: string; meta?: string }>; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2">
      {items.map((c, i) => (
        <li key={i}>
          <a
            href={c.href ?? '#'}
            className={cn('inline-flex min-h-11 items-center gap-2 rounded-full border border-(--border-strong) bg-(--card) px-4 text-sm font-semibold text-(--brand-ink) hover:bg-(--surface-2)', focusRing)}
          >
            <span>{c.label}</span>
            {c.meta && (
              <span dir="ltr" translate="no" className="tnum text-xs font-medium text-(--ink-muted)">
                {c.meta}
              </span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** A section with no data renders nothing in the page; this is only the note shown in the lab when `?notes=1`. */
export function Hideable({ show, children }: { show: boolean; children: ReactNode }) {
  return show ? <>{children}</> : null;
}
