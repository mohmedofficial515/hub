import { useState, type ReactNode, type RefObject } from 'react';
import { BellRing, Check, Copy, Link2, X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';
import type { Common } from './copy';
import { OFFER } from './mock';
import { formatMoney } from './money';
import { focusRing } from './ui';

export const dialogShell =
  'fr fixed inset-x-0 bottom-0 z-60 flex max-h-[88dvh] flex-col rounded-t-3xl border border-border bg-card text-ink shadow-xl outline-none fr-sheet-in md:inset-x-0 md:bottom-auto md:top-1/2 md:mx-auto md:w-[28rem] md:max-w-[calc(100vw-2rem)] md:-translate-y-1/2 md:rounded-3xl';

function Shell({
  title,
  description,
  closeLabel,
  onCloseFocus,
  children,
}: {
  title: string;
  description: string;
  closeLabel: string;
  onCloseFocus?: RefObject<HTMLElement | null>;
  children: ReactNode;
}) {
  const locale = useLocale();
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fr fixed inset-0 z-50 bg-(--overlay) fr-fade-in" />
      <Dialog.Content
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
        onCloseAutoFocus={(e) => {
          if (onCloseFocus?.current) {
            e.preventDefault();
            onCloseFocus.current.focus();
          }
        }}
        className={dialogShell}
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-2">
          <div className="min-w-0">
            <Dialog.Title className="text-lg font-semibold text-brand-ink">{title}</Dialog.Title>
            <Dialog.Description className="mt-1 text-sm text-ink-muted">{description}</Dialog.Description>
          </div>
          <Dialog.Close aria-label={closeLabel} className={cn('flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink hover:bg-surface-2', focusRing)}>
            <X className="size-5" aria-hidden />
          </Dialog.Close>
        </div>
        <div className="overflow-y-auto px-5 pt-2 pb-5">{children}</div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}

/** Share: the link opens this same offer (a real, bookmarkable URL), with copy and the system share sheet when there is one. */
export function ShareDialog({ t, open, onOpenChange, fareId, returnRef }: { t: Common; open: boolean; onOpenChange: (o: boolean) => void; fareId: string; returnRef?: RefObject<HTMLElement | null> }) {
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  const url = `https://goteav.com/${locale}/flights/offer/${OFFER.id}?fare=${fareId}`;
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* clipboard can be blocked in a frame; the link stays selectable */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Shell title={t.actions.shareTitle} description={t.actions.shareText} closeLabel={t.actions.close} onCloseFocus={returnRef}>
        <div className="flex items-center gap-2 rounded-xl border border-border-strong bg-surface-2 ps-3">
          <Link2 className="size-4 shrink-0 text-ink-muted" aria-hidden />
          <input
            readOnly
            dir="ltr"
            value={url}
            aria-label={t.actions.share}
            onFocus={(e) => e.currentTarget.select()}
            className="min-h-11 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copy}
            className={cn('inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-action px-4 text-sm font-semibold text-action-foreground hover:bg-action-hover', focusRing)}
          >
            {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            {copied ? t.actions.copied : t.actions.copy}
          </button>
          {canShare && (
            <button
              type="button"
              onClick={() => navigator.share({ url, title: t.route }).catch(() => {})}
              className={cn('inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-border-strong px-4 text-sm font-semibold text-ink hover:bg-surface-2', focusRing)}
            >
              {t.actions.share}
            </button>
          )}
        </div>
        <p role="status" className="sr-only">
          {copied ? t.actions.copied : ''}
        </p>
      </Shell>
    </Dialog.Root>
  );
}

/** Price alert: one choice (any drop, or below a figure) and a channel. Email only today; the account already has it. */
export function AlertDialog({
  t,
  open,
  onOpenChange,
  total,
  currency,
  active,
  onActive,
  returnRef,
}: {
  t: Common;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  total: string;
  currency: string;
  active: boolean;
  onActive: (v: boolean) => void;
  returnRef?: RefObject<HTMLElement | null>;
}) {
  const locale = useLocale();
  const [mode, setMode] = useState<'drop' | 'below'>('drop');
  const target = (Number(total) * 0.95).toFixed(2);
  const opts = [
    { id: 'drop' as const, label: t.actions.alertDrop },
    { id: 'below' as const, label: t.actions.alertBelow(formatMoney(target, currency, locale)) },
  ];
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Shell title={t.actions.alertTitle} description={t.actions.alertText} closeLabel={t.actions.close} onCloseFocus={returnRef}>
        <fieldset className="space-y-2">
          <legend className="sr-only">{t.actions.alertTitle}</legend>
          {opts.map((o) => (
            <label
              key={o.id}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm text-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                mode === o.id ? 'border-brand-ink bg-surface-2' : 'border-border hover:bg-surface-2',
              )}
            >
              <input type="radio" name="alert-mode" checked={mode === o.id} onChange={() => setMode(o.id)} className="size-4 accent-(--brand-ink)" />
              {o.label}
            </label>
          ))}
        </fieldset>
        <p className="mt-3 flex items-center gap-2 text-sm text-ink-muted">
          <BellRing className="size-4" aria-hidden />
          {t.actions.alertChannel}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              onActive(true);
              onOpenChange(false);
            }}
            className={cn('inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-action px-4 text-sm font-semibold text-action-foreground hover:bg-action-hover', focusRing)}
          >
            {t.actions.alertSet}
          </button>
          {active && (
            <button
              type="button"
              onClick={() => {
                onActive(false);
                onOpenChange(false);
              }}
              className={cn('inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-border-strong px-4 text-sm font-semibold text-ink hover:bg-surface-2', focusRing)}
            >
              {t.actions.alertOff}
            </button>
          )}
        </div>
      </Shell>
    </Dialog.Root>
  );
}

/** A generic bottom sheet for the phone's price details. */
export function SheetDialog({
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  children,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description: string;
  closeLabel: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Shell title={title} description={description} closeLabel={closeLabel}>
        {children}
      </Shell>
    </Dialog.Root>
  );
}
