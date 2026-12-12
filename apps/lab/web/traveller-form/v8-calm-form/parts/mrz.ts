import { EMPTY_TRAVELLER, type TravellerValues } from '../../kit';

/** ISO 3166 alpha-2 → alpha-3 for the countries the sample uses. */
const ISO3: Record<string, string> = { SA: 'SAU', EG: 'EGY', AE: 'ARE', KW: 'KWT', QA: 'QAT', JO: 'JOR', TR: 'TUR' };

const value = (c: string) => (c === '<' ? 0 : /\d/.test(c) ? Number(c) : c.charCodeAt(0) - 55);
/** ICAO 9303 Part 3 check digit: weights 7-3-1, `<` = 0, A–Z = 10–35. */
const check = (s: string) => String([...s].reduce((sum, c, i) => sum + value(c) * [7, 3, 1][i % 3], 0) % 10);
const pad = (s: string, n: number) => (s + '<'.repeat(n)).slice(0, n);
const yymmdd = (iso: string) => (iso ? iso.slice(2, 4) + iso.slice(5, 7) + iso.slice(8, 10) : '<<<<<<');
const latin = (s: string) => s.toUpperCase().replace(/[^A-Z ]/g, '').trim().replace(/\s+/g, '<');

/** TD1 (ID-1 card, back): 3 lines × 30, with real check digits. Part 5; composite over L1 6–30, L2 1–7, 9–15, 19–29. */
function buildTd1(v: TravellerValues): [string, string, string] {
  const issuer = pad(ISO3[v.issuingCountry || v.nationality] ?? '', 3);
  const doc = pad(v.documentNumber.slice(0, 9), 9);
  const line1 = `ID${issuer}${doc}${check(doc)}${'<'.repeat(15)}`;
  const dob = yymmdd(v.dateOfBirth);
  const exp = yymmdd(v.expiresOn);
  const opt2 = '<'.repeat(11);
  const dobPart = dob + check(dob);
  const expPart = exp + check(exp);
  const composite = check(line1.slice(5, 30) + dobPart + expPart + opt2);
  const line2 = `${dobPart}${v.gender || '<'}${expPart}${pad(ISO3[v.nationality] ?? '', 3)}${opt2}${composite}`;
  const line3 = pad(`${latin(v.familyName)}<<${latin(v.givenName)}`, 30);
  return [line1, line2, line3];
}

/** "Try an example" in ID mode (the kit only ships a TD3 sample). */
export const SAMPLE_TD1 = buildTd1({
  ...EMPTY_TRAVELLER,
  familyName: 'HASSAN',
  givenName: 'OMAR KHALED',
  documentNumber: 'X12345678',
  issuingCountry: 'EG',
  nationality: 'EG',
  dateOfBirth: '1988-03-12',
  gender: 'M',
  expiresOn: '2031-05-21',
  documentType: 'NATIONAL_ID',
}).join('\n');
