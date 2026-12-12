import { Trash2 } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

import { Dialog, DialogContent } from '@web/components/ui/dialog';
import { Drawer, DrawerContent } from '@web/components/ui/drawer';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';

import type { Scenario } from './flow';
import { kitMessages, type KitT } from './i18n';
import { DANGER } from './parts';

export interface WindowProps {
  t: KitT;
  scenario: Scenario;
  whatsappOn: boolean;
  wide: boolean;
  close: () => void;
  retry: () => void;
}

function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 768px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const update = () => setWide(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return wide;
}

/** The security card (unchanged between versions), the mock switches, and a wide window or a phone sheet. */
export function Shell({ children, dialogClass }: { children: (props: WindowProps) => ReactNode; dialogClass: string }) {
  const t = useT(kitMessages);
  const wide = useWide();
  const [open, setOpen] = useState(false);
  const [scenario, setScenario] = useState<Scenario>('ready');
  const [whatsappOn, setWhatsappOn] = useState(true);
  const body = children({ t, scenario, whatsappOn, wide, close: () => setOpen(false), retry: () => setScenario('ready') });

  return (
    <main className="bg-surface-2 text-ink min-h-dvh px-4 py-10">
      {/* Lab controls: not part of the design */}
      <div className="border-border-strong mx-auto mb-6 flex max-w-3xl flex-wrap items-center gap-2 rounded-lg border border-dashed p-3 text-xs font-bold" dir="ltr">
        <span>MOCK:</span>
        {(['ready', 'blocked', 'error'] as Scenario[]).map((value) => (
          <button key={value} type="button" aria-pressed={scenario === value} onClick={() => setScenario(value)}
            className={cn('cursor-pointer rounded-md border px-3 py-1.5', scenario === value ? 'bg-secondary border-secondary text-white' : 'border-border-strong')}>
            {value}
          </button>
        ))}
        <button type="button" aria-pressed={whatsappOn} onClick={() => setWhatsappOn(!whatsappOn)} className="border-border-strong cursor-pointer rounded-md border px-3 py-1.5">
          WhatsApp: {whatsappOn ? 'on' : 'off'}
        </button>
      </div>

      <section className="border-border bg-card mx-auto max-w-3xl rounded-2xl border p-6 md:p-8">
        <div className="border-border mb-6 flex items-center gap-3.5 border-b border-dashed pb-5">
          <span className="bg-danger-soft text-danger-ink flex size-11 shrink-0 items-center justify-center rounded-lg">
            <Trash2 className="size-5" aria-hidden />
          </span>
          <div>
            <h1 className="text-brand-ink text-base font-semibold md:text-lg">{t.cardTitle}</h1>
            <p className="text-ink-muted mt-0.5 text-xs md:text-sm">{t.cardSubtitle}</p>
          </div>
        </div>
        <p className="text-ink text-sm leading-relaxed font-medium">{t.cardText}</p>
        <div className="border-border mt-8 flex justify-end border-t pt-4">
          <button type="button" className={DANGER} onClick={() => setOpen(true)}>{t.open}</button>
        </div>
      </section>

      {wide ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent showCloseButton={false} aria-describedby={undefined} data-mock-window="" className={dialogClass}>
            {body}
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent aria-describedby={undefined} data-mock-window="" className="bg-card max-h-[97dvh]! overflow-hidden rounded-t-3xl">
            <div data-mock-scroll="" className="flex min-h-0 flex-1 flex-col overflow-y-auto">{body}</div>
          </DrawerContent>
        </Drawer>
      )}
    </main>
  );
}
