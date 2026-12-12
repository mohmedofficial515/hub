/** Strings of v4-from-here. City, country and tab names come from ../routes-data.tsx. */
export const messages = {
  ar: {
    eyebrow: 'رحلات شائعة',
    title: 'إلى أين تريد أن تسافر؟',
    lead: 'اختر بلد المغادرة وانظر إلى الوجهات الشائعة منه، وكل مسار له صفحته.',
    tabsLabel: 'بلد المغادرة',
    leavingFrom: 'المغادرة من',
    to: (country: string) => `إلى ${country}`,
    routeLabel: (a: string, b: string) => `رحلات من ${a} إلى ${b}`,
    priceSwitch: 'إظهار أقل سعر مرصود',
    priceNote: 'السعر هو أقل سعر رصدناه في التاريخ المذكور، وقد يتغير. سعر اليوم يظهر في نتائج البحث.',
    searchOther: 'ابحث عن مسار آخر',
  },
  en: {
    eyebrow: 'Popular flights',
    title: 'Where do you want to go?',
    lead: 'Pick where you leave from and see the popular destinations. Every route has its own page.',
    tabsLabel: 'Departure country',
    leavingFrom: 'Leaving from',
    to: (country: string) => `To ${country}`,
    routeLabel: (a: string, b: string) => `Flights from ${a} to ${b}`,
    priceSwitch: 'Show lowest fare seen',
    priceNote: 'The price is the lowest fare we saw on the date shown and can change. Today\u2019s fare appears in the search results.',
    searchOther: 'Search another route',
  },
};
