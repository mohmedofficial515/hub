/** Strings of v2-chip-tabs. City and tab names come from ../routes-data.tsx (bilingual data). */
export const messages = {
  ar: {
    eyebrow: 'رحلات شائعة',
    title: 'الرحلات الشائعة على Goteav',
    lead: 'اختر بلد المغادرة، ثم افتح صفحة المسار لتجد شركات الطيران والأمتعة والأسعار المرصودة.',
    tabsLabel: 'بلد المغادرة',
    count: (n: number) => `${n} مسارات`,
    routeLabel: (a: string, b: string) => `رحلات من ${a} إلى ${b}`,
    priceSwitch: 'إظهار أقل سعر مرصود',
    priceNote: 'السعر هو أقل سعر رصدناه في التاريخ المذكور، وقد يتغير. سعر اليوم يظهر في نتائج البحث.',
    searchOther: 'مسار آخر؟ ابحث عنه',
  },
  en: {
    eyebrow: 'Popular flights',
    title: 'Popular flights on Goteav',
    lead: 'Pick where you leave from, then open a route page for the airlines, bags and fares we have seen.',
    tabsLabel: 'Departure country',
    count: (n: number) => `${n} routes`,
    routeLabel: (a: string, b: string) => `Flights from ${a} to ${b}`,
    priceSwitch: 'Show lowest fare seen',
    priceNote: 'The price is the lowest fare we saw on the date shown and can change. Today\u2019s fare appears in the search results.',
    searchOther: 'Another route? Search it',
  },
};
