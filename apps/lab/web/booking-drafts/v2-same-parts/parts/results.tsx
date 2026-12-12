/**
 * The results page as on develop, simplified (features/flights/index.tsx): hero, the modify bar, the filter sidebar
 * on large screens, `FilterResultsBar`, then `FlightCard`s (carrier panel · slice route · book panel · fare details).
 * Piece 5 puts a `ResultsMessage` above the cards; piece 7 puts the reminder row there.
 */
import type { ReactNode } from 'react';
import {
  CircleCheck,
  CircleAlert,
  ChevronDown,
  Clock,
  Moon,
  Plane,
  PlaneTakeoff,
  Search,
  SlidersHorizontal,
  Sun,
  Sunrise,
  Sunset,
  Trash2,
} from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { sar } from './data';
import { HeroBanner, PHOTOS, SitePage } from './site';

interface Offer {
  code: string;
  airline: string;
  departs: string;
  arrives: string;
  duration: string;
  price: number;
  refundable: boolean;
}

function useOffers(): Offer[] {
  const t = useT(messages).data;
  return [
    { code: 'XY', airline: t.airline, departs: '18:10', arrives: '22:25', duration: '5h 15m', price: 2390, refundable: false },
    { code: 'MS', airline: t.airline2, departs: '19:40', arrives: '23:50', duration: '5h 10m', price: 2655, refundable: true },
  ];
}

/** flight-card.tsx with one slice. */
function FlightCard({ offer }: { offer: Offer }) {
  const t = useT(messages);
  const r = t.results;
  const locale = useLocale();
  return (
    <div className="group relative z-0 w-full">
      <div className="border-border bg-card hover:border-border-strong relative overflow-hidden rounded-2xl border transition-[border-color,box-shadow] duration-200 hover:shadow-md dark:shadow-none">
        <div className="divide-border flex flex-col divide-y lg:flex-row lg:divide-x lg:divide-y-0 rtl:lg:divide-x-reverse">
          <div className="flex shrink-0 flex-row items-center gap-3 p-4 sm:p-5 lg:w-44 lg:flex-col lg:justify-center lg:text-center">
            <div className="border-border text-ink-muted flex size-12 shrink-0 items-center justify-center rounded-lg border bg-white p-2 text-sm font-bold sm:size-16">
              {offer.code}
            </div>
            <div className="min-w-0 flex-1 text-start lg:flex-none lg:text-center">
              <p className="text-brand-ink truncate text-sm font-bold tracking-tight">{offer.airline}</p>
              <p className="text-ink-muted mt-0.5 truncate text-xs font-medium">{r.economy}</p>
            </div>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center px-4 py-5 sm:p-6">
            <div className="mx-auto flex w-full max-w-2xl flex-row items-center justify-between gap-2 sm:gap-4">
              <div className="shrink-0 text-center sm:min-w-[100px]">
                <span className="text-ink-muted mb-1 block text-xs font-medium">{t.data.date1}</span>
                <h4 className="text-brand-ink mb-1 text-2xl font-semibold tracking-tighter tabular-nums sm:text-4xl">{offer.departs}</h4>
                <span className="border-border/50 bg-surface-3/80 text-ink rounded-md border px-2 py-0.5 text-sm font-medium">RUH</span>
              </div>
              <div className="relative flex min-w-0 flex-1 flex-col items-center px-1 py-2 sm:px-8">
                <span className="bg-secondary/15 text-2xs text-ink z-10 mb-2 inline-block rounded-full px-2 py-0.5 font-semibold tracking-wide whitespace-nowrap sm:mb-3 sm:text-xs" dir="ltr">
                  {offer.duration}
                </span>
                <div className="relative flex h-4 w-full items-center justify-center">
                  <div className="border-border-strong pointer-events-none absolute w-full border-t border-dashed" />
                  <div className="text-secondary border-border bg-card absolute inset-0 m-auto flex h-6 w-6 items-center justify-center rounded-full border">
                    <Plane className="size-3.5 rtl:-scale-x-100" />
                  </div>
                </div>
                <span className="text-ink-muted mt-2 text-center text-xs font-medium sm:mt-3">{t.checkout.direct}</span>
              </div>
              <div className="shrink-0 text-center sm:min-w-[100px]">
                <span className="text-ink-muted mb-1 block text-xs font-medium">{t.data.date1}</span>
                <h4 className="text-brand-ink mb-2 text-2xl font-semibold tracking-tighter tabular-nums sm:text-4xl">{offer.arrives}</h4>
                <span className="border-border/50 bg-surface-3/80 text-ink rounded-md border px-2 py-0.5 text-sm font-medium">IST</span>
              </div>
            </div>
          </div>
          <div className="bg-surface-2/70 flex shrink-0 flex-row flex-wrap items-center justify-between gap-x-4 gap-y-3 p-4 sm:p-5 lg:w-56 lg:flex-col lg:items-stretch lg:justify-center lg:gap-4 lg:p-6">
            <div className="flex flex-col gap-1 lg:items-center lg:text-center">
              <span className="text-ink-muted text-xs font-medium">{r.totalPrice}</span>
              <span className="text-brand-ink text-2xl leading-none font-bold tracking-tight tabular-nums lg:text-3xl" dir="ltr">
                {sar(offer.price, locale)}
              </span>
              <span
                className={cn(
                  'mt-1 inline-flex w-fit items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold lg:mx-auto',
                  offer.refundable ? 'border-success/40 bg-success-soft text-success-ink' : 'border-danger/40 bg-danger-soft text-danger-ink',
                )}
              >
                {offer.refundable ? <CircleCheck className="h-3.5 w-3.5" aria-hidden /> : <CircleAlert className="h-3.5 w-3.5" aria-hidden />}
                {offer.refundable ? r.refundable : r.nonRefundable}
              </span>
            </div>
            <button
              type="button"
              className="bg-action hover:bg-action-hover flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md px-5 text-sm font-bold text-white transition-colors sm:w-auto lg:w-full"
            >
              {r.bookNow}
            </button>
          </div>
        </div>
        <button
          type="button"
          className="border-border bg-surface-2/40 text-ink hover:bg-surface-2 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 border-t text-sm font-semibold transition-colors dark:bg-transparent"
        >
          {r.fareDetails}
          <ChevronDown className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** The filter sidebar, reduced to the groups the saved search set (the active ones keep their selected look). */
function FilterSidebar() {
  const r = useT(messages).results;
  const tile = (label: string, Icon: typeof Sun, active?: boolean) => (
    <span
      key={label}
      className={cn(
        'flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold',
        active ? 'border-secondary bg-secondary/10 text-secondary' : 'border-border text-ink-muted',
      )}
    >
      <Icon className="size-4" aria-hidden />
      {label}
    </span>
  );
  return (
    <div className="border-border bg-card space-y-7 rounded-2xl border p-5">
      <div>
        <p className="text-brand-ink mb-3 flex items-center gap-2 text-sm font-bold">
          <SlidersHorizontal className="text-secondary size-4" aria-hidden />
          {r.stops}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <span className="border-secondary bg-secondary/10 text-secondary rounded-xl border px-3 py-2.5 text-center text-xs font-semibold">{r.direct}</span>
          <span className="border-border text-ink-muted rounded-xl border px-3 py-2.5 text-center text-xs font-semibold">{r.oneStop}</span>
        </div>
      </div>
      <div>
        <p className="text-brand-ink mb-3 flex items-center gap-2 text-sm font-bold">
          <Clock className="text-secondary size-4" aria-hidden />
          {r.departTime}
        </p>
        <div className="grid grid-cols-4 gap-2">
          {tile(r.night, Moon)}
          {tile(r.morning, Sunrise)}
          {tile(r.afternoon, Sun)}
          {tile(r.evening, Sunset, true)}
        </div>
      </div>
    </div>
  );
}

/** components/shared/filter-results-bar.tsx: the count tile, the title and the sort. */
function ResultsBar() {
  const r = useT(messages).results;
  return (
    <div className="border-border bg-card rounded-2xl border">
      <div className="flex flex-wrap items-center gap-4 p-4 md:p-5">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="bg-secondary/10 text-brand-ink flex size-11 shrink-0 items-center justify-center rounded-lg text-xl font-bold tabular-nums">14</div>
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-brand-ink text-base font-bold tracking-tight md:text-lg">{r.route}</h2>
            <span className="text-ink-muted truncate text-xs font-medium">{r.found}</span>
          </div>
        </div>
        <span className="border-border bg-surface-2 text-ink flex h-11 items-center gap-2 rounded-lg border px-3 text-sm font-semibold">
          {r.sort}
          <ChevronDown className="size-4" aria-hidden />
        </span>
      </div>
    </div>
  );
}

/** The modify bar under the hero: the saved search, ready to change. */
function ModifyBar() {
  const r = useT(messages).results;
  return (
    <div className="border-border bg-card flex flex-wrap items-center gap-3 rounded-2xl border p-3 shadow-sm sm:p-4">
      <span className="bg-secondary/10 text-secondary flex h-11 w-11 shrink-0 items-center justify-center rounded-lg">
        <PlaneTakeoff className="size-5 rtl:-scale-x-100" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-brand-ink truncate text-sm font-bold">{r.route}</p>
        <p className="text-ink-muted truncate text-xs font-medium">{r.meta}</p>
      </div>
      <button type="button" className="border-border text-ink hover:bg-surface-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-4 text-sm font-bold">
        <Search className="size-4" aria-hidden />
        {r.modify}
      </button>
    </div>
  );
}

/** results-message.tsx: the centred notice of the results column (here neutral, with "what we kept" under the text). */
export function GoneMessage({ onDelete }: { onDelete: () => void }) {
  const t = useT(messages);
  return (
    <div className="border-border/80 bg-card relative isolate flex flex-col items-center overflow-hidden rounded-2xl border px-6 py-14 text-center">
      <svg aria-hidden viewBox="0 0 320 60" fill="none" className="text-secondary/40 pointer-events-none absolute top-10 -z-10 w-full max-w-sm">
        <path d="M4 52C70 4 250 4 316 52" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 8" />
      </svg>
      <div className="bg-secondary/5 mb-6 flex h-24 w-24 items-center justify-center rounded-full">
        <div className="bg-secondary/10 text-secondary ring-secondary/20 flex h-[72px] w-[72px] items-center justify-center rounded-full shadow-sm ring-1">
          <PlaneTakeoff className="h-8 w-8 rtl:-scale-x-100" />
        </div>
      </div>
      <h3 className="text-brand-ink text-xl font-bold tracking-tight">{t.gone.title}</h3>
      <p className="text-ink-muted mt-2 max-w-md text-sm leading-relaxed">{t.gone.text}</p>
      <div className="mt-5 flex flex-col items-center gap-2">
        <span className="text-ink-muted text-xs font-bold">{t.gone.kept}</span>
        <ul className="flex flex-wrap justify-center gap-2">
          {t.results.keptChips.map((chip) => (
            <li key={chip} className="bg-secondary/10 text-secondary rounded-full px-3 py-1 text-xs font-bold">
              {chip}
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        onClick={onDelete}
        className="text-ink-muted hover:text-danger-ink hover:bg-danger-soft mt-6 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-4 text-sm font-bold transition-colors"
      >
        <Trash2 className="size-4" aria-hidden />
        {t.gone.delete}
      </button>
    </div>
  );
}

/** features/flights/index.tsx, simplified. `top` sits above the cards (piece 5 message, piece 7 reminder). */
export function ResultsFrame({ top }: { top?: ReactNode }) {
  const r = useT(messages).results;
  const offers = useOffers();
  return (
    <SitePage>
      <HeroBanner title={r.heroTitle} crumbs={[r.heroTitle]} photo={PHOTOS.results} heightClass="h-[300px] md:h-[340px]" />
      <div className="relative z-20 container mx-auto -mt-28 mb-12 space-y-6 px-4">
        <ModifyBar />
        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="hidden w-full shrink-0 lg:block lg:w-1/4">
            <FilterSidebar />
          </div>
          <div className="w-full min-w-0 flex-1 space-y-6">
            <ResultsBar />
            {top}
            {offers.map((offer) => (
              <FlightCard key={offer.code} offer={offer} />
            ))}
          </div>
        </div>
      </div>
    </SitePage>
  );
}
