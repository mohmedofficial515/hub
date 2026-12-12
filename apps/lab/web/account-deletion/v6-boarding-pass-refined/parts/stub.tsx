/**
 * The tear-off stub. It states facts about this request and fills in as the customer advances, and it holds every
 * action, with the consent and the reason a button is disabled right next to that button.
 */
import { Check, X } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@lab/utils';

import { BUTTON } from '../../kit/parts';
import type { T } from '../i18n';

export const PRIMARY = cn(BUTTON, 'bg-action hover:bg-action-hover text-action-foreground w-full px-3 focus-visible:ring-white focus-visible:ring-offset-0 disabled:bg-white/15 disabled:text-white/65 disabled:opacity-100');
export const DESTRUCTIVE = cn(BUTTON, 'bg-danger w-full px-3 text-white focus-visible:ring-white focus-visible:ring-offset-0');
export const SECONDARY = cn(BUTTON, 'w-full border border-white/40 px-3 text-white hover:bg-white/10 focus-visible:ring-white focus-visible:ring-offset-0');

export interface Field {
  label: string;
  value: string;
  /** Not known yet: shown quieter. */
  pending?: boolean;
  done?: boolean;
}

export function Stub({ t, fields, consent, primary, secondary, hint, close }: {
  t: T;
  fields: Field[];
  consent?: ReactNode;
  primary: ReactNode;
  secondary?: ReactNode;
  hint?: string;
  close: () => void;
}) {
  return (
    <aside className="bg-surface-brand relative flex shrink-0 flex-col px-4 py-3 [@media(max-height:780px)_and_(max-width:767px)]:py-2 text-white md:w-60 md:rounded-3xl md:p-5 lg:w-[19rem] lg:p-6">
      <button type="button" onClick={close} aria-label={t.close} className="absolute end-3 top-3 hidden size-10 cursor-pointer items-center justify-center rounded-full hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none md:flex">
        <X className="size-5" aria-hidden />
      </button>
      <div className="hidden pe-8 md:block">
        <p className="text-xs text-white/70">{t.stub.account}</p>
        <p className="mt-1 text-lg font-bold">{t.stub.name}</p>
        <p className="text-sm text-white/75"><bdi dir="ltr">{t.stub.email}</bdi></p>
      </div>
      <dl className="mt-5 hidden border-t border-dashed border-white/30 md:block">
        {fields.map((field) => (
          <div key={field.label} className="border-b border-white/10 py-3">
            <dt className="text-xs text-white/70">{field.label}</dt>
            <dd className={cn('mt-0.5 flex items-center gap-1.5 text-sm font-bold', field.pending && 'font-medium text-white/80')}>
              {field.done && <span className="bg-action flex size-4 shrink-0 items-center justify-center rounded-full"><Check className="size-3 stroke-[4]" aria-hidden /></span>}
              {field.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="md:mt-auto">
        {consent}
        {/* The reason sits above the buttons, so it is read before reaching for a disabled one. */}
        {hint && <p id="stub-hint" aria-live="polite" className="mb-2 text-center text-xs text-white/80 [@media(max-height:780px)_and_(max-width:767px)]:mb-1">{hint}</p>}
        <div className={cn('grid gap-2 max-md:[&>button]:whitespace-nowrap max-[380px]:[&>button]:px-1.5 max-[380px]:[&>button]:text-[13px] md:flex md:flex-col md:gap-2.5', secondary ? 'grid-cols-[1.35fr_1fr]' : 'grid-cols-1')}>
          {primary}
          {secondary}
        </div>
      </div>
    </aside>
  );
}

/** A real checkbox, drawn for the navy surface. */
export function Consent({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="mb-2.5 flex cursor-pointer items-start gap-3 rounded-xl bg-white/10 p-3 [@media(max-height:780px)_and_(max-width:767px)]:mb-1.5 [@media(max-height:780px)_and_(max-width:767px)]:py-1.5">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" id="deletion-consent" />
      <span aria-hidden className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 peer-focus-visible:ring-2 peer-focus-visible:ring-white', checked ? 'bg-action border-action' : 'border-white/70')}>
        {checked && <Check className="size-3.5 stroke-[4]" />}
      </span>
      <span className="text-sm leading-relaxed font-semibold [@media(max-height:780px)_and_(max-width:767px)]:text-xs">{label}</span>
    </label>
  );
}
