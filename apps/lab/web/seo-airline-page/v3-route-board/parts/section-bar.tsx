import { useEffect, useState } from 'react';
import { cn } from '@lab/utils';
import { focusRing } from '@lab/ui/seo-chrome';

/** The id of the section nearest the top of the viewport. */
export function useSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join('|');
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (window.scrollY < 240) setActive(ids[0]);
        else if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-90px 0px -60% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

export function SectionBar({ label, sections, active }: { label: string; sections: { id: string; label: string }[]; active: string }) {
  return (
    <nav aria-label={label} className="sticky top-0 z-20 mt-8 border-b border-(--line) bg-(--background)">
      <ul className="mx-auto flex w-full max-w-[80rem] gap-1 overflow-x-auto px-3 sm:px-6 lg:px-8">
        {sections.map((s) => (
          <li key={s.id} className="shrink-0">
            <a
              href={`#${s.id}`}
              aria-current={s.id === active ? 'true' : undefined}
              className={cn(
                'inline-flex min-h-12 items-center border-b-2 px-3 text-sm font-bold',
                s.id === active ? 'border-(--brand-ink) text-(--brand-ink)' : 'border-transparent text-(--ink-muted) hover:text-(--ink)',
                focusRing,
              )}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
