/**
 * Mock data and copy for the route landing page: Riyadh to Cairo (slug `riyadh-to-cairo-flights`, keywords file row 1).
 * Shaped like what the real page would read: the route catalogue (airlines, typical duration, frequency), the
 * lowest fare Goteav searches saw with its date, and a per-month demand/fare index. The numbers are fixtures, not facts.
 * The copy is original editorial text, written once per locale (no machine translation of one into the other).
 */
import { airportByCode } from '../../home/v3-departure-line/parts/mocks';
import type { Locale } from '@lab/i18n';
import type { FarePoint, Loc, MonthInfo, SeoScenario } from './data';

export const origin = (l: Locale) => airportByCode('RUH', l)!;
export const destination = (l: Locale) => airportByCode('CAI', l)!;

export interface RouteAirline {
  code: string;
  name: Loc;
  minutes: number;
  perWeek: number;
}

export interface RouteData {
  fare: FarePoint | null;
  airlines: RouteAirline[];
  months: MonthInfo[] | null;
  distanceKm: number;
  minutes: number;
  nonstop: boolean;
}

const MONTHS: MonthInfo[] = [
  { level: 'good', index: 105 },
  { level: 'best', index: 100 },
  { level: 'good', index: 108 },
  { level: 'busy', index: 118 },
  { level: 'good', index: 112 },
  { level: 'peak', index: 138 },
  { level: 'peak', index: 150 },
  { level: 'peak', index: 145 },
  { level: 'best', index: 104 },
  { level: 'good', index: 110 },
  { level: 'best', index: 102 },
  { level: 'busy', index: 125 },
];

export function routeData(scenario: SeoScenario): RouteData {
  const airlines: RouteAirline[] = [
    { code: 'SV', name: { ar: 'الخطوط السعودية', en: 'Saudia' }, minutes: 170, perWeek: 28 },
    { code: 'MS', name: { ar: 'مصر للطيران', en: 'EgyptAir' }, minutes: 165, perWeek: 14 },
    { code: 'XY', name: { ar: 'طيران ناس', en: 'flynas' }, minutes: 175, perWeek: 10 },
    { code: 'F3', name: { ar: 'طيران أديل', en: 'flyadeal' }, minutes: 175, perWeek: 5 },
  ];
  const base = { distanceKm: 1600, minutes: 165, nonstop: true };
  if (scenario === 'nodata') return { ...base, fare: null, airlines: [], months: null };
  return {
    ...base,
    fare:
      scenario === 'stale'
        ? { amount: '121.00', currency: 'USD', seenAt: '2026-10-05' }
        : { amount: '118.00', currency: 'USD', seenAt: '2026-11-19' },
    airlines,
    months: MONTHS,
  };
}

/** "2h 45m" / "2 س 45 د" */
export function duration(min: number, locale: Locale): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return locale === 'ar' ? `${h} س${m ? ` ${m} د` : ''}` : `${h}h${m ? ` ${m}m` : ''}`;
}

export const routeContent = {
  ar: {
    breadcrumbs: { home: 'الرئيسية', flights: 'الطيران', routes: 'مسارات الطيران', current: 'الرياض إلى القاهرة' },
    h1: 'طيران من الرياض إلى القاهرة',
    intro:
      'ترتبط الرياض والقاهرة برحلات يومية متعددة من مطار الملك خالد الدولي، وتستغرق الرحلة نحو ساعتين و45 دقيقة. قارن بين شركات الطيران، واعرف أي الشهور أنسب للسفر، ثم ابحث بتواريخك لترى الأسعار الحالية قبل أن تدفع.',
    facts: { duration: 'مدة الرحلة', distance: 'المسافة', nonstop: 'رحلات مباشرة', airlines: 'شركات الطيران', weekly: 'رحلات أسبوعيًا' },
    nonstopYes: 'متوفرة',
    km: '{n} كم',
    typical: 'نحو {d}',
    airlines: {
      title: 'من يطير بين الرياض والقاهرة',
      lead: 'الأوقات والتكرار تقريبية وتتغير حسب الموسم.',
      airline: 'الشركة',
      duration: 'المدة المعتادة',
      frequency: 'التكرار',
      daily: 'يوميًا',
      perWeek: '{n} رحلة أسبوعيًا',
      nonstop: 'مباشر',
      empty: 'لا تتوفر بيانات الشركات لهذا المسار الآن.',
    },
    when: {
      title: 'أفضل وقت للسفر',
      lead: 'الأشهر الأنسب تجمع بين طقس مريح وطلب أقل.',
      bars: 'أسعار تقديرية بحسب الشهر، مقارنة بأرخص شهر. مبنية على أسعار ظهرت في عمليات بحث جوتيف خلال آخر 12 شهرًا، وليست عرض سعر.',
      barsTitle: 'الأسعار بحسب الشهر',
      noData: 'لا بيانات لهذا الشهر',
      legend: 'مستوى الطلب بحسب الشهر',
      vsYear: 'مقارنة بمتوسط العام',
      cheaper: 'أقل بنحو {n}%',
      dearer: 'أعلى بنحو {n}%',
      average: 'قريب من المتوسط',
      pickMonth: 'اختر شهرًا',
    },
    monthNotes: [
      'أجواء معتدلة في القاهرة وازدحام أقل.',
      'طقس لطيف وجاف، وغالبًا من أقل الأسعار.',
      'طقس لطيف، وترتفع الأسعار قبل إجازات الربيع.',
      'إجازات الربيع وأيام العيد قد ترفع الأسعار.',
      'يبدأ الحر، وهو موسم انتقالي قبل الصيف.',
      'حار في القاهرة وبداية زحمة الصيف.',
      'ذروة سفر الصيف من الخليج، فاحجز مبكرًا.',
      'ما زال موسم الذروة وأكثر عطلات الأسبوع ازدحامًا.',
      'تفتح المدارس وتهدأ الأسعار عادةً.',
      'يصبح الطقس مريحًا ويزيد الطلب.',
      'طقس مريح وأسعار جيدة غالبًا.',
      'عطلة الشتاء ترفع أسعار أيام رأس السنة.',
    ],
    faq: [
      { q: 'كم تستغرق الرحلة من الرياض إلى القاهرة؟', a: 'نحو ساعتين و45 دقيقة في الرحلة المباشرة. تختلف المدة قليلًا بحسب الشركة والرياح. الرحلات التي فيها توقف تستغرق أطول، وتظهر مدتها الكاملة في النتائج.' },
      { q: 'هل توجد رحلات مباشرة بين المدينتين؟', a: 'نعم، تشغّل عدة شركات رحلات مباشرة يوميًا. تجد قائمتها أعلاه، وفي نتائج البحث يمكنك تصفية الرحلات المباشرة فقط.' },
      { q: 'متى أحجز لأحصل على سعر أنسب؟', a: 'احجز قبل مواعيد الذروة بأسابيع، خصوصًا الصيف والأعياد. في الأشهر الهادئة يكفي غالبًا الحجز قبل السفر بأسبوعين إلى أربعة. الأسعار تتغير، فاعتبر أي رقم هنا مؤشرًا لا وعدًا.' },
      { q: 'ما وزن الأمتعة المسموح به؟', a: 'يختلف بحسب الشركة والتذكرة، وبعض التذاكر الأرخص لا تتضمن حقيبة مشحونة. يظهر وزن كل تذكرة في النتائج وفي صفحة المراجعة قبل الدفع.' },
      { q: 'هل أحتاج إلى تأشيرة لدخول مصر؟', a: 'يتوقف الأمر على جنسيتك وجواز سفرك. تأكد من شروط الدخول لدى الجهة الرسمية قبل الحجز، واحتفظ بجواز صالح لستة أشهر على الأقل.' },
      { q: 'هل يمكنني تغيير موعد الرحلة بعد الحجز؟', a: 'يعتمد ذلك على شروط التذكرة. بعض التذاكر تسمح بالتغيير برسوم وبعضها لا تسمح. تظهر الشروط قبل الدفع، ويمكنك إدارة حجزك من صفحة إدارة الحجز.' },
    ],
    related: [
      { label: 'جدة إلى القاهرة', meta: 'JED' },
      { label: 'الدمام إلى القاهرة', meta: 'DMM' },
      { label: 'القاهرة إلى الرياض', meta: 'CAI' },
      { label: 'الرياض إلى الإسكندرية', meta: 'HBE' },
      { label: 'الرياض إلى إسطنبول', meta: 'IST' },
      { label: 'الرياض إلى دبي', meta: 'DXB' },
    ],
    reviewed: '2026-11-19',
  },
  en: {
    breadcrumbs: { home: 'Home', flights: 'Flights', routes: 'Flight routes', current: 'Riyadh to Cairo' },
    h1: 'Flights from Riyadh to Cairo',
    intro:
      'Riyadh and Cairo are linked by several departures a day from King Khalid International, and the flight takes about 2 hours 45 minutes. Compare airlines, see which months suit you best, then search with your dates to check current fares before you pay.',
    facts: { duration: 'Flight time', distance: 'Distance', nonstop: 'Nonstop', airlines: 'Airlines', weekly: 'Flights a week' },
    nonstopYes: 'Available',
    km: '{n} km',
    typical: 'About {d}',
    airlines: {
      title: 'Who flies Riyadh to Cairo',
      lead: 'Times and frequency are approximate and change with the season.',
      airline: 'Airline',
      duration: 'Typical time',
      frequency: 'Frequency',
      daily: 'Daily',
      perWeek: '{n} flights a week',
      nonstop: 'Nonstop',
      empty: 'Airline data for this route is not available right now.',
    },
    when: {
      title: 'Best time to fly',
      lead: 'The best months pair comfortable weather with lower demand.',
      bars: 'Indicative fares by month, compared with the cheapest month. Based on fares seen in Goteav searches over the last 12 months; not a price quote.',
      barsTitle: 'Fares by month',
      noData: 'No data for this month',
      legend: 'Demand by month',
      vsYear: 'Compared with the yearly average',
      cheaper: 'About {n}% lower',
      dearer: 'About {n}% higher',
      average: 'Close to average',
      pickMonth: 'Pick a month',
    },
    monthNotes: [
      'Mild days in Cairo and fewer holiday crowds.',
      'Cool and dry, usually among the lowest fares.',
      'Pleasant weather; fares rise before spring breaks.',
      'Spring holidays and Eid dates can push fares up.',
      'Warming up; a shoulder month before summer.',
      'Hot in Cairo and the start of the summer rush.',
      'Peak summer travel from the Gulf; book early.',
      'Still peak season, with the busiest weekends.',
      'Schools reopen and fares usually ease.',
      'Weather turns comfortable and demand picks up.',
      'Comfortable weather and usually good fares.',
      'Winter holidays make New Year dates pricey.',
    ],
    faq: [
      { q: 'How long is the flight from Riyadh to Cairo?', a: 'About 2 hours 45 minutes on a nonstop flight; the exact time varies a little by airline and winds. Flights with a stop take longer, and the full time is shown in the results.' },
      { q: 'Are there nonstop flights between the two cities?', a: 'Yes, several airlines fly nonstop every day. You can see them above, and in the results you can filter to nonstop flights only.' },
      { q: 'When should I book for a better fare?', a: 'Book weeks before peak dates, especially summer and the holidays. In quieter months two to four weeks ahead is often enough. Fares change, so treat any figure here as a guide, not a promise.' },
      { q: 'How much baggage can I take?', a: 'It depends on the airline and the fare, and some cheaper fares include no checked bag. The allowance for each fare is shown in the results and again before you pay.' },
      { q: 'Do I need a visa for Egypt?', a: 'It depends on your nationality and passport. Check the entry rules with the official authority before you book, and keep a passport valid for at least six months.' },
      { q: 'Can I change my flight date after booking?', a: 'That depends on the fare rules. Some fares allow changes for a fee, others do not. The rules are shown before payment, and you can manage your booking from the Manage booking page.' },
    ],
    related: [
      { label: 'Jeddah to Cairo', meta: 'JED' },
      { label: 'Dammam to Cairo', meta: 'DMM' },
      { label: 'Cairo to Riyadh', meta: 'CAI' },
      { label: 'Riyadh to Alexandria', meta: 'HBE' },
      { label: 'Riyadh to Istanbul', meta: 'IST' },
      { label: 'Riyadh to Dubai', meta: 'DXB' },
    ],
    reviewed: '2026-11-19',
  },
};
