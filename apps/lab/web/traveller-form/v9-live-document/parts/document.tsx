import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn } from '@lab/utils';
import type { TravellerValues } from '../../kit';
import type { Side } from './doc-bits';
import { IdBack, IdFront, TD1 } from './id-card';
import type { MrzFill } from './mrz-band';
import { PassportBack, PassportFront, TD3 } from './passport';

const EASE = [0.3, 0.7, 0.2, 1] as const;

/** One face of the sheet. The hidden face is inert, so Tab never walks into what cannot be seen. */
function Face({ hidden, back, children }: { hidden: boolean; back?: boolean; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      data-face={back ? 'back' : 'front'}
      className="absolute inset-0 [backface-visibility:hidden]"
      initial={false}
      animate={reduce ? { opacity: hidden ? 0 : 1 } : undefined}
      transition={{ duration: 0.2 }}
      style={{
        rotateY: back && !reduce ? 180 : 0,
        pointerEvents: hidden ? 'none' : 'auto',
        zIndex: hidden ? 0 : 1,
      }}
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
    >
      {children}
    </motion.div>
  );
}

/** Turns the document over: a 3D flip around the vertical axis, a crossfade with reduced motion. */
function Flip({ side, front, back }: { side: Side; front: ReactNode; back: ReactNode }) {
  const reduce = useReducedMotion();
  const isBack = side === 'back';
  return (
    <motion.div
      className="absolute inset-0 [transform-style:preserve-3d]"
      initial={false}
      animate={reduce ? { rotateY: 0 } : { rotateY: isBack ? 180 : 0 }}
      transition={{ duration: reduce ? 0 : 0.7, ease: EASE }}
    >
      <Face hidden={isBack}>{front}</Face>
      <Face hidden={!isBack} back>
        {back}
      </Face>
    </motion.div>
  );
}

export const ratioOf = (kind: TravellerValues['documentType']) =>
  kind === 'PASSPORT' ? TD3.w / TD3.h : TD1.w / TD1.h;

/**
 * The document on its desk. The frame takes the largest size that fits the space with the true ratio locked
 * (`fit`), or the full width on phones; switching passport ↔ ID card morphs the frame to the other shape while the
 * pages crossfade.
 */
export function DocumentStage({
  values,
  side,
  fit,
  onMrzFill,
  className,
}: {
  values: TravellerValues;
  side: Side;
  /** `contain`: fit both ways (desktop, no scroll). `width`: full width, height follows (phones). */
  fit: 'contain' | 'width';
  onMrzFill: MrzFill;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [space, setSpace] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSpace({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const kind = values.documentType;
  const ratio = ratioOf(kind);
  const w = space ? (fit === 'width' ? space.w : Math.min(space.w, space.h * ratio)) : 0;
  const h = w / ratio;

  return (
    <div
      ref={ref}
      className={cn(fit === 'contain' ? 'absolute inset-0 grid place-items-center' : 'w-full', className)}
    >
      {space && w > 0 && (
        <motion.div
          data-doc-frame={kind === 'PASSPORT' ? 'td3' : 'td1'}
          className="relative"
          initial={false}
          animate={{ width: w, height: h }}
          transition={{ duration: reduce ? 0 : 0.38, ease: EASE }}
          style={{ perspective: 2400 }}
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={kind}
              data-doc-kind={kind}
              className="absolute inset-0"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: reduce ? 0.01 : 0.14 } }}
              transition={{ duration: reduce ? 0.01 : 0.3, delay: reduce ? 0 : 0.12, ease: EASE }}
            >
              {kind === 'PASSPORT' ? (
                <Flip
                  side={side}
                  front={<PassportFront values={values} />}
                  back={<PassportBack values={values} onMrzFill={onMrzFill} />}
                />
              ) : (
                <Flip
                  side={side}
                  front={<IdFront values={values} />}
                  back={<IdBack values={values} onMrzFill={onMrzFill} />}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
