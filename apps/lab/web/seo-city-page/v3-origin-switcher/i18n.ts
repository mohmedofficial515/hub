/** Strings of v3-origin-switcher. Content comes from ../common/city.ts so v2 reads the same words. */
import { cityContent } from '../common/city';

export const messages = {
  ar: {
    ...cityContent.ar,
    skip: 'تخطَّ إلى البحث عن رحلة',
    nav: 'مسار التنقل',
    panel: {
      title: 'من أين ستسافر؟',
      group: 'مدينة المغادرة',
      arcAria: 'مسار الرحلة إلى إسطنبول',
      time: 'المدة المعتادة',
      airlines: 'الشركات على هذا المسار',
      cta: 'ابحث عن {city} إلى إسطنبول',
      pick: 'اختر مدينة المغادرة لترى مدة الرحلة وأحدث سعر والشركات.',
      pickShort: 'اختر مدينة',
      none: 'لا مسارات معروضة بعد. ابحث بتواريخك لترى الرحلات.',
      from: 'من',
      to: 'إلى',
    },
    compare: { caption: 'مقارنة مطاري إسطنبول', best: 'يناسب' },
    tipsTitle: 'نصائح قبل السفر',
  },
  en: {
    ...cityContent.en,
    skip: 'Skip to flight search',
    nav: 'Breadcrumb',
    panel: {
      title: 'Where are you flying from?',
      group: 'Departure city',
      arcAria: 'Route to Istanbul',
      time: 'Usual flight time',
      airlines: 'Airlines on this route',
      cta: 'Search {city} to Istanbul',
      pick: 'Pick a departure city to see the flight time, the latest fare and the airlines.',
      pickShort: 'Pick a city',
      none: 'No routes to show yet. Search with your dates to see flights.',
      from: 'From',
      to: 'To',
    },
    compare: { caption: 'Comparing the two Istanbul airports', best: 'Good for' },
    tipsTitle: 'Before you travel',
  },
};
export type Messages = (typeof messages)['ar'];
