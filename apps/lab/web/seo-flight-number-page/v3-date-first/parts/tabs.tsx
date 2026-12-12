/** Section chips under the ticket: sticky, jump links, the current section is marked by scroll position. */
import { useEffect, useState } from 'react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { focusRing } from '../../_shared/ui';
import { messages } from '../i18n';

export function Tabs({ ids }: { ids: string[] }) {
  const t = useT(messages);
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-30% 0px -60% 0px' },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids]);
  const label: Record<string, string> = { dates: t.x.tabDates, schedule: t.x.tabSchedule, details: t.x.tabDetails, similar: t.x.tabSimilar, faq: t.x.tabFaq };
  return (
    <nav aria-label={t.x.tabsAria} className="sticky top-0 z-20 border-b border-(--line) bg-(--background)">
      <ul className="mx-auto flex w-full max-w-[80rem] gap-1 overflow-x-auto px-4 py-1.5 sm:px-6 lg:px-8">
        {ids.map((id) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              aria-current={active === id ? 'location' : undefined}
              onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }}
              className={cn('inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold', focusRing, active === id ? 'bg-(--brand) text-(--brand-foreground)' : 'text-(--ink-muted) hover:bg-(--surface-2)')}
            >
              {label[id]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
