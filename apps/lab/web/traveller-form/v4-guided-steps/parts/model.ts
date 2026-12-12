import { validate, type Errors, type Relationship, type TravellerValues } from '../../kit';

export type StepId = 'who' | 'personal' | 'document';
export type View = StepId | 'summary';
export const STEPS: StepId[] = ['who', 'personal', 'document'];

export type FieldKey = keyof TravellerValues;
export type StepErrors = Errors;

/** Which fields each step owns, in the order they are drawn (the first one with an error gets focus). */
export const STEP_FIELDS: Record<StepId, FieldKey[]> = {
  who: ['relationship'],
  personal: ['givenName', 'familyName', 'dateOfBirth', 'gender', 'title', 'nationality'],
  document: ['documentType', 'documentNumber', 'issuingCountry', 'expiresOn', 'nativeGivenName', 'nativeFamilyName', 'nickname', 'frequentFlyer'],
};

/** The issuing country defaults to the nationality once a document is started, as the real form will send it. */
export function withDefaults(v: TravellerValues): TravellerValues {
  const started = Boolean(v.documentNumber || v.expiresOn);
  return started && !v.issuingCountry && v.nationality ? { ...v, issuingCountry: v.nationality } : v;
}

export const documentStarted = (v: TravellerValues) => Boolean(v.documentNumber || v.issuingCountry || v.expiresOn);

/** `validate()` limited to one step's fields, plus the relationship that step 1 asks for. */
export function validateStep(step: StepId, v: TravellerValues): StepErrors {
  const all: StepErrors = { ...validate(withDefaults(v)) };
  if (!v.relationship) all.relationship = 'required';
  const own = STEP_FIELDS[step];
  return Object.fromEntries(Object.entries(all).filter(([k]) => own.includes(k as FieldKey))) as StepErrors;
}

/** The first step that does not pass, or null. */
export function firstFailingStep(v: TravellerValues): StepId | null {
  return STEPS.find((s) => Object.keys(validateStep(s, v)).length > 0) ?? null;
}

export const RELATIONSHIP_ORDER: Relationship[] = ['SELF', 'SPOUSE', 'CHILD', 'PARENT', 'SIBLING', 'RELATIVE', 'FRIEND', 'COLLEAGUE', 'OTHER'];

/** Airlines offered for a frequent-flyer number (the real list comes from the airlines catalogue). */
export const FF_AIRLINES: { iata: string; ar: string; en: string }[] = [
  { iata: 'MS', ar: 'مصر للطيران', en: 'EgyptAir' },
  { iata: 'SV', ar: 'الخطوط السعودية', en: 'Saudia' },
  { iata: 'EK', ar: 'طيران الإمارات', en: 'Emirates' },
  { iata: 'QR', ar: 'الخطوط القطرية', en: 'Qatar Airways' },
  { iata: 'EY', ar: 'الاتحاد للطيران', en: 'Etihad' },
  { iata: 'TK', ar: 'الخطوط التركية', en: 'Turkish Airlines' },
];

/** Lab state from the frame hash: `?scenario=edit` opens a saved traveller on the summary, `&step=…`, `&save=fail`. */
export function readScenario() {
  const q = new URLSearchParams(location.hash.split('?')[1] ?? '');
  const step = q.get('step');
  return {
    edit: q.get('scenario') === 'edit',
    step: (['who', 'personal', 'document', 'summary'] as const).find((s) => s === step) ?? null,
    failSave: q.get('save') === 'fail',
  };
}

export function mockSave(fail: boolean): Promise<void> {
  return new Promise((resolve, reject) => setTimeout(() => (fail ? reject(new Error('mock')) : resolve()), 1100));
}
