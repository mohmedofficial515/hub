import { useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { cn } from '@lab/utils';
import { focusRing } from '@lab/ui/seo-chrome';

export function useSpy(ids: string[], on: boolean) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join('|');
  useEffect(() => {
    if (!on) return;
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (window.scrollY < 300) setActive(ids[0]);
        else if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-120px 0px -65% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, on]);
  return active;
}

/** A sticky bar of the guide's sections with a thin reading-progress line under it. */
export function ChipBar({ label, progressLabel, items, active }: { label: string; progressLabel: string; items: { id: string; label: string }[]; active: string }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  return (
    <div className="sticky top-0 z-20 border-b border-(--line) bg-(--background)">
      <nav aria-label={label} className="mx-auto max-w-[80rem]">
        <ul className="flex gap-2 overflow-x-auto px-4 py-1.5 sm:px-6 lg:px-8">
          {items.map((it) => (
            <li key={it.id} className="shrink-0">
              <a
                href={`#${it.id}`}
                aria-current={it.id === active ? 'location' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold',
                  it.id === active ? 'border-(--brand-ink) bg-(--brand-ink) text-(--brand-foreground)' : 'border-transparent text-(--ink-muted) hover:bg-(--surface-3) hover:text-(--ink)',
                  focusRing,
                )}
              >
                {it.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div role="progressbar" aria-label={progressLabel} className="h-0.5 w-full bg-(--line)">
        <motion.div style={{ scaleX: reduce ? scrollYProgress : scaleX, transformOrigin: 'var(--origin, 0%)' }} className="h-full w-full bg-(--action) [--origin:0%] rtl:[--origin:100%]" />
      </div>
    </div>
  );
}
