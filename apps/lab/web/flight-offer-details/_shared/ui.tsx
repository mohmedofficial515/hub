import type { ReactNode } from 'react';
import { cn } from '@lab/utils';

/** Neutral airline monogram: the IATA code in a circle. No logos are drawn in the lab. */
export function Monogram({ code, className }: { code: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface-2 font-mono text-sm font-semibold text-brand-ink', className)}
    >
      {code}
    </span>
  );
}

/** Figures and codes stay left-to-right inside Arabic text. */
export function Ltr({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <bdi dir="ltr" className={cn('tnum', className)}>
      {children}
    </bdi>
  );
}

export const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';
