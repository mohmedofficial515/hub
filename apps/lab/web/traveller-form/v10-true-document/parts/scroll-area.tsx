import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from 'react';
import { cn } from '@lab/utils';

const FADE = 28;

/**
 * The dialog's one scroller. No scrollbar chrome; instead the content fades out at an edge only while there is
 * more in that direction (an alpha mask, not a colour gradient), and a small "more below" button pages down.
 */
export const ScrollArea = forwardRef<HTMLDivElement, { children: ReactNode; className?: string; moreLabel: string; onFocusCapture?: React.FocusEventHandler; onBlurCapture?: React.FocusEventHandler }>(
  function ScrollArea({ children, className, onFocusCapture, onBlurCapture }, ref) {
    const inner = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => inner.current!);
    const [edges, setEdges] = useState({ top: false, bottom: false });

    const measure = useCallback(() => {
      const el = inner.current;
      if (!el) return;
      const top = el.scrollTop > 2;
      const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 2;
      setEdges((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
    }, []);

    useEffect(() => {
      const el = inner.current;
      if (!el) return;
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      if (el.firstElementChild) ro.observe(el.firstElementChild);
      return () => ro.disconnect();
    }, [measure]);

    const mask = `linear-gradient(to bottom, ${edges.top ? `transparent 0, black ${FADE}px` : 'black 0'}, ${
      edges.bottom ? `black calc(100% - ${FADE}px), transparent 100%` : 'black 100%'
    })`;

    return (
      <div className={cn('relative min-h-0', className)}>
        <div
          ref={inner}
          onScroll={measure}
          onFocusCapture={onFocusCapture}
          onBlurCapture={onBlurCapture}
          style={{ maskImage: mask, WebkitMaskImage: mask }}
          className="h-full overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div>{children}</div>
        </div>
        {/* v7 had a "More below" pill on the footer edge; it covered the last notes (review v10 #3), so the only cue
            is the fade above, and keyboard focus scrolls by itself. */}
      </div>
    );
  },
);

