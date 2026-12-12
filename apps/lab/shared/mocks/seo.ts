/**
 * Fixtures for the SEO landing pages (airline page, guide page). Shaped like what the content API would return:
 * language-neutral facts (codes, numbers, ISO dates) plus short `{ ar, en }` text fields. All figures are MOCK data
 * for layout work only; nothing here is a real fare or a real airline rule.
 */
export type Locale = 'ar' | 'en';
export interface L {
  ar: string;
  en: string;
}
export const pick = (l: L, locale: Locale) => l[locale];

/** "Today" of the mock world, so "seen 2 days ago" is stable. */
export const TODAY = '2026-12-05';

export const AIRPORTS: Record<string, { city: L; name: L }> = {
  RUH: { city: { ar: 'الرياض', en: 'Riyadh' }, name: { ar: 'مطار الملك خالد الدولي', en: 'King Khalid International' } },
  JED: { city: { ar: 'جدة', en: 'Jeddah' }, name: { ar: 'مطار الملك عبدالعزيز الدولي', en: 'King Abdulaziz International' } },
  MED: { city: { ar: 'المدينة المنورة', en: 'Medina' }, name: { ar: 'مطار الأمير محمد بن عبدالعزيز', en: 'Prince Mohammad bin Abdulaziz' } },
  DMM: { city: { ar: 'الدمام', en: 'Dammam' }, name: { ar: 'مطار الملك فهد الدولي', en: 'King Fahd International' } },
  CAI: { city: { ar: 'القاهرة', en: 'Cairo' }, name: { ar: 'مطار القاهرة الدولي', en: 'Cairo International' } },
  IST: { city: { ar: 'إسطنبول', en: 'Istanbul' }, name: { ar: 'مطار إسطنبول', en: 'Istanbul Airport' } },
  DXB: { city: { ar: 'دبي', en: 'Dubai' }, name: { ar: 'مطار دبي الدولي', en: 'Dubai International' } },
  SSH: { city: { ar: 'شرم الشيخ', en: 'Sharm El Sheikh' }, name: { ar: 'مطار شرم الشيخ الدولي', en: 'Sharm El Sheikh International' } },
};

export const city = (code: string, locale: Locale) => AIRPORTS[code]?.city[locale] ?? code;

/* ------------------------------------------------------------------ formatting */

const tag = (locale: Locale) => (locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB');
const parse = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
export const addDays = (iso: string, n: number) => {
  const d = parse(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
/** "3 Dec 2026" / "3 ديسمبر 2026" (Latin digits in every locale). */
export const fmtDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(tag(locale), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(parse(iso));
export const fmtDay = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(tag(locale), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(parse(iso));
export const daysAgo = (iso: string) => Math.round((parse(TODAY).getTime() - parse(iso).getTime()) / 86400000);
export const fmtMoney = (amount: number, currency: string, locale: Locale) =>
  new Intl.NumberFormat(tag(locale), { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
export const fmtDuration = (min: number, locale: Locale) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return locale === 'ar' ? `${h} س${m ? ` ${m} د` : ''}` : `${h}h${m ? ` ${m}m` : ''}`;
};

/* ------------------------------------------------------------------ airline page */

export interface FaqItem {
  q: L;
  a: L;
}
export interface AirlineRoute {
  from: string;
  to: string;
  /** Lowest fare Goteav saw, per adult, one way. */
  price: number;
  currency: string;
  /** The day that fare was seen. A price is never shown without it. */
  seenAt: string;
  durationMin: number;
  nonstop: boolean;
  /** Other airlines flying the same route (slugs from OTHER_AIRLINES). */
  others: string[];
}
export interface Airline {
  slug: string;
  iata: string;
  name: L;
  /** Letters for the neutral monogram box (never a real logo). */
  monogram: string;
  alliance: L | null;
  hubs: string[];
  fleet: string[];
  baggage: { carryOn: L; checked: L; note: L } | null;
  intro: L[];
  routes: AirlineRoute[];
  checkIn: { title: L; items: L[] } | null;
  faq: FaqItem[];
  updatedAt: string;
}

export const OTHER_AIRLINES: Record<string, { name: L; iata: string }> = {
  flynas: { name: { ar: 'طيران ناس', en: 'flynas' }, iata: 'XY' },
  egyptair: { name: { ar: 'مصر للطيران', en: 'EgyptAir' }, iata: 'MS' },
  turkish: { name: { ar: 'الخطوط التركية', en: 'Turkish Airlines' }, iata: 'TK' },
  flyadeal: { name: { ar: 'طيران أديل', en: 'flyadeal' }, iata: 'F3' },
  flydubai: { name: { ar: 'فلاي دبي', en: 'flydubai' }, iata: 'FZ' },
  emirates: { name: { ar: 'طيران الإمارات', en: 'Emirates' }, iata: 'EK' },
};

export const SAUDIA: Airline = {
  slug: 'saudia',
  iata: 'SV',
  name: { ar: 'الخطوط السعودية', en: 'Saudia' },
  monogram: 'SV',
  alliance: { ar: 'سكاي تيم', en: 'SkyTeam' },
  hubs: ['JED', 'RUH', 'MED'],
  fleet: ['A320', 'A321', 'A330', 'B777', 'B787'],
  baggage: {
    carryOn: { ar: 'حقيبة يد واحدة حتى 7 كجم', en: 'One cabin bag up to 7 kg' },
    checked: { ar: 'من 23 كجم في الاقتصادي، بحسب نوع التذكرة', en: 'From 23 kg in Economy, depending on the fare' },
    note: { ar: 'تختلف الأوزان بحسب المسار والفئة، والمعتمد ما هو مكتوب على تذكرتك.', en: 'Allowances vary by route and cabin. Your ticket is the final word.' },
  },
  intro: [
    {
      ar: 'الخطوط السعودية هي الناقل الوطني للمملكة، وتربط جدة والرياض والمدينة المنورة بعشرات الوجهات في الخليج ومصر وتركيا وأوروبا وآسيا.',
      en: 'Saudia is the national carrier of Saudi Arabia, linking Jeddah, Riyadh and Medina with dozens of destinations across the Gulf, Egypt, Turkey, Europe and Asia.',
    },
    {
      ar: 'قارن هنا أسعار رحلاتها على مساراتك، واحجز بالعربية، وتصلك التذكرة الإلكترونية على بريدك.',
      en: 'Compare its fares on your route here, book in your language, and get the e-ticket by e-mail.',
    },
  ],
  routes: [
    { from: 'RUH', to: 'CAI', price: 612, currency: 'SAR', seenAt: '2026-12-04', durationMin: 170, nonstop: true, others: ['flynas', 'egyptair'] },
    { from: 'JED', to: 'CAI', price: 548, currency: 'SAR', seenAt: '2026-12-04', durationMin: 140, nonstop: true, others: ['egyptair', 'flynas', 'flyadeal'] },
    { from: 'JED', to: 'IST', price: 905, currency: 'SAR', seenAt: '2026-12-03', durationMin: 250, nonstop: true, others: ['turkish', 'flynas'] },
    { from: 'RUH', to: 'DXB', price: 430, currency: 'SAR', seenAt: '2026-12-03', durationMin: 125, nonstop: true, others: ['flydubai', 'emirates', 'flynas'] },
    { from: 'MED', to: 'CAI', price: 590, currency: 'SAR', seenAt: '2026-12-01', durationMin: 135, nonstop: true, others: ['egyptair'] },
    { from: 'DMM', to: 'CAI', price: 700, currency: 'SAR', seenAt: '2026-11-27', durationMin: 190, nonstop: true, others: ['flynas', 'egyptair'] },
  ],
  checkIn: {
    title: { ar: 'تسجيل الدخول وصعود الطائرة', en: 'Check-in and boarding' },
    items: [
      { ar: 'التسجيل عبر الإنترنت يفتح قبل الرحلة بـ 24 ساعة ويُغلق قبلها بساعة.', en: 'Online check-in opens 24 hours before departure and closes 1 hour before.' },
      { ar: 'يُغلق مكتب الحقائب قبل الإقلاع بـ 60 دقيقة في الرحلات الدولية.', en: 'Bag drop closes 60 minutes before international departures.' },
      { ar: 'احمل جواز السفر ساري المفعول، والتذكرة الإلكترونية على هاتفك.', en: 'Carry a valid passport and the e-ticket on your phone.' },
    ],
  },
  faq: [
    {
      q: { ar: 'كم وزن الحقيبة المسموح على الخطوط السعودية؟', en: 'What is the baggage allowance on Saudia?' },
      a: { ar: 'يبدأ من 23 كجم للحقيبة المسجلة في الاقتصادي على معظم المسارات، مع حقيبة يد حتى 7 كجم. يختلف هذا بحسب نوع التذكرة، فراجع تفاصيل التذكرة قبل الدفع.', en: 'It starts at 23 kg for a checked bag in Economy on most routes, plus a cabin bag up to 7 kg. It depends on the fare, so check the fare details before paying.' },
    },
    {
      q: { ar: 'هل يمكن تغيير موعد الحجز أو إلغاؤه؟', en: 'Can I change or cancel my booking?' },
      a: { ar: 'يعتمد ذلك على شروط التذكرة التي اخترتها. تظهر الشروط قبل الدفع، ويمكنك إدارة الحجز من صفحة إدارة الحجز.', en: 'It depends on the fare you chose. The rules are shown before payment, and you can manage the booking from Manage booking.' },
    },
    {
      q: { ar: 'من أي مطارات تطير الخطوط السعودية؟', en: 'Which airports does Saudia fly from?' },
      a: { ar: 'مراكزها الرئيسية جدة والرياض والمدينة المنورة، وتخدم أيضًا الدمام ومدنًا سعودية أخرى.', en: 'Its main hubs are Jeddah, Riyadh and Medina, and it also serves Dammam and other Saudi cities.' },
    },
    {
      q: { ar: 'متى أصل الأسعار المعروضة؟', en: 'How current are the fares shown?' },
      a: { ar: 'هي أقل سعر رأيناه في البحث في التاريخ المذكور بجانبه. السعر النهائي يظهر عند البحث بتاريخك.', en: 'Each is the lowest fare we saw in search on the date next to it. The final price appears when you search your dates.' },
    },
  ],
  updatedAt: '2026-12-04',
};

/** A new airline with almost nothing known yet: every optional section must disappear cleanly. */
export const SPARSE_AIRLINE: Airline = {
  slug: 'flyadeal',
  iata: 'F3',
  name: { ar: 'طيران أديل', en: 'flyadeal' },
  monogram: 'F3',
  alliance: null,
  hubs: ['JED'],
  fleet: [],
  baggage: null,
  intro: [
    { ar: 'طيران أديل ناقل اقتصادي سعودي. نضيف هنا تفاصيل أكثر قريبًا.', en: 'flyadeal is a Saudi low-cost carrier. More details are coming soon.' },
  ],
  routes: [],
  checkIn: null,
  faq: [],
  updatedAt: '2026-12-04',
};

export type AirlineScenario = 'default' | 'sparse' | 'loading' | 'error';
export function airlineScenario(s: AirlineScenario): { airline: Airline; prices: 'ready' | 'loading' | 'error' } {
  if (s === 'sparse') return { airline: SPARSE_AIRLINE, prices: 'ready' };
  return { airline: SAUDIA, prices: s === 'loading' ? 'loading' : s === 'error' ? 'error' : 'ready' };
}
export function seoScenarioFromHash(): string | null {
  return new URLSearchParams(location.hash.split('?')[1] ?? '').get('scenario');
}

/* ------------------------------------------------------------------ guide pages */

export type GuideCategory = 'baggage' | 'changes' | 'documents' | 'payments' | 'checkin';
export const GUIDE_CATEGORIES: { id: GuideCategory; label: L }[] = [
  { id: 'baggage', label: { ar: 'الحقائب', en: 'Baggage' } },
  { id: 'changes', label: { ar: 'التغيير والإلغاء', en: 'Changes and refunds' } },
  { id: 'documents', label: { ar: 'المستندات والتأشيرات', en: 'Documents and visas' } },
  { id: 'payments', label: { ar: 'الدفع والتذاكر', en: 'Payment and tickets' } },
  { id: 'checkin', label: { ar: 'تسجيل الدخول', en: 'Check-in' } },
];

export interface GuideSummary {
  slug: string;
  category: GuideCategory;
  kind: 'guide' | 'question';
  title: L;
  summary: L;
  updatedAt: string;
  readMin: number;
  featured?: boolean;
}

export const GUIDES: GuideSummary[] = [
  { slug: 'baggage-riyadh-cairo', category: 'baggage', kind: 'guide', featured: true, readMin: 5, updatedAt: '2026-12-02',
    title: { ar: 'وزن الحقائب المسموح عند السفر من الرياض إلى القاهرة', en: 'Baggage allowance when flying Riyadh to Cairo' },
    summary: { ar: 'حقيبة اليد والمسجلة لدى أشهر أربع شركات على المسار، وما يحدث عند الزيادة.', en: 'Cabin and checked bags on the four main airlines on this route, and what happens when you go over.' } },
  { slug: 'cabin-bag-rules', category: 'baggage', kind: 'guide', readMin: 6, updatedAt: '2026-11-24',
    title: { ar: 'قواعد حقائب اليد لدى أشهر الشركات', en: 'Cabin bag rules at the most popular airlines' },
    summary: { ar: 'الأبعاد والأوزان والأغراض الممنوعة، في جدول واحد.', en: 'Sizes, weights and restricted items, in one table.' } },
  { slug: 'baggage-weight', category: 'baggage', kind: 'question', readMin: 3, updatedAt: '2026-11-24',
    title: { ar: 'كم وزن الحقائب المسموح في الرحلة؟', en: 'How much baggage can I take on my flight?' },
    summary: { ar: 'يختلف بحسب الشركة والتذكرة، وهذه طريقة معرفته قبل الدفع.', en: 'It depends on the airline and the fare. Here is how to find out before you pay.' } },
  { slug: 'cancel-refund', category: 'changes', kind: 'question', readMin: 4, updatedAt: '2026-11-30',
    title: { ar: 'كيف ألغي حجز الطيران وأسترد المبلغ؟', en: 'How do I cancel a flight and get a refund?' },
    summary: { ar: 'الخطوات، وما الذي يحدد المبلغ المسترد، ومتى يصل.', en: 'The steps, what decides the amount, and when it arrives.' } },
  { slug: 'change-date', category: 'changes', kind: 'question', readMin: 3, updatedAt: '2026-11-30',
    title: { ar: 'هل يمكنني تغيير موعد الرحلة بعد الحجز؟', en: 'Can I change my flight date after booking?' },
    summary: { ar: 'ما تسمح به شروط التذكرة، والرسوم المتوقعة.', en: 'What the fare rules allow, and the fees to expect.' } },
  { slug: 'wallet-refund', category: 'changes', kind: 'question', readMin: 3, updatedAt: '2026-11-26',
    title: { ar: 'كيف يعمل الاسترداد إلى المحفظة؟', en: 'How does a refund to the wallet work?' },
    summary: { ar: 'متى يصل الرصيد وكيف تستخدمه في حجزك التالي.', en: 'When the balance arrives and how to use it on your next booking.' } },
  { slug: 'travel-documents', category: 'documents', kind: 'question', readMin: 4, updatedAt: '2026-11-28',
    title: { ar: 'ما المستندات المطلوبة للسفر؟', en: 'Which documents do I need to travel?' },
    summary: { ar: 'الجواز والتأشيرة وما تطلبه المطارات عادة.', en: 'Passport, visa and what airports usually ask for.' } },
  { slug: 'turkey-visa', category: 'documents', kind: 'guide', readMin: 8, updatedAt: '2026-11-20',
    title: { ar: 'تأشيرة تركيا للمسافرين العرب: من يحتاجها وكيف تُطلب', en: 'Turkey visa for Arab travellers: who needs one and how to apply' },
    summary: { ar: 'تختلف القواعد بحسب الجنسية، وهذا ما تتحقق منه أولًا.', en: 'Rules depend on nationality. Here is what to check first.' } },
  { slug: 'payment-methods', category: 'payments', kind: 'question', readMin: 3, updatedAt: '2026-11-22',
    title: { ar: 'ما طرق الدفع والعملات المتاحة؟', en: 'Which payment methods and currencies can I use?' },
    summary: { ar: 'البطاقات والمحفظة، والعملة التي ستُحاسَب بها.', en: 'Cards and wallet, and the currency you will be charged in.' } },
  { slug: 'child-fares', category: 'payments', kind: 'question', readMin: 3, updatedAt: '2026-11-22',
    title: { ar: 'كم سعر تذكرة الطفل والرضيع؟', en: 'How much is a child or infant ticket?' },
    summary: { ar: 'أعمار كل فئة وكيف يتغير السعر.', en: 'Age bands and how the price changes.' } },
  { slug: 'online-checkin', category: 'checkin', kind: 'question', readMin: 3, updatedAt: '2026-11-25',
    title: { ar: 'متى وكيف أسجّل الدخول للرحلة عبر الإنترنت؟', en: 'When and how do I check in online?' },
    summary: { ar: 'موعد فتح التسجيل وما تحتاجه معك.', en: 'When check-in opens and what you need.' } },
];

export type Block =
  | { t: 'p'; text: L }
  | { t: 'h2'; id: string; text: L }
  | { t: 'list'; items: L[] }
  | { t: 'callout'; tone: 'note' | 'warn' | 'tip'; title: L; text: L }
  | { t: 'table' };

export interface BaggageRow {
  airline: string;
  name: L;
  cabin: L;
  checked: L;
  excess: L;
}
export const BAGGAGE_ROWS: BaggageRow[] = [
  { airline: 'SV', name: { ar: 'الخطوط السعودية', en: 'Saudia' }, cabin: { ar: '7 كجم', en: '7 kg' }, checked: { ar: '23 كجم', en: '23 kg' }, excess: { ar: 'تُحسب بالكيلو عند المطار', en: 'Charged per kg at the airport' } },
  { airline: 'MS', name: { ar: 'مصر للطيران', en: 'EgyptAir' }, cabin: { ar: '8 كجم', en: '8 kg' }, checked: { ar: '23 كجم', en: '23 kg' }, excess: { ar: 'تُحسب بالكيلو عند المطار', en: 'Charged per kg at the airport' } },
  { airline: 'XY', name: { ar: 'طيران ناس', en: 'flynas' }, cabin: { ar: '7 كجم', en: '7 kg' }, checked: { ar: 'يعتمد على الباقة', en: 'Depends on the bundle' }, excess: { ar: 'أرخص إذا أضفتها عند الحجز', en: 'Cheaper if added when booking' } },
  { airline: 'F3', name: { ar: 'طيران أديل', en: 'flyadeal' }, cabin: { ar: '7 كجم', en: '7 kg' }, checked: { ar: 'يعتمد على الباقة', en: 'Depends on the bundle' }, excess: { ar: 'أرخص إذا أضفتها عند الحجز', en: 'Cheaper if added when booking' } },
];

export interface Article {
  slug: string;
  category: GuideCategory;
  title: L;
  /** One-paragraph answer shown first. */
  answer: L;
  updatedAt: string;
  publishedAt: string;
  readMin: number;
  author: L;
  blocks: Block[];
  faq: FaqItem[];
  related: string[];
  route: { from: string; to: string };
}

export const BAGGAGE_ARTICLE: Article = {
  slug: 'baggage-riyadh-cairo',
  category: 'baggage',
  title: { ar: 'وزن الحقائب المسموح عند السفر من الرياض إلى القاهرة', en: 'Baggage allowance when flying Riyadh to Cairo' },
  answer: {
    ar: 'في الاقتصادي، تسمح معظم الشركات بحقيبة يد من 7 إلى 8 كجم، وحقيبة مسجلة 23 كجم على التذاكر الكاملة. الشركات الاقتصادية تبيع الحقيبة المسجلة ضمن باقة أو بشكل منفصل، فتحقق من تذكرتك قبل الدفع.',
    en: 'In Economy most airlines allow a cabin bag of 7 to 8 kg and a 23 kg checked bag on full fares. Low-cost carriers sell the checked bag in a bundle or separately, so check your fare before you pay.',
  },
  updatedAt: '2026-12-02',
  publishedAt: '2026-10-18',
  readMin: 5,
  author: { ar: 'فريق تحرير جوتيف', en: 'Goteav editorial team' },
  route: { from: 'RUH', to: 'CAI' },
  blocks: [
    { t: 'p', text: { ar: 'رحلة الرياض إلى القاهرة تستغرق نحو ثلاث ساعات، وهي من أكثر المسارات ازدحامًا بين المملكة ومصر. الحقائب هي أكثر ما يفاجئ المسافر عند المطار، لذلك نجمع هنا القواعد المعتادة في مكان واحد.', en: 'Riyadh to Cairo takes about three hours and is one of the busiest routes between Saudi Arabia and Egypt. Bags are what surprises travellers most at the airport, so the usual rules are collected here.' } },
    { t: 'h2', id: 'by-airline', text: { ar: 'الأوزان لدى كل شركة', en: 'Allowance by airline' } },
    { t: 'p', text: { ar: 'الجدول يوضح القاعدة الشائعة في الاقتصادي. قد تتغير بحسب نوع التذكرة، والمعتمد دائمًا ما يظهر في تذكرتك الإلكترونية.', en: 'The table shows the common Economy rule. It can change with the fare, and your e-ticket is always what counts.' } },
    { t: 'table' },
    { t: 'callout', tone: 'warn', title: { ar: 'تحقق قبل الدفع', en: 'Check before you pay' }, text: { ar: 'سعر الشركات الاقتصادية الأرخص غالبًا لا يشمل الحقيبة المسجلة. أضفها وقت الحجز، فهي أرخص منها عند المطار.', en: 'The cheapest low-cost fares often leave out the checked bag. Add it when booking; it costs less than at the airport.' } },
    { t: 'h2', id: 'cabin', text: { ar: 'حقيبة اليد', en: 'Cabin bag' } },
    { t: 'p', text: { ar: 'تُقاس حقيبة اليد من حيث الوزن والأبعاد معًا. إن كانت أكبر من المسموح تُحوَّل إلى الشحن برسوم.', en: 'A cabin bag is checked for weight and size together. If it is too big it goes to the hold for a fee.' } },
    { t: 'list', items: [
      { ar: 'ضع الأدوية والوثائق في حقيبة اليد دائمًا.', en: 'Always keep medicine and documents in the cabin bag.' },
      { ar: 'السوائل في عبوات لا تزيد على 100 مل.', en: 'Liquids in containers of 100 ml or less.' },
      { ar: 'البطاريات الاحتياطية (باور بانك) في الحقيبة وليس في الشحن.', en: 'Power banks go in the cabin bag, never in the hold.' },
    ] },
    { t: 'h2', id: 'checked', text: { ar: 'الحقيبة المسجلة', en: 'Checked bag' } },
    { t: 'p', text: { ar: 'الوزن المسموح للحقيبة الواحدة 23 كجم في أغلب الحالات. وزّع الأغراض على حقيبتين إذا كنت تحمل أكثر، فالحقيبة الثقيلة جدًا قد تُرفض.', en: 'The limit for one bag is 23 kg in most cases. Split your things across two bags if you carry more; a very heavy bag may be refused.' } },
    { t: 'callout', tone: 'tip', title: { ar: 'وزّن حقيبتك في البيت', en: 'Weigh your bag at home' }, text: { ar: 'ميزان حقائب صغير يوفر عليك رسوم الزيادة، وهي تُحسب بالكيلو.', en: 'A small luggage scale saves you excess fees, which are charged per kilo.' } },
    { t: 'h2', id: 'excess', text: { ar: 'إذا زاد الوزن', en: 'If you go over' } },
    { t: 'p', text: { ar: 'تُحاسبك الشركة على كل كيلو زائد، وتكون الرسوم عند المطار أعلى عادةً من إضافة الوزن مسبقًا. يمكنك طلب وزن إضافي من إدارة الحجز قبل الرحلة إن توفر.', en: 'The airline charges for each extra kilo, and the fee at the airport is usually higher than adding weight in advance. You can ask for extra weight from Manage booking before the flight if it is offered.' } },
    { t: 'callout', tone: 'note', title: { ar: 'تنبيه', en: 'Note' }, text: { ar: 'هذه إرشادات عامة وليست شروط شركة بعينها. شروط التذكرة التي اشتريتها هي المرجع.', en: 'These are general guidelines, not any airline’s terms. The rules of the fare you bought are the reference.' } },
  ],
  faq: [
    { q: { ar: 'هل أستطيع حمل حقيبتين في الكابينة؟', en: 'Can I bring two bags in the cabin?' }, a: { ar: 'غالبًا حقيبة واحدة مع حقيبة شخصية صغيرة، بحسب الشركة.', en: 'Usually one cabin bag plus a small personal item, depending on the airline.' } },
    { q: { ar: 'هل يختلف الوزن في درجة الأعمال؟', en: 'Is the allowance different in Business?' }, a: { ar: 'نعم، تزيد غالبًا إلى حقيبتين مسجلتين. راجع تذكرتك.', en: 'Yes, it is often two checked bags. Check your ticket.' } },
    { q: { ar: 'ماذا عن حقيبة الطفل؟', en: 'What about a child’s bag?' }, a: { ar: 'يحصل الطفل بمقعد على وزن مشابه للكبار في أغلب الشركات، أما الرضيع فله وزن أقل مع عربة.', en: 'A child with a seat usually gets the adult allowance; an infant gets a smaller one plus a stroller.' } },
  ],
  related: ['cabin-bag-rules', 'baggage-weight', 'online-checkin', 'cancel-refund'],
};

export type GuideScenario = 'default' | 'sparse';
/** `sparse`: no table of contents worth showing, no FAQ, no related guides. */
export function articleScenario(s: GuideScenario): Article {
  if (s === 'sparse') {
    return { ...BAGGAGE_ARTICLE, blocks: BAGGAGE_ARTICLE.blocks.filter((b) => b.t !== 'h2' && b.t !== 'table' && b.t !== 'list').slice(0, 2), faq: [], related: [] };
  }
  return BAGGAGE_ARTICLE;
}
export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
