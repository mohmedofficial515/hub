import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@lab/utils';
import { focusRing } from '@lab/ui/seo-chrome';
import type { Messages } from '../i18n';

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
      { rootMargin: '-80px 0px -65% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, on]);
  return active;
}

export function Toc({ items, active, t, cta }: { items: { id: string; label: string }[]; active: string; t: Messages['article']; cta: string }) {
  const list = (
    <ol className="space-y-0.5">
      {items.map((it) => (
        <li key={it.id}>
          <a
            href={`#${it.id}`}
            aria-current={it.id === active ? 'location' : undefined}
            className={cn(
              'flex min-h-11 items-center rounded-lg px-3 text-base leading-snug',
              it.id === active ? 'bg-(--surface-3) font-bold text-(--brand-ink)' : 'text-(--ink-muted) hover:bg-(--surface-2) hover:text-(--ink)',
              focusRing,
            )}
          >
            {it.label}
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <aside className="lg:sticky lg:top-4 lg:self-start">
      {/* phones and tablets: collapsed, so the article starts at once */}
      <details className="group rounded-[14px] border border-(--line) lg:hidden">
        <summary className={cn('flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-base font-bold text-(--brand-ink) [&::-webkit-details-marker]:hidden', focusRing)}>
          {t.tocShort}
          <ChevronDown aria-hidden className="size-5 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        <nav aria-label={t.toc} className="px-2 pb-2">{list}</nav>
      </details>
      <nav aria-label={t.toc} className="hidden lg:block">
        <p className="mb-2 px-3 text-sm font-bold text-(--ink-muted)">{t.toc}</p>
        {list}
        <a href="#cta-title" className={cn('mt-4 flex min-h-11 items-center justify-center rounded-lg bg-(--action) px-4 text-sm font-bold text-(--action-foreground) hover:bg-(--action-hover)', focusRing)}>
          {cta}
        </a>
      </nav>
    </aside>
  );
}
