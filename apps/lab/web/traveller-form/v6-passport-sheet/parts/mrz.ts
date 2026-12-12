import type { TravellerValues } from '../../kit';

/** ISO 3166 alpha-2 → alpha-3 for the countries the lab fixture offers most; unknown codes print as fillers. */
const ISO3: Record<string, string> = {
  SA: 'SAU', EG: 'EGY', AE: 'ARE', KW: 'KWT', QA: 'QAT', BH: 'BHR', OM: 'OMN', JO: 'JOR', LB: 'LBN', IQ: 'IRQ',
  SY: 'SYR', PS: 'PSE', YE: 'YEM', SD: 'SDN', LY: 'LBY', TN: 'TUN', DZ: 'DZA', MA: 'MAR', TR: 'TUR', GB: 'GBR',
  US: 'USA', DE: 'DEU', FR: 'FRA', PK: 'PAK', IN: 'IND', ID: 'IDN', MY: 'MYS', BD: 'BGD', PH: 'PHL', NG: 'NGA',
};

export const iso3 = (code: string) => ISO3[code] ?? '';

const value = (c: string) => (c === '<' ? 0 : /\d/.test(c) ? Number(c) : c.charCodeAt(0) - 55);
/** ICAO 9303 check digit: weights 7-3-1 over the characters. */
const check = (s: string) => String([...s].reduce((sum, c, i) => sum + value(c) * [7, 3, 1][i % 3], 0) % 10);

const pad = (s: string, n: number) => (s + '<'.repeat(n)).slice(0, n);
const yymmdd = (iso: string) => (iso ? iso.slice(2, 4) + iso.slice(5, 7) + iso.slice(8, 10) : '<<<<<<');
const latin = (s: string) => s.toUpperCase().replace(/[^A-Z ]/g, '').trim().replace(/\s+/g, '<');

/**
 * The two TD3 lines a passport with these values would carry. The preview shows them so the customer sees the
 * name the way the airline's reader will (the real port keeps this client-side; nothing is sent).
 */
export function buildMrz(v: TravellerValues): [string, string] {
  const issuer = pad(iso3(v.issuingCountry || v.nationality), 3);
  const names = `${latin(v.familyName)}<<${latin(v.givenName)}`;
  const line1 = pad(`P<${issuer}${names}`, 44);
  const doc = pad(v.documentNumber.slice(0, 9), 9);
  const dob = yymmdd(v.dateOfBirth);
  const exp = yymmdd(v.expiresOn);
  const personal = '<'.repeat(14);
  const parts = [doc + check(doc), dob + check(dob), exp + check(exp), personal + check(personal)];
  const line2 =
    parts[0] + pad(iso3(v.nationality), 3) + parts[1] + (v.gender || '<') + parts[2] + parts[3] +
    check(parts[0] + parts[1] + parts[2] + parts[3]);
  return [line1, line2];
}
