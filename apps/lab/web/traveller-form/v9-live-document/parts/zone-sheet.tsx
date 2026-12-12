import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Dialog } from 'radix-ui';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { fill, type Appearance } from '../../kit';
import { DOC, messages } from '../i18n';
import type { Side, ZoneKey } from './doc-bits';

interface Props {
  zone: ZoneKey | null;
  order: { key: ZoneKey; side: Side }[];
  captionOf: (key: ZoneKey) => keyof typeof DOC;
  editor: (key: ZoneKey, appearance: Appearance) => ReactNode;
  onZone: (key: ZoneKey | null) => void;
  /** The zone's current value, so a pick from a list moves on by itself (as Enter does on the desktop). */
  valueOf: (key: ZoneKey) => string;
}

/** Zones edited by picking from a list: a pick is the answer, so the sheet moves to the next zone. */
const PICKED: ZoneKey[] = ['documentType', 'issuingCountry', 'nationality', 'title', 'gender', 'relationship'];

/**
 * Phones: a tapped zone opens here, in the kit's full-size field, over the lower part of the screen so the
 * document above stays in view and shows the value as it is typed. Previous / Next walk the document's reading
 * order (turning it over when the next zone is on the back); Enter in a text line is Next.
 */
export function ZoneSheet({ zone, order, captionOf, editor, onZone, valueOf }: Props) {
  const t = useT(messages);
  const rtl = useLocale() === 'ar';
  const reduce = useReducedMotion();
  const bodyRef = useRef<HTMLDivElement>(null);
  // The last zone shown, so closing hands focus back to that zone on the map.
  const lastZone = useRef<ZoneKey | null>(null);
  if (zone) lastZone.current = zone;
  const at = zone ? order.findIndex((o) => o.key === zone) : -1;
  const entry = at >= 0 ? order[at] : null;
  const last = at === order.length - 1;
  const caption = zone ? DOC[captionOf(zone)] : null;
  const Back = rtl ? ArrowRight : ArrowLeft;
  const Forward = rtl ? ArrowLeft : ArrowRight;

  // Each zone takes focus as it opens, so typing can start at once.
  useEffect(() => {
    if (!zone) return;
    const id = requestAnimationFrame(() => {
      bodyRef.current?.querySelector<HTMLElement>('input, textarea, button[role="combobox"]')?.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [zone]);

  const go = (step: 1 | -1) => {
    const next = order[at + step];
    if (next) onZone(next.key);
    else onZone(null);
  };

  // A new pick in a list zone (not a value carried in from before) moves on after a short beat.
  const value = zone ? valueOf(zone) : '';
  const seen = useRef<{ zone: ZoneKey | null; value: string }>({ zone: null, value: '' });
  useEffect(() => {
    const before = seen.current;
    seen.current = { zone, value };
    if (!zone || before.zone !== zone || before.value === value || !value || !PICKED.includes(zone)) return;
    const id = window.setTimeout(() => go(1), 220);
    return () => window.clearTimeout(id);
  }, [zone, value]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Dialog.Root open={zone !== null} onOpenChange={(o) => !o && onZone(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/25 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content
          asChild
          aria-describedby={undefined}
          // The zone's own control takes focus (effect below), which also arms the focus trap.
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            document.querySelector<HTMLElement>(`[data-row="${lastZone.current}"]`)?.focus();
          }}
        >
          <motion.div
            initial={reduce ? { opacity: 0 } : { y: '100%' }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            transition={{ duration: reduce ? 0.01 : 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            className="fixed inset-x-0 bottom-0 z-[61] flex max-h-[70dvh] flex-col rounded-t-3xl border-t border-border bg-card text-ink shadow-2xl outline-none"
          >
            <div className="flex shrink-0 items-center gap-3 px-4 pt-3 pb-1">
              <div className="min-w-0 flex-1">
                <p className="text-xs leading-5 font-semibold text-ink-muted">
                  {fill(t.sheet.position, { n: at + 1, total: order.length })} ·{' '}
                  {entry?.side === 'back' ? t.sheet.onBack : t.sheet.onFront}
                </p>
                {/* The field below carries the visible label; the sheet's name is for screen readers only. */}
                <Dialog.Title className="sr-only">
                  {caption ? (rtl ? caption.ar : caption.en) : ''}
                </Dialog.Title>
              </div>
              <Dialog.Close
                aria-label={t.dialog.close}
                className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-ink-muted outline-none hover:bg-surface-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-action/50"
              >
                <X className="size-5" aria-hidden />
              </Dialog.Close>
            </div>
            <div
              ref={bodyRef}
              data-sheet-body
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-4"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') {
                  e.preventDefault();
                  go(1);
                }
              }}
            >
              {zone && <div key={zone}>{editor(zone, 'field')}</div>}
            </div>
            <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-border px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => go(-1)}
                disabled={at <= 0}
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-strong bg-card px-4 text-sm font-semibold text-brand-ink outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-action/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Back className="size-4" aria-hidden />
                {t.sheet.prev}
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-action px-4 text-sm font-bold text-action-foreground outline-none hover:bg-action-hover focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                {last ? t.sheet.done : t.sheet.next}
                {last ? <Check className="size-4" aria-hidden /> : <Forward className="size-4" aria-hidden />}
              </button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
