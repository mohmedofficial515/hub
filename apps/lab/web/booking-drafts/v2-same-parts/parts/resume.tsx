/**
 * Pieces 3 and 4. Resuming a saved booking with the parts the checkout already has:
 * `OfferSearchingDialog` with new words while the airline is asked again, `PriceChangeDialog` for a higher price
 * (and a fare-type variant of it), then an info `Notice` listing every change that stays at the top of the step.
 */
import { ArrowRight, Loader2, TriangleAlert, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@web/components/ui/dialog';
import { useLocale, useT } from '@lab/i18n';
import { messages } from '../i18n';
import { sar, TOTALS, type Scenario } from './data';
import { IconBadge, Notice } from './ui';

const keepStoryboard = (event: { target: EventTarget | null; preventDefault: () => void }) => {
  if ((event.target as HTMLElement | null)?.closest('[data-storyboard]')) event.preventDefault();
};

/** booking-dialogs.tsx `OfferSearchingDialog`: not dismissable, it is short. */
export function CheckingDialog({ open }: { open: boolean }) {
  const t = useT(messages).resume;
  return (
    <Dialog open={open} modal={false}>
      <DialogContent
        showCloseButton={false}
        onInteractOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => event.preventDefault()}
      >
        <DialogHeader className="items-center gap-3 text-center sm:text-center">
          <IconBadge tone="info">
            <Loader2 className="size-6 animate-spin motion-reduce:animate-none" />
          </IconBadge>
          <DialogTitle>{t.checking}</DialogTitle>
          <DialogDescription role="status" className="leading-relaxed">
            {t.checkingText}
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

/** price-change-dialog.tsx: a higher price, or (new variant) another fare type on the same flights. */
export function ResumePriceDialog({
  scenario,
  open,
  onConfirm,
  onCancel,
}: {
  scenario: 'up' | 'brand';
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const t = useT(messages).change;
  const locale = useLocale();
  const brand = scenario === 'brand';
  const before = brand ? t.brandBefore : sar(TOTALS.same.total, locale);
  const after = brand ? t.brandAfter : sar(TOTALS.up.total, locale);
  return (
    <Dialog open={open} modal={false} onOpenChange={(next) => !next && onCancel()}>
      <DialogContent onInteractOutside={keepStoryboard}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 leading-snug">
            <TriangleAlert className="text-warning-ink size-5 shrink-0" /> {brand ? t.brandTitle : t.dialogTitle}
          </DialogTitle>
          <DialogDescription className="leading-relaxed">{brand ? t.brandText : t.dialogText}</DialogDescription>
        </DialogHeader>
        <div className="border-border bg-surface-2 flex items-center justify-center gap-4 rounded-md border px-4 py-4">
          <span className="min-w-0 text-center">
            <span className="text-ink-muted block text-xs font-semibold">{t.was}</span>
            <s className="text-ink-muted text-lg font-semibold">{before}</s>
          </span>
          <ArrowRight className="text-ink-muted size-4 shrink-0 rtl:rotate-180" aria-hidden />
          <span className="min-w-0 text-center">
            <span className="text-ink-muted block text-xs font-semibold">{t.now}</span>
            <strong className="text-warning-ink text-xl font-bold">{after}</strong>
          </span>
        </div>
        {brand && (
          <dl className="border-border divide-border divide-y rounded-md border text-sm">
            {t.brandDiff.map(([label, was, now]) => (
              <div key={label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5">
                <dt className="text-ink-muted">{label}</dt>
                <dd className="text-ink flex items-center gap-2 font-semibold">
                  <s className="text-ink-muted font-medium">{was}</s>
                  <ArrowRight className="text-ink-muted size-3.5 rtl:rotate-180" aria-hidden />
                  {now}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <p className="text-ink-muted text-sm">{t.dialogNote}</p>
        <DialogFooter className="gap-3">
          <button type="button" onClick={onCancel} className="border-border text-ink min-h-11 cursor-pointer rounded-md border px-5 py-2 text-sm font-bold sm:min-h-0">
            {t.other}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="bg-action hover:bg-action-hover min-h-11 cursor-pointer rounded-md px-5 py-2 text-sm font-bold text-white sm:min-h-0"
          >
            {brand ? t.continueBrand : t.continueAt}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** The info note at the top of the step: every change, one line each, then "Nothing else changed". */
export function ChangesNotice({ scenario, onHide }: { scenario: Scenario; onHide?: () => void }) {
  const t = useT(messages);
  if (scenario === 'same') {
    return (
      <Notice role="status">
        <div className="flex items-start justify-between gap-3">
          <span>{t.resume.same}</span>
          {onHide && (
            <button
              type="button"
              onClick={onHide}
              aria-label={t.resume.hide}
              className="text-ink-muted hover:text-ink relative -m-1 grid size-6 shrink-0 cursor-pointer place-items-center rounded-full before:absolute before:-inset-2.5"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          )}
        </div>
      </Notice>
    );
  }
  const c = t.change;
  const lines = {
    up: [c.priceUp, c.times, c.seatGone],
    brand: [c.fareBrand, c.baggage, c.brandPrice],
    down: [c.priceDown],
  }[scenario];
  return (
    <Notice role="status">
      <p className="text-brand-ink text-sm font-bold">{c.title}</p>
      <ul className="mt-2 list-disc space-y-1 ps-4">
        {lines.map((line) => (
          <li key={line}>
            <bdi>{line}</bdi>
          </li>
        ))}
      </ul>
      <p className="text-ink-muted mt-2">{c.nothingElse}</p>
    </Notice>
  );
}
