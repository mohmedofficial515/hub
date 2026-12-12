/** Strings of v3-route-ledger. City and tab names come from ../routes-data.tsx. */
export const messages = {
  ar: {
    eyebrow: 'رحلات شائعة',
    title: 'الرحلات الشائعة، وأقل سعر رأيناه',
    lead: 'اختر بلد المغادرة. كل سطر يفتح صفحة المسار، ويبيّن أقل سعر رصدناه وتاريخ رصده.',
    tabsLabel: 'بلد المغادرة',
    from: 'المغادرة من',
    count: (n: number) => `${n} مسارات`,
    routeLabel: (a: string, b: string) => `رحلات من ${a} إلى ${b}`,
    priceNote: 'السعر هو أقل سعر رصدناه في التاريخ المذكور، وقد يتغير. سعر اليوم يظهر في نتائج البحث.',
    searchOther: 'مسار آخر؟ ابحث عنه',
  },
  en: {
    eyebrow: 'Popular flights',
    title: 'Popular flights, and the lowest fare we have seen',
    lead: 'Pick where you leave from. Each row opens the route page and shows the lowest fare we saw and when we saw it.',
    tabsLabel: 'Departure country',
    from: 'Departing from',
    count: (n: number) => `${n} routes`,
    routeLabel: (a: string, b: string) => `Flights from ${a} to ${b}`,
    priceNote: 'The price is the lowest fare we saw on the date shown and can change. Today\u2019s fare appears in the search results.',
    searchOther: 'Another route? Search it',
  },
};
