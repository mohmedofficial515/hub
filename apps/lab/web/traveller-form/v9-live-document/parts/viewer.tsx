import { useLayoutEffect, useRef, useState } from 'react';
import { Dialog } from 'radix-ui';
import { Maximize2, X } from 'lucide-react';
import { useT } from '@lab/i18n';
import type { TravellerValues } from '../../kit';
import { messages } from '../i18n';
import type { Side } from './doc-bits';
import { DocumentStage, ratioOf } from './document';

const noop = () => {};

/**
 * Phones: the document as a compact picture at its true ratio (the rows below are the form). It is decorative to
 * screen readers; tapping it opens the full-screen viewer, turned 90° on a portrait screen so a page reads large.
 */
export function DocumentThumbnail({ values, side }: { values: TravellerValues; side: Side }) {
  const t = useT(messages);
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label={t.list.enlarge}
        className="relative mx-auto block w-full max-w-[300px] cursor-zoom-in rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-surface-2"
      >
        <span aria-hidden className="pointer-events-none block">
          <DocumentStage values={values} side={side} fit="width" onMrzFill={noop} />
        </span>
        <span aria-hidden className="absolute end-1.5 bottom-1.5 grid size-7 place-items-center rounded-full bg-card/90 text-ink-muted shadow-xs">
          <Maximize2 className="size-3.5" />
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-[70] flex flex-col bg-surface-2 text-ink outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none dark:bg-background"
        >
          <div className="flex shrink-0 items-center gap-3 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="truncate text-base leading-6 font-bold text-brand-ink">{t.list.viewer}</Dialog.Title>
              <p className="truncate text-xs leading-5 text-ink-muted landscape:hidden">{t.list.viewerHint}</p>
            </div>
            <Dialog.Close
              aria-label={t.dialog.close}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-card text-ink shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-action/50"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          <Turned values={values} side={side} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** The viewer's stage: on a portrait screen the box is swapped and turned 90°, so the page uses the long side. */
function Turned({ values, side }: { values: TravellerValues; side: Side }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const portrait = size.h > size.w;
  const ratio = ratioOf(values.documentType);
  // Turned: the page's width runs along the screen's height.
  const w = portrait ? Math.min(size.h, size.w * ratio) : Math.min(size.w, size.h * ratio);
  return (
    <div ref={ref} className="relative m-4 min-h-0 flex-1" aria-hidden>
      {size.w > 0 && (
        <div
          className="absolute start-1/2 top-1/2"
          style={{ width: w, transform: `translate(${document.dir === 'rtl' ? '50%' : '-50%'}, -50%)${portrait ? ' rotate(90deg)' : ''}` }}
        >
          <DocumentStage values={values} side={side} fit="width" onMrzFill={noop} />
        </div>
      )}
    </div>
  );
}
