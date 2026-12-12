import { useEffect, useState } from 'react';
import { useLocale } from '@lab/i18n';
import { cn } from '@lab/utils';

export type LabState = 'ready' | 'loading' | 'error' | 'changed' | 'expired' | 'soldout';
const STATES: LabState[] = ['ready', 'loading', 'error', 'changed', 'expired', 'soldout'];

const LABELS: Record<LabState, { ar: string; en: string }> = {
  ready: { ar: 'جاهزة', en: 'Ready' },
  loading: { ar: 'تحميل', en: 'Loading' },
  error: { ar: 'خطأ', en: 'Error' },
  changed: { ar: 'تغيّر السعر', en: 'Price changed' },
  expired: { ar: 'انتهى العرض', en: 'Expired' },
  soldout: { ar: 'نفدت', en: 'Sold out' },
};

const read = (): LabState => {
  const value = new URLSearchParams(location.hash.split('?')[1] ?? '').get('state');
  return STATES.includes(value as LabState) ? (value as LabState) : 'ready';
};

/** Lab only: the page state lives in the frame's hash (`&state=changed|expired|soldout|loading|error`). */
export function useLabState(): [LabState, (s: LabState) => void] {
  const [state, setState] = useState<LabState>(read);
  useEffect(() => {
    const on = () => setState(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const set = (s: LabState) => {
    const [path, query = ''] = location.hash.split('?');
    const params = new URLSearchParams(query);
    if (s === 'ready') params.delete('state');
    else params.set('state', s);
    location.hash = `${path}?${params.toString()}`;
  };
  return [state, set];
}

/** Lab chrome, not part of the design: a dashed bar to switch states. */
export function LabPreview({ value, onChange }: { value: LabState; onChange: (s: LabState) => void }) {
  const locale = useLocale();
  return (
    <div data-lab className="mt-10 flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-border-strong p-2 text-xs text-ink-muted">
      <span className="px-1">{locale === 'ar' ? 'حالة الصفحة (للمعمل فقط)' : 'Page state (lab only)'}</span>
      {STATES.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          aria-pressed={value === s}
          className={cn(
            'min-h-8 cursor-pointer rounded px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring',
            value === s ? 'bg-surface-3 font-semibold text-ink' : 'hover:bg-surface-2',
          )}
        >
          {LABELS[s][locale]}
        </button>
      ))}
    </div>
  );
}
