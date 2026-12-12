/** Strings of v2-route-dossier. Content (H1, intro, FAQ, airlines copy) lives in ../common/route.ts so v3 reads the same words. */
import { routeContent } from '../common/route';

export const messages = {
  ar: {
    ...routeContent.ar,
    skip: 'تخطَّ إلى البحث عن رحلة',
    hero: { arcAria: 'مسار الرحلة من الرياض إلى القاهرة', from: 'من', to: 'إلى', routeEmptyShort: 'المسار' },
    factsTitle: 'ملخص المسار',
    searchTitle: 'ابحث عن رحلتك على هذا المسار',
    asideRelated: 'مسارات قريبة',
    help: { title: 'تحتاج مساعدة في الحجز؟', body: 'فريق الدعم يردّ على الهاتف والبريد.', cta: 'تواصل معنا' },
    reviewedLabel: 'آخر مراجعة للمحتوى',
  },
  en: {
    ...routeContent.en,
    skip: 'Skip to flight search',
    hero: { arcAria: 'Route from Riyadh to Cairo', from: 'From', to: 'To', routeEmptyShort: 'Route' },
    factsTitle: 'Route at a glance',
    searchTitle: 'Search flights on this route',
    asideRelated: 'Nearby routes',
    help: { title: 'Need help booking?', body: 'Our support team answers by phone and email.', cta: 'Contact us' },
    reviewedLabel: 'Content last reviewed',
  },
};
export type Messages = (typeof messages)['ar'];
