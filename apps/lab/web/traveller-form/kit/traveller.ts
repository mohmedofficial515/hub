/**
 * @file The traveller form's model in the lab: values, the checks the real zod schema runs, the age category and
 * passport validity, and a stand-in for the backend MRZ reader (`TravellerMrzController_parse`).
 * Shapes follow `CreateTravellerDto` so a port swaps these for the real hooks without reshaping.
 */

export type Relationship = 'SELF' | 'SPOUSE' | 'CHILD' | 'PARENT' | 'SIBLING' | 'RELATIVE' | 'FRIEND' | 'COLLEAGUE' | 'OTHER';
export type Title = 'MR' | 'MS' | 'MRS' | 'MISS' | 'DR';
export type Gender = 'M' | 'F';
export type DocumentType = 'PASSPORT' | 'NATIONAL_ID';
export type AgeCategory = 'ADULT' | 'CHILD' | 'INFANT';

export interface TravellerValues {
  relationship: Relationship | '';
  title: Title | '';
  givenName: string;
  familyName: string;
  nativeGivenName: string;
  nativeFamilyName: string;
  nickname: string;
  dateOfBirth: string; // ISO
  gender: Gender | '';
  nationality: string;
  documentType: DocumentType;
  documentNumber: string;
  issuingCountry: string;
  expiresOn: string; // ISO
  frequentFlyer: { airlineIata: string; number: string }[];
}

export const EMPTY_TRAVELLER: TravellerValues = {
  relationship: '',
  title: '',
  givenName: '',
  familyName: '',
  nativeGivenName: '',
  nativeFamilyName: '',
  nickname: '',
  dateOfBirth: '',
  gender: '',
  nationality: '',
  documentType: 'PASSPORT',
  documentNumber: '',
  issuingCountry: '',
  expiresOn: '',
  frequentFlyer: [],
};

/** A filled example (edit mode, and the "returning customer" scenario). */
export const SAMPLE_TRAVELLER: TravellerValues = {
  ...EMPTY_TRAVELLER,
  relationship: 'SPOUSE',
  title: 'MRS',
  givenName: 'SARA MAHMOUD',
  familyName: 'ABDELRAHMAN',
  nativeGivenName: 'سارة محمود',
  nativeFamilyName: 'عبد الرحمن',
  dateOfBirth: '1993-07-18',
  gender: 'F',
  nationality: 'EG',
  documentNumber: 'A27718402',
  issuingCountry: 'EG',
  expiresOn: '2027-03-02',
};

export const RELATIONSHIPS: Relationship[] = ['SELF', 'SPOUSE', 'CHILD', 'PARENT', 'SIBLING', 'RELATIVE', 'FRIEND', 'COLLEAGUE', 'OTHER'];
export const TITLES: Title[] = ['MR', 'MRS', 'MS', 'MISS', 'DR'];

/** Today in the customer's own time zone (not UTC: after midnight in Cairo or Riyadh UTC is still yesterday). */
export const todayIso = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
export const addYears = (iso: string, years: number) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${y + years}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};
export const addMonths = (iso: string, months: number) => {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().slice(0, 10);
};

/** Age in whole years on `on` (today by default). */
export function ageOn(dateOfBirth: string, on = todayIso()): number {
  const [by, bm, bd] = dateOfBirth.split('-').map(Number);
  const [y, m, d] = on.split('-').map(Number);
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
}

/** Airline categories: under 2 infant, 2–11 child, 12+ adult (the backend's `type`). */
export function ageCategory(dateOfBirth: string): AgeCategory | null {
  if (!dateOfBirth) return null;
  const age = ageOn(dateOfBirth);
  return age < 2 ? 'INFANT' : age < 12 ? 'CHILD' : 'ADULT';
}

/** `ok` 6+ months left, `soon` less than 6 months (many countries refuse entry), `expired`. */
export function passportValidity(expiresOn: string): 'ok' | 'soon' | 'expired' | null {
  if (!expiresOn) return null;
  const today = todayIso();
  if (expiresOn <= today) return 'expired';
  return expiresOn < addMonths(today, 6) ? 'soon' : 'ok';
}

/** Title suggested from gender and age, so most people never open the title list. */
export function suggestedTitle(gender: Gender | '', dateOfBirth: string): Title | '' {
  if (!gender) return '';
  const category = ageCategory(dateOfBirth);
  if (gender === 'M') return 'MR';
  return category && category !== 'ADULT' ? 'MISS' : 'MS';
}

export type Errors = Partial<Record<keyof TravellerValues, 'required' | 'invalid' | 'future' | 'expired'>>;

/** The same rules as web `apiEndpoint/travellers/validations.ts`, returning keys the version translates. */
export function validate(v: TravellerValues): Errors {
  const e: Errors = {};
  if (!v.givenName.trim()) e.givenName = 'required';
  if (!v.familyName.trim()) e.familyName = 'required';
  if (!v.dateOfBirth) e.dateOfBirth = 'required';
  else if (v.dateOfBirth > todayIso()) e.dateOfBirth = 'future';
  if (!v.gender) e.gender = 'required';
  const anyDoc = v.documentNumber || v.issuingCountry || v.expiresOn;
  if (anyDoc) {
    if (!/^[A-Z0-9]{4,20}$/.test(v.documentNumber)) e.documentNumber = v.documentNumber ? 'invalid' : 'required';
    if (!v.issuingCountry) e.issuingCountry = 'required';
    if (!v.expiresOn) e.expiresOn = 'required';
    else if (v.expiresOn <= todayIso()) e.expiresOn = 'expired';
  }
  return e;
}

/** How many of the required facts are in, for a progress line. Document counts as one when started. */
export function completion(v: TravellerValues): { done: number; total: number } {
  // Nationality is optional (as in `validate()` and the API), so it is not counted.
  const checks = [v.givenName, v.familyName, v.dateOfBirth, v.gender];
  const docStarted = Boolean(v.documentNumber || v.issuingCountry || v.expiresOn);
  if (docStarted) checks.push(v.documentNumber && v.issuingCountry && v.expiresOn ? 'x' : '');
  return { done: checks.filter(Boolean).length, total: checks.length };
}

// ── MRZ (stand-in for the backend reader; the real form calls `useParseMrz`) ───────────────────────────

/** A valid TD3 sample the versions can offer as "try an example". */
export const SAMPLE_MRZ = 'P<EGYHASSAN<<OMAR<KHALED<<<<<<<<<<<<<<<<<<<<\nA123456784EGY8803126M3105216<<<<<<<<<<<<<<04';

/** ICAO 9303 check digit: weights 7-3-1, digits as is, A-Z as 10-35, '<' as 0. */
export function mrzCheckDigit(field: string): string {
  const value = (c: string) => (c === '<' ? 0 : /\d/.test(c) ? Number(c) : c.charCodeAt(0) - 55);
  return String([...field].reduce((sum, c, i) => sum + value(c) * [7, 3, 1][i % 3], 0) % 10);
}
const checks = (pairs: Array<[string, string]>) => pairs.every(([field, digit]) => digit === '<' ? /^<*$/.test(field) : mrzCheckDigit(field) === digit);

const ISO3: Record<string, string> = {
  EGY: 'EG', SAU: 'SA', ARE: 'AE', KWT: 'KW', QAT: 'QA', BHR: 'BH', OMN: 'OM', JOR: 'JO', TUR: 'TR', GBR: 'GB', USA: 'US',
};

/**
 * Reads the machine-readable lines of a passport (TD3, 2 × 44) or an ID card (TD1, 3 × 30); null when they are
 * neither (the real reader also checks the digits).
 */
export function parseMrz(text: string): Partial<TravellerValues> | null {
  const lines = text.toUpperCase().replace(/ /g, '').split(/\r?\n/).filter(Boolean);
  const pivot = Number(String(new Date().getFullYear()).slice(2));
  const birth = (s: string) => `${Number(s.slice(0, 2)) > pivot ? '19' : '20'}${s.slice(0, 2)}-${s.slice(2, 4)}-${s.slice(4, 6)}`;
  const expiry = (s: string) => `20${s.slice(0, 2)}-${s.slice(2, 4)}-${s.slice(4, 6)}`;
  const names = (s: string) => {
    const [family, given = ''] = s.split('<<');
    return { familyName: family.replace(/</g, ' ').trim(), givenName: given.replace(/</g, ' ').trim() };
  };
  const sexOf = (c: string): Gender | '' => (c === 'M' || c === 'F' ? c : '');

  if (lines.length === 2 && lines.every((l) => l.length === 44) && lines[0][0] === 'P') {
    const [l1, l2] = lines;
    // Number, birth, expiry and the composite must all check, or the lines were mistyped: fill nothing.
    const composite = l2.slice(0, 10) + l2.slice(13, 20) + l2.slice(21, 43);
    if (!checks([[l2.slice(0, 9), l2[9]], [l2.slice(13, 19), l2[19]], [l2.slice(21, 27), l2[27]], [composite, l2[43]]])) return null;
    return {
      ...names(l1.slice(5)),
      documentNumber: l2.slice(0, 9).replace(/</g, ''),
      nationality: ISO3[l2.slice(10, 13)] ?? '',
      issuingCountry: ISO3[l1.slice(2, 5)] ?? '',
      dateOfBirth: birth(l2.slice(13, 19)),
      gender: sexOf(l2[20]),
      expiresOn: expiry(l2.slice(21, 27)),
      documentType: 'PASSPORT',
    };
  }
  if (lines.length === 3 && lines.every((l) => l.length === 30) && /^[IAC]/.test(lines[0])) {
    const [l1, l2, l3] = lines;
    const composite = l1.slice(5, 30) + l2.slice(0, 7) + l2.slice(8, 15) + l2.slice(18, 29);
    if (!checks([[l1.slice(5, 14), l1[14]], [l2.slice(0, 6), l2[6]], [l2.slice(8, 14), l2[14]], [composite, l2[29]]])) return null;
    return {
      ...names(l3),
      documentNumber: l1.slice(5, 14).replace(/</g, ''),
      issuingCountry: ISO3[l1.slice(2, 5)] ?? '',
      dateOfBirth: birth(l2.slice(0, 6)),
      gender: sexOf(l2[7]),
      expiresOn: expiry(l2.slice(8, 14)),
      nationality: ISO3[l2.slice(15, 18)] ?? '',
      documentType: 'NATIONAL_ID',
    };
  }
  return null;
}
