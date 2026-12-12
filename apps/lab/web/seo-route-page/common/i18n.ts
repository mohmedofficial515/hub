/**
 * Strings shared by the SEO route and city pages (months, demand levels, the price stamp and its fallbacks).
 * Kept short so the Turkish strings added at port time still fit.
 */
export const commonMessages = {
  ar: {
    monthsShort: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    monthsLong: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    levels: { best: 'الأنسب', good: 'جيد', busy: 'مزدحم', peak: 'ذروة' },
    price: {
      from: 'ابتداءً من',
      seen: 'شوهد في {date}',
      today: 'اليوم',
      yesterday: 'أمس',
      two: 'منذ يومين',
      few: 'منذ {n} أيام',
      many: 'منذ {n} يومًا',
      note: 'أقل سعر وجدناه في بحث حديث، للدرجة السياحية وفي اتجاه واحد. الأسعار تتغير، والسعر الحي يظهر في النتائج.',
      staleTitle: 'لا يوجد سعر حديث لهذا المسار',
      staleBody: 'آخر سعر لدينا أقدم من 30 يومًا، فلا نعرضه. ابحث بتواريخك لترى الأسعار الحالية.',
      noneTitle: 'لم نرصد أسعارًا لهذا المسار بعد',
      noneBody: 'ابحث بتواريخك لترى الأسعار الحالية من شركات الطيران.',
      cta: 'ابحث بتواريخك',
    },
    indicative: 'تقديري',
    hidden: 'هذا القسم غير معروض لأن بياناته غير متوفرة.',
    faqTitle: 'أسئلة شائعة',
    related: 'مسارات قريبة',
    updated: 'آخر مراجعة للمحتوى: {date}',
  },
  en: {
    monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    monthsLong: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    levels: { best: 'Best', good: 'Good', busy: 'Busy', peak: 'Peak' },
    price: {
      from: 'From',
      seen: 'seen {date}',
      today: 'today',
      yesterday: 'yesterday',
      two: '2 days ago',
      few: '{n} days ago',
      many: '{n} days ago',
      note: 'The lowest fare found in a recent search, economy, one way. Fares change; the live price is shown in the results.',
      staleTitle: 'No recent fare for this route',
      staleBody: 'Our last fare is older than 30 days, so we do not show it. Search with your dates to see current prices.',
      noneTitle: 'No fares recorded for this route yet',
      noneBody: 'Search with your dates to see current prices from airlines.',
      cta: 'Search with your dates',
    },
    indicative: 'Indicative',
    hidden: 'This section is not shown because its data is missing.',
    faqTitle: 'Frequently asked questions',
    related: 'Nearby routes',
    updated: 'Content last reviewed: {date}',
  },
} as const;

export type CommonMessages = (typeof commonMessages)['ar'] | (typeof commonMessages)['en'];
