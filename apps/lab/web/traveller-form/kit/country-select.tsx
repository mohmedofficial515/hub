import { useMemo, type ReactNode } from 'react';
import { Globe2 } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { COUNTRIES, type Country, type CountryUse } from '@lab/mocks/countries';
// The real site already depends on country-flag-icons; the lab reads it from web's own packages.
import * as FLAGS from '../../../../../../web/node_modules/country-flag-icons/string/3x2/index.js';
import { kitMessages } from './i18n';
import { Select, type SelectOption } from './select';
import type { Appearance } from './field';

const SVG = FLAGS as unknown as Record<string, string | undefined>;

/** A country's flag, 3:2, from the same set the phone picker uses. Nothing for an unknown code. */
export function Flag({ code, className }: { code: string; className?: string }) {
  const svg = SVG[code];
  if (!svg) return <span className={className ?? 'inline-block h-4 w-6 shrink-0 rounded-[3px] bg-surface-3'} aria-hidden />;
  return (
    <img
      src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
      alt=""
      aria-hidden
      className={className ?? 'h-4 w-6 shrink-0 rounded-[3px] object-cover shadow-[0_0_0_1px_rgb(0_0_0/0.08)]'}
    />
  );
}

const names = new Map<string, Intl.DisplayNames>();
/** The country's name in the page language (as `countryName` in web `lib/countries.ts`). */
export function countryName(code: string, locale: string): string {
  if (!names.has(locale)) names.set(locale, new Intl.DisplayNames([locale], { type: 'region' }));
  return names.get(locale)!.of(code) ?? code;
}

export interface CountrySelectProps {
  /** `document`: printed on a travel document (see `Appearance`). */
  appearance?: Appearance;
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Which switch of the admin list decides what is offered. */
  use: CountryUse;
  /** Codes listed first under "Suggested" (the profile nationality, the residence, the other field). */
  suggested?: readonly string[];
  /** The list from the API; the lab uses its fixture. */
  countries?: readonly Country[];
  placeholder?: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  clearable?: boolean;
  /** How the chosen country is drawn in the trigger (e.g. flag + ISO code on a document); defaults to flag + name. */
  renderValue?: (option: SelectOption) => ReactNode;
  className?: string;
}

/**
 * Nationality, passport issuer or phone country: only the countries switched on for `use`, each with its flag,
 * its name in the page language and its ISO code; searchable by local name, English name, code and dial code.
 * A saved value that is switched off since stays shown (greyed, "not available now"), as the real form keeps it.
 */
export function CountrySelect({
  appearance,
  label,
  value,
  onChange,
  use,
  suggested = [],
  countries = COUNTRIES,
  placeholder,
  hint,
  error,
  optional,
  clearable,
  renderValue,
  className,
}: CountrySelectProps) {
  const t = useT(kitMessages);
  const locale = useLocale();

  const options = useMemo<SelectOption[]>(() => {
    const byCode = new Map(countries.map((c) => [c.isoCode, c]));
    const enabled = countries.filter((c) => c[use]);
    const toOption = (c: Country, group: string): SelectOption => {
      const local = countryName(c.isoCode, locale);
      const off = !c[use];
      return {
        value: c.isoCode,
        label: local,
        description: off ? t.countryOff : locale === 'en' ? undefined : c.name,
        leading: <Flag code={c.isoCode} />,
        trailing: (
          <span dir="ltr" className="rounded-md bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
            {use === 'phone' ? c.dialCode : c.isoCode}
          </span>
        ),
        group,
        keywords: [c.name, c.isoCode, c.dialCode ?? '', countryName(c.isoCode, 'en')],
        // A switched-off saved value is shown but cannot be picked again once changed.
        disabled: off && c.isoCode !== value,
      };
    };
    const top = suggested
      .map((code) => byCode.get(code))
      .filter((c): c is Country => Boolean(c && c[use]));
    const rest = enabled
      .filter((c) => !top.includes(c))
      .sort((a, b) => countryName(a.isoCode, locale).localeCompare(countryName(b.isoCode, locale), locale));
    const list = [...top.map((c) => toOption(c, t.suggested)), ...rest.map((c) => toOption(c, t.allCountries))];
    const saved = byCode.get(value);
    if (saved && !saved[use]) list.unshift(toOption(saved, t.suggested));
    // No heading at all when nothing is suggested.
    return top.length || (saved && !saved[use]) ? list : list.map((o) => ({ ...o, group: undefined }));
  }, [countries, use, suggested, locale, value, t]);

  return (
    <Select
      appearance={appearance}
      renderValue={renderValue}
      label={label}
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      icon={Globe2}
      hint={hint}
      error={error}
      optional={optional}
      clearable={clearable}
      searchable
      className={className}
    />
  );
}
