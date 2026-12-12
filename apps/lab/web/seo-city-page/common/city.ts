/**
 * Mock data and copy for the destination landing page: Flights to Istanbul (slug `flights-to-istanbul`, keywords file,
 * cities row 1). Shaped like what the real page would read: routes into the city with their lowest recent fare and the
 * date it was seen, airlines, the city's airports, a per-month demand level. Numbers are fixtures, not facts; the
 * editorial copy is original and meant to be reviewed before it ships.
 */
import type { Locale } from '@lab/i18n';
import type { Airport } from '../../home/v3-departure-line/parts/mocks';
import type { FarePoint, Level, Loc, SeoScenario } from '../../seo-route-page/common/data';

export const cityAirport = (l: Locale): Airport =>
  l === 'ar'
    ? { code: 'IST', city: 'إسطنبول', name: 'إسطنبول (كل المطارات)', country: 'تركيا', kind: 'city' }
    : { code: 'IST', city: 'Istanbul', name: 'Istanbul (all airports)', country: 'Türkiye', kind: 'city' };

const A = (code: string, city: string, cityAr: string, name: string, nameAr: string, country: string, countryAr: string): Loc<Airport> => ({
  ar: { code, city: cityAr, name: nameAr, country: countryAr, kind: 'airport' },
  en: { code, city, name, country, kind: 'airport' },
});

export interface CityRoute {
  airport: Loc<Airport>;
  minutes: number;
  fare: FarePoint | null;
  airlines: string[];
}

export interface CityData {
  routes: CityRoute[];
  airlines: Array<{ code: string; name: Loc; airport: 'IST' | 'SAW' | 'both' }>;
  months: Level[] | null;
}

const fare = (amount: string, seenAt: string): FarePoint => ({ amount, currency: 'USD', seenAt });

export function cityData(scenario: SeoScenario): CityData {
  if (scenario === 'nodata') return { routes: [], airlines: [], months: null };
  const old = scenario === 'stale';
  const routes: CityRoute[] = [
    { airport: A('RUH', 'Riyadh', 'الرياض', 'King Khalid International', 'مطار الملك خالد الدولي', 'Saudi Arabia', 'السعودية'), minutes: 225, fare: fare('142.00', old ? '2026-10-02' : '2026-11-19'), airlines: ['TK', 'SV', 'XY', 'PC'] },
    { airport: A('JED', 'Jeddah', 'جدة', 'King Abdulaziz International', 'مطار الملك عبدالعزيز الدولي', 'Saudi Arabia', 'السعودية'), minutes: 250, fare: fare('151.00', old ? '2026-10-04' : '2026-11-20'), airlines: ['TK', 'SV', 'PC'] },
    { airport: A('DXB', 'Dubai', 'دبي', 'Dubai International', 'مطار دبي الدولي', 'United Arab Emirates', 'الإمارات'), minutes: 270, fare: fare('165.00', old ? '2026-10-01' : '2026-11-18'), airlines: ['TK', 'EK', 'FZ', 'PC'] },
    { airport: A('KWI', 'Kuwait City', 'مدينة الكويت', 'Kuwait International', 'مطار الكويت الدولي', 'Kuwait', 'الكويت'), minutes: 225, fare: fare('138.00', old ? '2026-10-03' : '2026-11-19'), airlines: ['TK', 'PC'] },
    { airport: A('CAI', 'Cairo', 'القاهرة', 'Cairo International', 'مطار القاهرة الدولي', 'Egypt', 'مصر'), minutes: 195, fare: fare('119.00', old ? '2026-10-06' : '2026-11-20'), airlines: ['TK', 'MS', 'PC'] },
    // one route with an old fare: the card must fall back to "search to see fares" instead of showing it
    { airport: A('DMM', 'Dammam', 'الدمام', 'King Fahd International', 'مطار الملك فهد الدولي', 'Saudi Arabia', 'السعودية'), minutes: 240, fare: fare('147.00', '2026-09-28'), airlines: ['TK', 'SV'] },
  ];
  return {
    routes,
    airlines: [
      { code: 'TK', name: { ar: 'الخطوط التركية', en: 'Turkish Airlines' }, airport: 'IST' },
      { code: 'PC', name: { ar: 'طيران بيغاسوس', en: 'Pegasus' }, airport: 'SAW' },
      { code: 'SV', name: { ar: 'الخطوط السعودية', en: 'Saudia' }, airport: 'both' },
      { code: 'XY', name: { ar: 'طيران ناس', en: 'flynas' }, airport: 'SAW' },
      { code: 'MS', name: { ar: 'مصر للطيران', en: 'EgyptAir' }, airport: 'IST' },
      { code: 'EK', name: { ar: 'طيران الإمارات', en: 'Emirates' }, airport: 'IST' },
      { code: 'FZ', name: { ar: 'فلاي دبي', en: 'flydubai' }, airport: 'SAW' },
    ],
    months: ['good', 'best', 'good', 'good', 'good', 'busy', 'peak', 'peak', 'best', 'best', 'best', 'busy'],
  };
}

export const cityContent = {
  ar: {
    breadcrumbs: { home: 'الرئيسية', flights: 'الطيران', cities: 'وجهات الطيران', current: 'إسطنبول' },
    h1: 'طيران إلى إسطنبول',
    intro:
      'إسطنبول من أكثر مدن المنطقة اتصالًا، ولها مطاران ورحلات يومية من الخليج ومصر. اختر مدينة المغادرة لتعرف المدة المعتادة وأحدث سعر رصدناه، وقارن شركات الطيران، ثم اعرف أي المطارين يناسب خطتك.',
    facts: { airports: 'المطارات', zone: 'التوقيت', currency: 'العملة', language: 'اللغة' },
    factValues: { airports: '2 (IST وSAW)', zone: 'غرينتش +3', currency: 'الليرة التركية', language: 'التركية' },
    routes: {
      title: 'أشهر المسارات إلى إسطنبول',
      lead: 'أقل سعر رصدناه في بحث حديث على كل مسار، مع تاريخ رصده.',
      empty: 'لا نملك مسارات معروضة لهذه الوجهة الآن. ابحث بتواريخك لتراها.',
      about: 'نحو {d}',
      seeFares: 'ابحث لترى الأسعار الحالية',
      open: '{city} إلى إسطنبول',
    },
    airports: {
      title: 'مطارا إسطنبول',
      lead: 'اختيار المطار يغيّر وقت الوصول إلى وسط المدينة أكثر مما يغيّر السعر.',
      ist: { name: 'مطار إسطنبول', side: 'الجانب الأوروبي', dist: 'نحو 45 كم من الوسط', note: 'المركز الرئيسي للخطوط التركية، وفيه أكثر الرحلات الطويلة والمباشرة.' },
      saw: { name: 'مطار صبيحة كوكجن', side: 'الجانب الآسيوي', dist: 'نحو 35 كم من الوسط', note: 'تستخدمه شركات الأسعار المنخفضة، وهو الأقرب إن كان فندقك في الجانب الآسيوي.' },
      rowSide: 'الموقع',
      rowDist: 'البعد',
      rowFor: 'يناسب',
    },
    airlines: { title: 'من يطير إلى إسطنبول', lead: 'الشركات التي ظهرت في عمليات بحثنا حديثًا على مسارات هذه الوجهة.', at: 'المطار', both: 'المطاران' },
    when: { title: 'أفضل وقت لزيارة إسطنبول', lead: 'الربيع والخريف أهدأ طقسًا وأقل ازدحامًا، والصيف موسم الذروة من الخليج.', legend: 'مستوى الطلب بحسب الشهر' },
    tips: {
      title: 'نصائح قبل السفر',
      items: [
        { t: 'اختر المطار قبل السعر', d: 'قارن وقت الوصول إلى فندقك. فرق ساعة في الطريق قد يلغي فرق السعر.' },
        { t: 'اترك وقتًا بعد الهبوط', d: 'الطريق من المطارين إلى الوسط يحتاج عادة بين ساعة وساعة ونصف، بحسب الزحام.' },
        { t: 'تحقق من شروط الدخول', d: 'تختلف الشروط بحسب الجنسية. راجع الجهة الرسمية قبل الحجز لا بعده.' },
        { t: 'احجز مبكرًا في الصيف والأعياد', d: 'الطلب من الخليج يرتفع فيها، وتقل المقاعد بأسعار أنسب.' },
        { t: 'جهّز وسيلة دفع بطاقة', d: 'البطاقات مقبولة في أغلب الأماكن، واحتفظ بمبلغ صغير نقدًا للمواصلات.' },
      ],
    },
    faq: [
      { q: 'كم تستغرق الرحلة من الرياض إلى إسطنبول؟', a: 'نحو ثلاث ساعات و45 دقيقة في الرحلة المباشرة. تختلف المدة من مدينة إلى أخرى، وتظهر مدة كل رحلة في النتائج.' },
      { q: 'أي المطارين أختار: إسطنبول أم صبيحة كوكجن؟', a: 'إن كان فندقك في الجانب الأوروبي فمطار إسطنبول أقرب غالبًا، وإن كان في الجانب الآسيوي فصبيحة كوكجن أقرب. قارن وقت الوصول لا السعر وحده.' },
      { q: 'متى يكون السفر إلى إسطنبول أرخص؟', a: 'تميل الأسعار إلى الانخفاض في الخريف والشتاء بعد الأعياد، وترتفع في الصيف. الأرقام المعروضة هنا مؤشر، والسعر الحي يظهر في النتائج.' },
      { q: 'هل أحتاج إلى تأشيرة لدخول تركيا؟', a: 'يتوقف ذلك على جنسيتك. تحقق من الجهة الرسمية قبل الحجز، وتأكد من صلاحية جوازك.' },
      { q: 'كيف أصل من المطار إلى وسط المدينة؟', a: 'تتوفر حافلات المطار وسيارات الأجرة وخطوط المترو في المطارين. اترك وقتًا كافيًا للوصول، خصوصًا في ساعات الزحام.' },
    ],
    related: [
      { label: 'طيران إلى أنطاليا', meta: 'AYT' },
      { label: 'طيران إلى طرابزون', meta: 'TZX' },
      { label: 'طيران إلى القاهرة', meta: 'CAI' },
      { label: 'طيران إلى دبي', meta: 'DXB' },
      { label: 'طيران إلى جدة', meta: 'JED' },
    ],
    reviewed: '2026-11-19',
    relatedTitle: 'وجهات أخرى',
  },
  en: {
    breadcrumbs: { home: 'Home', flights: 'Flights', cities: 'Flight destinations', current: 'Istanbul' },
    h1: 'Flights to Istanbul',
    intro:
      'Istanbul is one of the best-connected cities in the region, with two airports and daily flights from the Gulf and Egypt. Pick where you are flying from to see the usual flight time and the latest fare we saw, compare airlines, then decide which airport suits your plans.',
    facts: { airports: 'Airports', zone: 'Time zone', currency: 'Currency', language: 'Language' },
    factValues: { airports: '2 (IST, SAW)', zone: 'UTC+3', currency: 'Turkish lira', language: 'Turkish' },
    routes: {
      title: 'Popular routes to Istanbul',
      lead: 'The lowest fare seen in a recent search on each route, with the date we saw it.',
      empty: 'We have no routes to show for this destination right now. Search with your dates to see them.',
      about: 'About {d}',
      seeFares: 'Search to see current fares',
      open: '{city} to Istanbul',
    },
    airports: {
      title: 'Istanbul airports',
      lead: 'The airport you pick changes the trip into town more than it changes the fare.',
      ist: { name: 'Istanbul Airport', side: 'European side', dist: 'About 45 km from the centre', note: 'Turkish Airlines main hub, with most nonstop and long-haul flights.' },
      saw: { name: 'Sabiha Gökçen', side: 'Asian side', dist: 'About 35 km from the centre', note: 'Used by low-cost airlines, and closer if your hotel is on the Asian side.' },
      rowSide: 'Side',
      rowDist: 'Distance',
      rowFor: 'Good for',
    },
    airlines: { title: 'Who flies to Istanbul', lead: 'Airlines that appeared in our recent searches on routes to this destination.', at: 'Airport', both: 'Both airports' },
    when: { title: 'Best time to visit Istanbul', lead: 'Spring and autumn are milder and quieter; summer is the peak from the Gulf.', legend: 'Demand by month' },
    tips: {
      title: 'Before you travel',
      items: [
        { t: 'Pick the airport before the fare', d: 'Compare the trip to your hotel. An hour on the road can cancel a fare difference.' },
        { t: 'Allow time after landing', d: 'Getting from either airport to the centre usually takes one to one and a half hours.' },
        { t: 'Check entry rules', d: 'Rules depend on nationality. Check the official source before you book, not after.' },
        { t: 'Book early for summer and holidays', d: 'Demand from the Gulf rises, and seats at better fares run out sooner.' },
        { t: 'Bring a card for payments', d: 'Cards work almost everywhere; keep a little cash for local transport.' },
      ],
    },
    faq: [
      { q: 'How long is the flight from Riyadh to Istanbul?', a: 'About 3 hours 45 minutes nonstop. The time differs by departure city, and each flight shows its own time in the results.' },
      { q: 'Which airport should I pick, Istanbul or Sabiha Gökçen?', a: 'If your hotel is on the European side, Istanbul Airport is usually closer; on the Asian side, Sabiha Gökçen is. Compare arrival time, not fare alone.' },
      { q: 'When is Istanbul cheapest to fly to?', a: 'Fares tend to be lower in autumn and in winter after the holidays, and higher in summer. Figures here are a guide; the live price is in the results.' },
      { q: 'Do I need a visa for Türkiye?', a: 'It depends on your nationality. Check the official source before booking and make sure your passport is valid.' },
      { q: 'How do I get from the airport to the centre?', a: 'Airport buses, taxis and metro lines serve both airports. Allow enough time, especially at rush hour.' },
    ],
    related: [
      { label: 'Flights to Antalya', meta: 'AYT' },
      { label: 'Flights to Trabzon', meta: 'TZX' },
      { label: 'Flights to Cairo', meta: 'CAI' },
      { label: 'Flights to Dubai', meta: 'DXB' },
      { label: 'Flights to Jeddah', meta: 'JED' },
    ],
    reviewed: '2026-11-19',
    relatedTitle: 'Other destinations',
  },
};
