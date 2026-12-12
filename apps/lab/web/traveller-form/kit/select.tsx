import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Popover } from 'radix-ui';
import { Check, ChevronDown, Search, type LucideIcon } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { ClearButton, Field, triggerSurface, type Appearance } from './field';
import { kitMessages } from './i18n';

export interface SelectOption {
  value: string;
  label: string;
  /** A second line under the label (e.g. the English name, a dial code, what the choice means). */
  description?: string;
  /** Drawn before the label (a flag, an icon). */
  leading?: ReactNode;
  /** Drawn at the end of the row (a code, a badge). */
  trailing?: ReactNode;
  /** Options with the same group are listed under one heading, in the order they first appear. */
  group?: string;
  /** More text matched while searching (other names, codes). */
  keywords?: string[];
  disabled?: boolean;
}

export interface SelectProps {
  /** `document`: the trigger is printed on a travel document (see `Appearance`); the list is the same. */
  appearance?: Appearance;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  icon?: LucideIcon;
  hint?: string;
  error?: string;
  optional?: boolean;
  /** A search box on top of the list. Defaults to on from 8 options. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Shows a clear button while a value is chosen (optional fields). */
  clearable?: boolean;
  /** How the chosen option is drawn in the trigger; defaults to its leading + label. */
  renderValue?: (option: SelectOption) => ReactNode;
  disabled?: boolean;
  className?: string;
}

const AUTO_SEARCH = 8;

/** Lower case, no Arabic diacritics or tatweel, alef/yaa/taa-marbuta folded, so "مصر" finds "مِصر" and "ايران" finds "إيران". */
export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[ً-ٰٟـ̀-ͯ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();
}

function matches(option: SelectOption, query: string): number {
  if (!query) return 1;
  const fields = [option.label, option.description ?? '', option.value, ...(option.keywords ?? [])].map(normalise);
  if (fields.some((f) => f.startsWith(query))) return 2; // a prefix hit ranks first
  return fields.some((f) => f.includes(query)) ? 1 : 0;
}

/**
 * One select for the whole site: short lists open straight on the options (type a letter to jump),
 * long lists open with a search box. Options may carry a flag or icon, a second line and a group.
 * ARIA combobox (trigger) + listbox; arrows, Home/End, Enter, Escape.
 */
export function Select({
  appearance = 'field',
  label,
  value,
  onChange,
  options,
  placeholder,
  icon: Icon,
  hint,
  error,
  optional,
  searchable,
  searchPlaceholder,
  clearable,
  renderValue,
  disabled,
  className,
}: SelectProps) {
  const t = useT(kitMessages);
  const rtl = useLocale() === 'ar';
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ text: '', at: 0 });

  const withSearch = searchable ?? options.length >= AUTO_SEARCH;
  const doc = appearance === 'document';
  const selected = options.find((o) => o.value === value);

  const visible = useMemo(() => {
    const q = normalise(query);
    if (!q) return [...options];
    return options
      .map((o, i) => ({ o, i, score: matches(o, q) }))
      .filter((x) => x.score > 0)
      // A search lists hits flat (no groups), prefix hits first, keeping the list order inside each rank.
      .sort((a, b) => b.score - a.score || a.i - b.i)
      .map((x) => ({ ...x.o, group: undefined }));
  }, [options, query]);

  // Opening puts the cursor on the chosen option, or the first enabled one.
  useEffect(() => {
    if (!open) return;
    setQuery('');
    const at = options.findIndex((o) => o.value === value);
    setActive(at >= 0 ? at : Math.max(0, options.findIndex((o) => !o.disabled)));
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open, visible]);

  const move = (from: number, step: 1 | -1) => {
    for (let i = 1; i <= visible.length; i++) {
      const next = (from + step * i + visible.length) % visible.length;
      if (!visible[next]?.disabled) return next;
    }
    return from;
  };
  const choose = (option: SelectOption | undefined) => {
    if (!option || option.disabled) return;
    onChange(option.value);
    setOpen(false);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') setActive((a) => move(a, 1));
    else if (e.key === 'ArrowUp') setActive((a) => move(a, -1));
    else if (e.key === 'Home') setActive(move(-1, 1));
    else if (e.key === 'End') setActive(move(visible.length, -1));
    else if (e.key === 'Enter') choose(visible[active]);
    // Tab leaves the list without choosing; focus goes back to the trigger (Radix), so the next Tab moves on.
    else if (e.key === 'Tab') setOpen(false);
    else if (!withSearch && e.key.length === 1 && /\S/.test(e.key)) {
      // Type-ahead on a short list: letters typed within 600 ms build one prefix.
      const now = Date.now();
      const buffer = now - typeahead.current.at < 600 ? typeahead.current.text + e.key : e.key;
      typeahead.current = { text: buffer, at: now };
      const hit = visible.findIndex((o) => !o.disabled && normalise(o.label).startsWith(normalise(buffer)));
      if (hit >= 0) setActive(hit);
      return;
    } else return;
    e.preventDefault();
  };

  let lastGroup: string | undefined;
  const optionId = (i: number) => `${listId}-o${i}`;

  return (
    <Field appearance={appearance} label={label} hint={hint} error={error} optional={optional} className={className}>
      {({ id, describedBy, invalid }) => (
        <Popover.Root open={open} onOpenChange={setOpen}>
          <div className="relative">
            <Popover.Trigger asChild disabled={disabled}>
              <button
                id={id}
                type="button"
                role="combobox"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? listId : undefined}
                aria-describedby={describedBy}
                aria-invalid={invalid || undefined}
                onKeyDown={(e) => {
                  if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                    e.preventDefault();
                    setOpen(true);
                  }
                }}
                className={
                  doc
                    ? cn(
                        'flex h-[1.45em] w-full min-w-0 cursor-pointer items-center gap-[0.35em] border-0 border-b border-dotted border-ink-subtle bg-transparent p-0 text-start',
                        'font-mono text-[1em] leading-[1.45em] font-semibold tracking-[0.06em] text-brand-ink uppercase outline-none disabled:cursor-not-allowed',
                        clearable && selected && 'pe-[1.6em]',
                      )
                    : cn(triggerSurface, clearable && selected && 'pe-16')
                }
              >
                {Icon && !doc && !selected?.leading && <Icon className="size-4 shrink-0 text-ink-muted" aria-hidden />}
                <span className={cn('flex min-w-0 flex-1 items-center', doc ? 'gap-[0.35em]' : 'gap-2.5')}>
                  {selected ? (
                    renderValue ? (
                      renderValue(selected)
                    ) : (
                      <>
                        {selected.leading}
                        <span className="truncate font-semibold">{selected.label}</span>
                      </>
                    )
                  ) : (
                    <span className={cn('truncate font-normal text-ink-muted', doc && 'text-[0.8em] tracking-[0.04em]')}>{placeholder ?? t.selectPlaceholder}</span>
                  )}
                </span>
                <ChevronDown
                  className={cn(
                    'shrink-0 text-ink-muted transition-transform duration-200',
                    doc ? 'size-[0.65em] opacity-60 group-hover/doc:opacity-100' : 'size-4',
                    open && 'rotate-180',
                  )}
                  aria-hidden
                />
              </button>
            </Popover.Trigger>
            {clearable && selected && !disabled && (
              <span className={cn('absolute flex items-center', doc ? 'end-[0.9em] bottom-0 h-[1.45em]' : 'inset-y-0 end-9')}>
                <ClearButton label={t.clear} onClick={() => onChange('')} />
              </span>
            )}
          </div>
          <Popover.Portal>
            <Popover.Content
              align="start"
              sideOffset={6}
              collisionPadding={12}
              dir={rtl ? 'rtl' : 'ltr'}
              onOpenAutoFocus={(e) => {
                // Short lists focus the list itself, long ones the search box.
                e.preventDefault();
                requestAnimationFrame(() =>
                  (withSearch
                    ? (document.getElementById(`${listId}-search`) as HTMLElement | null)
                    : listRef.current
                  )?.focus(),
                );
              }}
              className={cn(
                'z-[150] w-[max(var(--radix-popover-trigger-width),18rem)] overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl',
                'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
                'motion-reduce:animate-none',
              )}
            >
              {withSearch && (
                <div className="flex items-center gap-2 border-b border-border px-3.5">
                  <Search className="size-4 shrink-0 text-ink-muted" aria-hidden />
                  <input
                    id={`${listId}-search`}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActive(0);
                    }}
                    onKeyDown={onKey}
                    placeholder={searchPlaceholder ?? t.search}
                    role="searchbox"
                    aria-controls={listId}
                    aria-activedescendant={visible[active] ? optionId(active) : undefined}
                    className="h-12 min-w-0 flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-ink-muted"
                  />
                </div>
              )}
              <ul
                ref={listRef}
                id={listId}
                role="listbox"
                aria-label={label}
                tabIndex={withSearch ? -1 : 0}
                onKeyDown={withSearch ? undefined : onKey}
                aria-activedescendant={!withSearch && visible[active] ? optionId(active) : undefined}
                className="max-h-80 overflow-y-auto overscroll-contain p-1.5 outline-none"
              >
                {visible.length === 0 && (
                  <li className="px-3 py-8 text-center text-sm font-medium text-ink-muted">{t.noResults}</li>
                )}
                {visible.map((option, i) => {
                  const heading = option.group && option.group !== lastGroup ? option.group : null;
                  lastGroup = option.group;
                  const on = option.value === value;
                  return (
                    <li key={option.value} role="presentation">
                      {heading && (
                        <div
                          role="presentation"
                          className={cn(
                            'px-3 pt-3 pb-1.5 text-[11px] font-bold tracking-wide text-ink-muted uppercase',
                            i > 0 && 'mt-1 border-t border-dashed border-border',
                          )}
                        >
                          {heading}
                        </div>
                      )}
                      <div
                        id={optionId(i)}
                        data-index={i}
                        role="option"
                        aria-selected={on}
                        aria-disabled={option.disabled || undefined}
                        onMouseMove={() => !option.disabled && active !== i && setActive(i)}
                        onClick={() => choose(option)}
                        className={cn(
                          'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                          i === active && !option.disabled && 'bg-action-soft/60',
                          on && 'text-brand-ink',
                          option.disabled && 'cursor-not-allowed opacity-45',
                        )}
                      >
                        {option.leading}
                        <span className="min-w-0 flex-1">
                          <span className={cn('block truncate', on ? 'font-bold' : 'font-medium')}>{option.label}</span>
                          {option.description && (
                            <span className="block truncate text-xs font-medium text-ink-muted">{option.description}</span>
                          )}
                        </span>
                        {option.trailing}
                        <Check className={cn('size-4 shrink-0 text-action', on ? 'opacity-100' : 'opacity-0')} aria-hidden />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}
    </Field>
  );
}
