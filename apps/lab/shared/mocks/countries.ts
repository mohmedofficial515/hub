/**
 * @file The admin-managed country list, shaped like `GET /countries` (web `apiEndpoint/countries/types.ts`)
 * @description Each country is switched on per use (nationality, document issuer, phone). A few are switched off
 * on purpose so versions show that only enabled countries are offered, and that a saved value that is now off
 * still shows (as in `countryOptionsFor(..., keep)`).
 */

export type CountryUse = 'nationality' | 'document' | 'phone';

export interface Country {
  isoCode: string;
  name: string;
  dialCode: string | null;
  nationality: boolean;
  document: boolean;
  phone: boolean;
  sortOrder: number;
}

const ROWS: Array<[string, string, string, number?]> = [
  ['SA', 'Saudi Arabia', '+966'],
  ['EG', 'Egypt', '+20'],
  ['AE', 'United Arab Emirates', '+971'],
  ['KW', 'Kuwait', '+965'],
  ['QA', 'Qatar', '+974'],
  ['BH', 'Bahrain', '+973'],
  ['OM', 'Oman', '+968'],
  ['JO', 'Jordan', '+962'],
  ['LB', 'Lebanon', '+961'],
  ['IQ', 'Iraq', '+964'],
  ['SY', 'Syria', '+963', 0b011],
  ['PS', 'Palestine', '+970'],
  ['YE', 'Yemen', '+967', 0b001],
  ['SD', 'Sudan', '+249'],
  ['LY', 'Libya', '+218'],
  ['TN', 'Tunisia', '+216'],
  ['DZ', 'Algeria', '+213'],
  ['MA', 'Morocco', '+212'],
  ['TR', 'Turkey', '+90'],
  ['PK', 'Pakistan', '+92'],
  ['IN', 'India', '+91'],
  ['BD', 'Bangladesh', '+880'],
  ['ID', 'Indonesia', '+62'],
  ['MY', 'Malaysia', '+60'],
  ['PH', 'Philippines', '+63'],
  ['GB', 'United Kingdom', '+44'],
  ['US', 'United States', '+1'],
  ['CA', 'Canada', '+1'],
  ['DE', 'Germany', '+49'],
  ['FR', 'France', '+33'],
  ['IT', 'Italy', '+39'],
  ['ES', 'Spain', '+34'],
  ['NL', 'Netherlands', '+31'],
  ['SE', 'Sweden', '+46'],
  ['CH', 'Switzerland', '+41'],
  ['AU', 'Australia', '+61'],
  ['NG', 'Nigeria', '+234'],
  ['KE', 'Kenya', '+254'],
  ['ET', 'Ethiopia', '+251'],
  ['RU', 'Russia', '+7', 0b000],
  ['CN', 'China', '+86'],
  ['JP', 'Japan', '+81'],
];

/** Bits: nationality, document, phone (1 = on). Default all on. */
export const COUNTRIES: Country[] = ROWS.map(([isoCode, name, dialCode, bits = 0b111], i) => ({
  isoCode,
  name,
  dialCode,
  nationality: Boolean(bits & 0b100),
  document: Boolean(bits & 0b010),
  phone: Boolean(bits & 0b001),
  sortOrder: i,
}));

/** The profile values a version may use to suggest countries (nationality, residence). */
export const PROFILE_COUNTRIES = { nationality: 'EG', residence: 'SA' } as const;
