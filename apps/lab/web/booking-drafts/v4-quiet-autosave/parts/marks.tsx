/**
 * Changes marked where they live. A mark is the new value with a soft highlight that fades once, plus "was …" in
 * words, so it never relies on colour. "Show where" walks the marks in page order: scrolls to one, focuses it and
 * plays its highlight again.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@lab/utils';
import { fill, useText } from './data';

interface MarksApi {
  order: string[];
  flash: Record<string, number>;
  current: number;
  next: () => void;
}

const MarksContext = createContext<MarksApi | null>(null);

export function MarksProvider({ order, children }: { order: string[]; children: ReactNode }) {
  const [flash, setFlash] = useState<Record<string, number>>({});
  const [current, setCurrent] = useState(-1);
  const still = useReducedMotion();
  const next = useCallback(() => {
    const index = (current + 1) % order.length;
    const id = order[index];
    const node = document.getElementById(id);
    node?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    node?.focus({ preventScroll: true });
    setCurrent(index);
    setFlash((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }, [current, order, still]);
  const api = useMemo(() => ({ order, flash, current, next }), [order, flash, current, next]);
  return <MarksContext.Provider value={api}>{children}</MarksContext.Provider>;
}

/** The highlight layer: fades out once after the value appears (static under reduced motion). */
function Glow({ replay }: { replay: number }) {
  const still = useReducedMotion();
  if (still) return <span aria-hidden className="bg-info-soft absolute -inset-x-1 -inset-y-0.5 -z-10 rounded-md" />;
  return (
    <motion.span
      key={replay}
      aria-hidden
      className="bg-info-soft absolute -inset-x-1 -inset-y-0.5 -z-10 rounded-md ring-2 ring-info/40"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0.35 }}
      transition={{ delay: 0.6, duration: 1.2, ease: 'easeOut' }}
    />
  );
}

/** A changed value. `id` makes it a stop of "Show where"; a mark without id (the side pane copy) only shows. */
export function Mark({
  id,
  was,
  note,
  children,
  className,
  block,
}: {
  id?: string;
  was?: string;
  note?: string;
  children: ReactNode;
  className?: string;
  /** The "was" line under the value instead of beside it. */
  block?: boolean;
}) {
  const { t } = useText();
  const marks = useContext(MarksContext);
  const replay = id ? (marks?.flash[id] ?? 0) : 0;
  return (
    <span
      id={id}
      tabIndex={id ? -1 : undefined}
      className={cn(
        'scroll-mt-40 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-info',
        block ? 'inline-flex flex-col items-center' : 'inline-flex flex-wrap items-baseline gap-x-1.5',
        className,
      )}
    >
      <span className="relative isolate decoration-info-ink/60 underline decoration-dotted underline-offset-4">
        <Glow replay={replay} />
        {children}
      </span>
      {(was || note) && (
        <span className="text-ink-muted text-xs font-semibold">
          {was ? `(${fill(t.ch.was, { value: was })}${note ? ` · ${note}` : ''})` : `(${note})`}
        </span>
      )}
    </span>
  );
}

export function ShowWhereButton() {
  const { t } = useText();
  const marks = useContext(MarksContext);
  if (!marks || marks.order.length === 0) return null;
  const label =
    marks.current < 0
      ? t.ch.show
      : fill(t.ch.nextOf, { i: ((marks.current + 1) % marks.order.length) + 1, n: marks.order.length });
  return (
    <button
      type="button"
      onClick={marks.next}
      className="text-secondary dark:text-secondary inline-flex min-h-11 cursor-pointer items-center rounded-md px-1 text-xs font-bold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-secondary/40 sm:min-h-0 sm:py-1"
    >
      {label}
    </button>
  );
}
