/** Strings of v5-destination-routes. City and tab names come from parts/data.ts. */
export const messages = {
  ar: {
    title: 'رحلات شائعة',
    subtitle: 'اختر بلد المغادرة ثم افتح أي مسار لترى رحلاته.',
    viewAll: 'كل الرحلات',
    flyingFrom: 'المغادرة من',
    tabsLabel: 'بلد المغادرة',
    to: 'إلى',
    from: 'من',
    seen: 'شوهد',
    moreLabel: 'مسارات أخرى',
    fareNote: 'السعر هو أقل سعر رصدناه في التاريخ المذكور وقد يتغير. سعر اليوم يظهر في نتائج البحث.',
    routeLabel: (a: string, b: string) => `رحلات من ${a} إلى ${b}`,
  },
  en: {
    title: 'Popular flights',
    subtitle: 'Choose where you fly from, then open any route to see its flights.',
    viewAll: 'All flights',
    flyingFrom: 'Flying from',
    tabsLabel: 'Departure country',
    to: 'to',
    from: 'from',
    seen: 'seen',
    moreLabel: 'More routes',
    fareNote: 'The fare is the lowest we saw on the date shown and can change. Today’s fare appears in the search results.',
    routeLabel: (a: string, b: string) => `Flights from ${a} to ${b}`,
  },
};
