/** Strings of v2-city-guide. Content comes from ../common/city.ts so v3 reads the same words. */
import { cityContent } from '../common/city';

export const messages = {
  ar: {
    ...cityContent.ar,
    skip: 'تخطَّ إلى البحث عن رحلة',
    factsTitle: 'عن الوجهة',
    levels: 'مستوى الطلب',
    nav: 'مسار التنقل',
  },
  en: {
    ...cityContent.en,
    skip: 'Skip to flight search',
    factsTitle: 'About the destination',
    levels: 'Demand level',
    nav: 'Breadcrumb',
  },
};
export type Messages = (typeof messages)['ar'];
