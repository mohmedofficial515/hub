/**
 * Piece 7. The reminder is a `RecentSearches` row (flights/history/recent-searches.tsx): on the home hero it is a
 * glass row inside the search panel, above the recent searches; on the results page it is the same row in the light
 * tone, above the cards. The cross hides the reminder on this device; the booking stays saved.
 */
import { Bookmark, ChevronLeft, History, MapPin, Plane, PlaneLanding, PlaneTakeoff, Search, CalendarDays, X } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';
import { PHOTOS, Photo, SitePage } from './site';

type Tone = 'glass' | 'light';

function DraftRow({ tone, guest, onContinue, onHide }: { tone: Tone; guest: boolean; onContinue: () => void; onHide: () => void }) {
  const t = useT(messages).banner;
  const glass = tone === 'glass';
  return (
    <section aria-labelledby={`draft-${tone}`} className="w-full">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 id={`draft-${tone}`} className={cn('flex items-center gap-1.5 text-xs font-bold tracking-wide', glass ? 'text-white/80' : 'text-ink-muted')}>
          <Bookmark className="size-3.5" aria-hidden />
          {glass ? t.heading : t.one}
        </h3>
        {guest ? (
          <span className={cn('text-xs font-medium', glass ? 'text-white/60' : 'text-ink-subtle')}>{t.deviceOnly}</span>
        ) : (
          <a href="#account" className={cn('text-xs font-bold hover:underline', glass ? 'text-white' : 'text-secondary dark:text-white')}>
            {t.more}
          </a>
        )}
      </div>
      <div
        className={cn(
          'flex items-stretch gap-1 rounded-2xl border transition-colors',
          glass ? 'border-white/15 bg-white/10 hover:bg-white/15' : 'border-border bg-card hover:border-border-strong',
        )}
      >
        <button type="button" onClick={onContinue} className="flex min-w-0 grow basis-0 cursor-pointer items-center gap-3 px-3 py-2 text-start">
          <span className="min-w-0 flex-1">
            <span className={cn('block text-sm font-bold', glass ? 'text-white' : 'text-foreground')}>
              {glass ? t.route : t.resultsSame}
            </span>
            <span className={cn('mt-0.5 block text-xs font-medium', glass ? 'text-white/70' : 'text-ink-muted')}>{t.line}</span>
            <span className={cn('mt-1 block text-xs font-medium', glass ? 'text-white/70' : 'text-ink-muted')}>{t.lastSeen}</span>
          </span>
          <span
            className={cn(
              'flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold',
              glass ? 'bg-white text-brand-ink' : 'bg-action text-white',
            )}
          >
            {t.continue}
            <ChevronLeft className="size-3.5 ltr:rotate-180" aria-hidden />
          </span>
        </button>
        <button
          type="button"
          onClick={onHide}
          aria-label={t.hide}
          title={t.hide}
          className={cn(
            'flex w-11 shrink-0 cursor-pointer items-center justify-center rounded-e-2xl transition-colors',
            glass ? 'text-white/60 hover:bg-white/10 hover:text-white' : 'text-ink-subtle hover:bg-surface-3 hover:text-ink',
          )}
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </section>
  );
}

/** The unchanged recent-searches block under it, one row. */
function RecentRow() {
  const t = useT(messages).banner;
  return (
    <section className="mt-4 w-full">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-white/80">
          <History className="size-3.5" aria-hidden />
          {t.recentTitle}
        </h3>
        <span className="text-xs font-bold text-white">{t.seeAll}</span>
      </div>
      <div className="flex items-stretch gap-1 rounded-2xl border border-white/15 bg-white/10">
        <span className="min-w-0 grow basis-0 px-3 py-2 text-start">
          <span className="block text-sm font-bold text-white">{t.recentRoute}</span>
          <span className="mt-0.5 block text-xs font-medium text-white/70">{t.recentLine}</span>
          <span className="mt-1 block text-xs font-bold text-white">{t.recentNow}</span>
        </span>
        <span className="flex w-9 shrink-0 items-center justify-center text-white/60">
          <X className="size-4" aria-hidden />
        </span>
      </div>
    </section>
  );
}

function GlassField({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
  return (
    <div className="flex min-h-[65px] flex-col justify-center gap-1 rounded-2xl border border-white/10 bg-white/10 px-4 py-2 backdrop-blur-md">
      <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-white/70">
        <Icon className="size-3.5" aria-hidden />
        {label}
      </span>
      <span className="text-sm font-medium text-white">{value}</span>
    </div>
  );
}

/** home/pill-search-bar.tsx inside the home hero. */
export function HomeWithReminder({ guest, hidden, onContinue, onHide }: { guest: boolean; hidden: boolean; onContinue: () => void; onHide: () => void }) {
  const t = useT(messages);
  const h = t.home;
  return (
    <SitePage>
      <section className="relative min-h-[900px] w-full overflow-hidden lg:min-h-[860px]">
        <Photo src={PHOTOS.home} />
        <div aria-hidden className="photo-scrim-full absolute inset-0" />
        <div className="relative z-10 container mx-auto flex flex-col-reverse gap-10 px-4 pt-28 pb-16 lg:flex-row lg:items-center lg:justify-between lg:pt-36">
          <div className="relative z-20 w-full shrink-0 lg:w-[420px] 2xl:w-[460px]">
            <div className="relative flex flex-col overflow-hidden rounded-3xl border border-white/20 bg-black/10 p-6 backdrop-blur-2xl lg:p-8">
              <h2 className="mb-3 text-lg font-bold tracking-wide text-white">{h.whereTitle}</h2>
              <p className="text-sm leading-relaxed font-medium text-white/80">{h.whereText}</p>
              <div className="mb-2 flex justify-center gap-3 py-4 pb-1">
                <span className="text-foreground dark:bg-secondary flex items-center gap-2.5 rounded-full border border-transparent bg-white px-4 py-2 text-xs font-semibold shadow-md">
                  <span className="bg-secondary h-1.5 w-1.5 rounded-full dark:bg-white" />
                  {h.tabFlights}
                </span>
                <span className="flex items-center gap-2.5 rounded-full border border-white/40 px-4 py-2 text-xs font-semibold text-white">
                  <span className="h-1.5 w-1.5 rounded-full border border-white/60" />
                  {h.tabHotels}
                </span>
              </div>
              <div className="flex w-full flex-col gap-3 px-3">
                <GlassField icon={PlaneTakeoff} label={h.from} value={h.fromValue} />
                <GlassField icon={PlaneLanding} label={h.to} value={h.toValue} />
                <GlassField icon={CalendarDays} label={h.dates} value={h.datesValue} />
                <span className="bg-action mt-1 flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-bold text-white shadow-md">
                  <Search className="size-4" aria-hidden />
                  {h.search}
                </span>
              </div>
              <div className="mt-4 px-3">
                {!hidden && <DraftRow tone="glass" guest={guest} onContinue={onContinue} onHide={onHide} />}
                <RecentRow />
              </div>
            </div>
          </div>
          <div className="max-w-xl text-start">
            <h1 className="text-5xl leading-tight font-bold text-white drop-shadow-lg md:text-6xl">{h.title}</h1>
            <p className="mt-5 text-base leading-relaxed text-white/90 md:text-xl">{h.text}</p>
            <Plane className="mt-6 hidden size-8 text-white/40 lg:block rtl:-scale-x-100" aria-hidden />
          </div>
        </div>
      </section>
    </SitePage>
  );
}

/** The same row in the light tone, for the results column. */
export function ResultsReminder({ guest, onContinue, onHide }: { guest: boolean; onContinue: () => void; onHide: () => void }) {
  return <DraftRow tone="light" guest={guest} onContinue={onContinue} onHide={onHide} />;
}
