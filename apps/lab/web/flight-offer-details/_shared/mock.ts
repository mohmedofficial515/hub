/**
 * One offer for the details page: RUH ⇄ TZX via Istanbul, 17–24 Dec 2026, 2 adults + 1 child, economy, prices in SAR.
 *
 * Shapes follow `OfferDto` (web/src/apiEndpoint/generated/v1/types.gen.ts): slices of segments with marketing and
 * operating carrier, flight numbers, terminals, per-passenger baggage; money as decimal strings; local times with no
 * offset. Every local time below is UTC+3 (Riyadh, Istanbul, Trabzon), so differences are exact; the real page must
 * use each place's `timeZone`. Not sent by the API today (marked NEEDS BACKEND, listed in the page README):
 *   1. `aircraft` on a segment.
 *   2. `fares`: the sibling fare families of this itinerary (today the card in the results is one fare brand).
 *   3. `heldUntil` and `serviceFee`: the price hold and Goteav's own fee, shown before checkout (L-38).
 *   4. `similar`: alternatives for the sold-out state.
 * Totals equal base + taxes + serviceFee and the sum of the per-type lines (checked by hand, no float math in the UI).
 */

export type PassengerType = 'ADULT' | 'CHILD';
export type Bilingual = { ar: string; en: string };

export interface Place {
  iata: string;
  city: Bilingual;
  airport: Bilingual;
}

export interface Segment {
  id: string;
  marketing: { iata: string; name: Bilingual };
  /** Set when another airline flies it (codeshare). */
  operatedBy?: Bilingual;
  flightNumber: string;
  aircraft: string;
  origin: Place;
  destination: Place;
  originTerminal: string | null;
  destinationTerminal: string | null;
  departingAt: string;
  arrivingAt: string;
  durationMinutes: number;
}

export interface Direction {
  id: 'outbound' | 'inbound';
  segments: Segment[];
}

/** `allowed: null` means the airline did not say. */
export interface Rule {
  allowed: boolean | null;
  fee: string | null;
}

export interface BagAllowance {
  pieces: number;
  kg: number | null;
}

export interface Fare {
  id: string;
  name: string;
  /** Per segment id: checked allowance (null = none). */
  checked: Record<string, BagAllowance | null>;
  cabinBag: BagAllowance;
  /** Price of one checked bag per traveller per direction when the fare has none; null when not sold here. */
  bagAddOn: string | null;
  change: Rule;
  refund: Rule;
  seat: 'free' | 'paid' | 'unknown';
  meal: 'included' | 'paid' | 'unknown';
  price: {
    currency: string;
    /** Per type: unit amounts. Sums are checked by hand. */
    lines: { type: PassengerType; count: number; base: string; taxes: string }[];
    base: string;
    taxes: string;
    serviceFee: string;
    total: string;
  };
}

export const SEARCH = {
  id: 'srch_01JF7QK2V9',
  currency: 'SAR',
  cabin: 'ECONOMY' as const,
  passengers: [
    { slotId: 'pas_1', type: 'ADULT' as PassengerType },
    { slotId: 'pas_2', type: 'ADULT' as PassengerType },
    { slotId: 'pas_3', type: 'CHILD' as PassengerType },
  ],
};

const place = (iata: string, cityAr: string, cityEn: string, apAr: string, apEn: string): Place => ({
  iata,
  city: { ar: cityAr, en: cityEn },
  airport: { ar: apAr, en: apEn },
});

export const PLACES = {
  RUH: place('RUH', 'الرياض', 'Riyadh', 'مطار الملك خالد الدولي', 'King Khalid Intl'),
  IST: place('IST', 'إسطنبول', 'Istanbul', 'مطار إسطنبول', 'Istanbul Airport'),
  SAW: place('SAW', 'إسطنبول', 'Istanbul', 'مطار صبيحة غوكشن', 'Sabiha Gökçen'),
  TZX: place('TZX', 'طرابزون', 'Trabzon', 'مطار طرابزون', 'Trabzon Airport'),
};

const TK = { iata: 'TK', name: { ar: 'الخطوط الجوية التركية', en: 'Turkish Airlines' } };
const PC = { iata: 'PC', name: { ar: 'طيران بيغاسوس', en: 'Pegasus' } };

export const DIRECTIONS: Direction[] = [
  {
    id: 'outbound',
    segments: [
      {
        id: 'seg_1',
        marketing: TK,
        flightNumber: 'TK 143',
        aircraft: 'Airbus A321neo',
        origin: PLACES.RUH,
        destination: PLACES.IST,
        originTerminal: '3',
        destinationTerminal: 'I',
        departingAt: '2026-12-17T08:40:00',
        arrivingAt: '2026-12-17T13:05:00',
        durationMinutes: 265,
      },
      {
        id: 'seg_2',
        marketing: PC,
        flightNumber: 'PC 2214',
        aircraft: 'Boeing 737-800',
        origin: PLACES.SAW,
        destination: PLACES.TZX,
        originTerminal: null,
        destinationTerminal: null,
        departingAt: '2026-12-17T19:10:00',
        arrivingAt: '2026-12-17T21:00:00',
        durationMinutes: 110,
      },
    ],
  },
  {
    id: 'inbound',
    segments: [
      {
        id: 'seg_3',
        marketing: TK,
        flightNumber: 'TK 2133',
        aircraft: 'Airbus A320',
        origin: PLACES.TZX,
        destination: PLACES.IST,
        originTerminal: null,
        destinationTerminal: 'I',
        departingAt: '2026-12-24T20:40:00',
        arrivingAt: '2026-12-24T22:35:00',
        durationMinutes: 115,
      },
      {
        id: 'seg_4',
        marketing: TK,
        flightNumber: 'TK 144',
        aircraft: 'Boeing 777-300ER',
        origin: PLACES.IST,
        destination: PLACES.RUH,
        originTerminal: 'I',
        destinationTerminal: '3',
        departingAt: '2026-12-25T07:05:00',
        arrivingAt: '2026-12-25T11:20:00',
        durationMinutes: 255,
      },
    ],
  },
];

const FEE = '60.00';

export const FARES: Fare[] = [
  {
    id: 'basic',
    name: 'EcoFly',
    checked: { seg_1: null, seg_2: null, seg_3: null, seg_4: null },
    cabinBag: { pieces: 1, kg: 8 },
    bagAddOn: '210.00',
    change: { allowed: true, fee: '350.00' },
    refund: { allowed: false, fee: null },
    seat: 'paid',
    meal: 'paid',
    price: {
      currency: 'SAR',
      lines: [
        { type: 'ADULT', count: 2, base: '1430.00', taxes: '450.85' },
        { type: 'CHILD', count: 1, base: '1260.00', taxes: '416.85' },
      ],
      base: '4120.00',
      taxes: '1318.55',
      serviceFee: FEE,
      total: '5498.55',
    },
  },
  {
    id: 'standard',
    name: 'ExtraFly',
    checked: { seg_1: { pieces: 1, kg: 25 }, seg_2: { pieces: 1, kg: 15 }, seg_3: { pieces: 1, kg: 25 }, seg_4: { pieces: 1, kg: 25 } },
    cabinBag: { pieces: 1, kg: 8 },
    bagAddOn: null,
    change: { allowed: true, fee: '150.00' },
    refund: { allowed: null, fee: null },
    seat: 'free',
    meal: 'included',
    price: {
      currency: 'SAR',
      lines: [
        { type: 'ADULT', count: 2, base: '1670.00', taxes: '450.85' },
        { type: 'CHILD', count: 1, base: '1464.00', taxes: '416.85' },
      ],
      base: '4804.00',
      taxes: '1318.55',
      serviceFee: FEE,
      total: '6182.55',
    },
  },
  {
    id: 'flex',
    name: 'PrimeFly',
    checked: { seg_1: { pieces: 2, kg: 30 }, seg_2: { pieces: 1, kg: 20 }, seg_3: { pieces: 2, kg: 30 }, seg_4: { pieces: 2, kg: 30 } },
    cabinBag: { pieces: 1, kg: 8 },
    bagAddOn: null,
    change: { allowed: true, fee: '0.00' },
    refund: { allowed: true, fee: '0.00' },
    seat: 'free',
    meal: 'included',
    price: {
      currency: 'SAR',
      lines: [
        { type: 'ADULT', count: 2, base: '2050.00', taxes: '450.85' },
        { type: 'CHILD', count: 1, base: '1790.00', taxes: '416.85' },
      ],
      base: '5890.00',
      taxes: '1318.55',
      serviceFee: FEE,
      total: '7268.55',
    },
  },
];

export const OFFER = {
  id: 'off_0000AqTK9xRz',
  searchId: SEARCH.id,
  /** The fare the traveller picked in the results (the page opens on it). */
  pickedFareId: 'standard',
  /** NEEDS BACKEND: how long the supplier holds this price, from the moment the page loads. */
  holdSeconds: 14 * 60,
};

/** State "price changed": the picked fare went up; the breakdown below is the new one. */
export const PRICE_CHANGE = {
  fareId: 'standard',
  oldTotal: '6182.55',
  newTotal: '6368.55',
  newTaxes: '1504.55',
};

/** State "sold out": NEEDS BACKEND alternatives for the same trip. */
export const SIMILAR = [
  { id: 'off_alt_1', carrier: 'Turkish Airlines', label: { ar: 'مباشرة إلى إسطنبول ثم طرابزون', en: 'Via Istanbul, one airport' }, total: '6420.00', durationMinutes: 700 },
  { id: 'off_alt_2', carrier: 'flynas', label: { ar: 'عبر إسطنبول، أرخص', en: 'Via Istanbul, cheaper' }, total: '5870.00', durationMinutes: 785 },
];
