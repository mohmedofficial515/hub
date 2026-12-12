import type { TravellerValues } from '../../kit';

/** ISO 3166 alpha-2 → alpha-3 for the countries the lab fixture offers most; unknown codes print as fillers. */
const ISO3: Record<string, string> = {
  SA: 'SAU',
  EG: 'EGY',
  AE: 'ARE',
  KW: 'KWT',
  QA: 'QAT',
  BH: 'BHR',
  OM: 'OMN',
  JO: 'JOR',
  LB: 'LBN',
  IQ: 'IRQ',
  SY: 'SYR',
  PS: 'PSE',
  YE: 'YEM',
  SD: 'SDN',
  LY: 'LBY',
  TN: 'TUN',
  DZ: 'DZA',
  MA: 'MAR',
  TR: 'TUR',
  GB: 'GBR',
  US: 'USA',
  DE: 'DEU',
  FR: 'FRA',
  PK: 'PAK',
  IN: 'IND',
  ID: 'IDN',
  MY: 'MYS',
  BD: 'BGD',
  PH: 'PHL',
  NG: 'NGA',
};

export const iso3 = (code: string) => ISO3[code] ?? '';

const value = (c: string) => (c === '<' ? 0 : /\d/.test(c) ? Number(c) : c.charCodeAt(0) - 55);
/** ICAO 9303 Part 3 check digit: weights 7-3-1, `<` = 0, A–Z = 10–35. */
export const check = (s: string) =>
  String([...s].reduce((sum, c, i) => sum + value(c) * [7, 3, 1][i % 3], 0) % 10);

const pad = (s: string, n: number) => (s + '<'.repeat(n)).slice(0, n);
const yymmdd = (iso: string) => (iso ? iso.slice(2, 4) + iso.slice(5, 7) + iso.slice(8, 10) : '<<<<<<');
const latin = (s: string) =>
  s
    .toUpperCase()
    .replace(/[^A-Z ]/g, '')
    .trim()
    .replace(/\s+/g, '<');
const names = (v: TravellerValues) => `${latin(v.familyName)}<<${latin(v.givenName)}`;

/** TD3 (passport data page): 2 lines × 44. Part 4 §4.2. */
export function buildTd3(v: TravellerValues): [string, string] {
  const issuer = pad(iso3(v.issuingCountry), 3);
  const line1 = pad(`P<${issuer}${names(v)}`, 44);
  const doc = pad(v.documentNumber.slice(0, 9), 9);
  const dob = yymmdd(v.dateOfBirth);
  const exp = yymmdd(v.expiresOn);
  const personal = '<'.repeat(14);
  const parts = [doc + check(doc), dob + check(dob), exp + check(exp), personal + check(personal)];
  const line2 =
    parts[0] +
    pad(iso3(v.nationality), 3) +
    parts[1] +
    (v.gender || '<') +
    parts[2] +
    parts[3] +
    check(parts[0] + parts[1] + parts[2] + parts[3]);
  return [line1, line2];
}

/** TD1 (ID-1 card, back): 3 lines × 30. Part 5 §4.2.2; composite over L1 6–30, L2 1–7, 9–15, 19–29. */
export function buildTd1(v: TravellerValues): [string, string, string] {
  const issuer = pad(iso3(v.issuingCountry), 3);
  const doc = pad(v.documentNumber.slice(0, 9), 9);
  const opt1 = '<'.repeat(15);
  const line1 = `ID${issuer}${doc}${check(doc)}${opt1}`;
  const dob = yymmdd(v.dateOfBirth);
  const exp = yymmdd(v.expiresOn);
  const opt2 = '<'.repeat(11);
  const dobPart = dob + check(dob);
  const expPart = exp + check(exp);
  const composite = check(line1.slice(5, 30) + dobPart + expPart + opt2);
  const line2 = `${dobPart}${v.gender || '<'}${expPart}${pad(iso3(v.nationality), 3)}${opt2}${composite}`;
  const line3 = pad(names(v), 30);
  return [line1, line2, line3];
}

/** Hides the document number inside an MRZ line (keeps its last four), as the visual zone does. */
export function maskInLine(line: string, start: number, number: string): string {
  const hidden = Math.max(0, Math.min(9, number.length) - 4);
  return line.slice(0, start) + '•'.repeat(hidden) + line.slice(start + hidden);
}
