import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Languages, Plane, Plus, Smile, Trash2 } from 'lucide-react';
import { useLocale } from '@lab/i18n';
import { Select, TextField, type TravellerValues } from '../../kit';
import type { Messages } from '../i18n';

/** Airlines with a loyalty programme (the real form reads them from the airlines catalogue). */
const AIRLINES: Array<{ iata: string; ar: string; en: string }> = [
  { iata: 'SV', ar: 'الخطوط السعودية', en: 'Saudia' },
  { iata: 'MS', ar: 'مصر للطيران', en: 'EgyptAir' },
  { iata: 'EK', ar: 'طيران الإمارات', en: 'Emirates' },
  { iata: 'QR', ar: 'الخطوط القطرية', en: 'Qatar Airways' },
  { iata: 'EY', ar: 'الاتحاد للطيران', en: 'Etihad Airways' },
  { iata: 'TK', ar: 'الخطوط التركية', en: 'Turkish Airlines' },
  { iata: 'XY', ar: 'طيران ناس', en: 'flynas' },
  { iata: 'F3', ar: 'طيران أديل', en: 'flyadeal' },
  { iata: 'J9', ar: 'طيران الجزيرة', en: 'Jazeera Airways' },
  { iata: 'G9', ar: 'العربية للطيران', en: 'Air Arabia' },
];
const MAX_FF = 5;

interface ExtrasProps {
  t: Messages;
  values: TravellerValues;
  set: <K extends keyof TravellerValues>(key: K, value: TravellerValues[K]) => void;
}

/** Native-script names, nickname and frequent-flyer rows: the fields most people never need. */
export function ExtrasFields({ t, values, set }: ExtrasProps) {
  const locale = useLocale();
  const reduce = useReducedMotion();
  const rows = values.frequentFlyer;
  const options = AIRLINES.map((a) => ({
    value: a.iata,
    label: a[locale],
    keywords: [a.en, a.ar, a.iata],
    trailing: (
      <span dir="ltr" className="rounded-md bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
        {a.iata}
      </span>
    ),
  }));

  const update = (i: number, patch: Partial<(typeof rows)[number]>) =>
    set('frequentFlyer', rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
        <TextField
          label={t.nativeGiven}
          value={values.nativeGivenName}
          onChange={(v) => set('nativeGivenName', v)}
          icon={Languages}
          dir="auto"
          optional
        />
        <TextField
          label={t.nativeFamily}
          value={values.nativeFamilyName}
          onChange={(v) => set('nativeFamilyName', v)}
          icon={Languages}
          dir="auto"
          optional
        />
        <p className="-mt-2 px-0.5 text-xs leading-relaxed font-medium text-ink-muted sm:col-span-2">{t.nativeHint}</p>
        <TextField
          label={t.nickname}
          value={values.nickname}
          onChange={(v) => set('nickname', v)}
          icon={Smile}
          optional
          hint={t.nicknameHint}
          className="sm:col-span-2"
        />
      </div>

      <div className="rounded-xl border border-border bg-surface-2 p-3.5">
        <div className="mb-3">
          <p className="text-sm font-bold text-brand-ink">{t.ffTitle}</p>
          <p className="text-xs font-medium text-ink-muted">{t.ffLead}</p>
        </div>
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {rows.map((row, i) => (
              <motion.li
                key={i}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                className="grid grid-cols-[1fr_auto] items-end gap-2 sm:grid-cols-[1fr_1fr_auto]"
              >
                <Select
                  label={t.airline}
                  value={row.airlineIata}
                  onChange={(v) => update(i, { airlineIata: v })}
                  options={options}
                  icon={Plane}
                  searchable
                  className="col-span-2 sm:col-span-1"
                />
                <TextField
                  label={t.ffNumber}
                  value={row.number}
                  onChange={(v) => update(i, { number: v })}
                  mode="document-number"
                  max={20}
                />
                <button
                  type="button"
                  aria-label={`${t.ffRemove} (${i + 1})`}
                  onClick={() => set('frequentFlyer', rows.filter((_, j) => j !== i))}
                  className="grid size-12 cursor-pointer place-items-center rounded-xl text-ink-muted outline-none hover:bg-danger-soft hover:text-danger-ink focus-visible:ring-2 focus-visible:ring-danger/50"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {rows.length === 0 && <p className="text-xs font-medium text-ink-subtle">{t.ffEmpty}</p>}
        {rows.length < MAX_FF && (
          <button
            type="button"
            onClick={() => set('frequentFlyer', [...rows, { airlineIata: '', number: '' }])}
            className="mt-3 inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-bold text-action-ink outline-none hover:bg-action-soft focus-visible:ring-2 focus-visible:ring-action/60"
          >
            <Plus className="size-4" aria-hidden />
            {t.ffAdd}
          </button>
        )}
      </div>
    </div>
  );
}
