/** Strings of v3-fare-board. Content (H1, intro, FAQ, month notes) is shared with v2 through ../common/route.ts. */
import { routeContent } from '../common/route';

export const messages = {
  ar: {
    ...routeContent.ar,
    skip: 'تخطَّ إلى البحث عن رحلة',
    arcAria: 'مسار الرحلة',
    factsTitle: 'ملخص المسار',
    fareCard: { title: 'سعر هذا المسار', cta: 'ابحث بتواريخك' },
    board: {
      title: 'لوحة الرحلات',
      caption: 'من الرياض (RUH) إلى القاهرة (CAI)',
      days: '{n} أيام من 7',
      weekDots: 'أيام التشغيل في الأسبوع',
    },
    monthsTablist: 'اختر شهر السفر',
    faqLead: 'إجابات مختصرة عن أكثر ما يسأله المسافرون على هذا المسار.',
    relatedLead: 'مسارات أخرى قد تناسبك',
  },
  en: {
    ...routeContent.en,
    skip: 'Skip to flight search',
    arcAria: 'Flight route',
    factsTitle: 'Route at a glance',
    fareCard: { title: 'Fare on this route', cta: 'Search with your dates' },
    board: {
      title: 'Departure board',
      caption: 'Riyadh (RUH) to Cairo (CAI)',
      days: '{n} days of 7',
      weekDots: 'Days it operates each week',
    },
    monthsTablist: 'Choose a travel month',
    faqLead: 'Short answers to what travellers ask most on this route.',
    relatedLead: 'Other routes you may want',
  },
};
export type Messages = (typeof messages)['ar'];
