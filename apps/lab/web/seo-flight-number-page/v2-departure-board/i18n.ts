/** Strings of v2-departure-board: the shared ones plus the few this layout adds. Turkish is added at port time. */
import { common } from '../_shared/strings';

export const messages = {
  ar: {
    ...common.ar,
    x: {
      detailsTitle: 'تفاصيل الرحلة',
      stopsLabel: 'التوقفات',
      from: 'المغادرة',
      to: 'الوصول',
      airportTerminal: '{airport}، {terminal}',
      sticky: 'احجز هذه الرحلة',
      dateCol: 'التاريخ',
      fareCol: 'السعر التقريبي',
      indicative: 'تقريبي',
      onTimeHide: 'إخفاء هذا القسم',
      onTimeShow: 'إظهار الالتزام بالمواعيد',
      datesCount: '{n} موعد قادم',
      datesEmpty: 'لا مواعيد قادمة في الجدول الحالي.',
      similarSeen: 'من {price}، {date}',
      similarNoPrice: 'السعر عند البحث',
    },
  },
  en: {
    ...common.en,
    x: {
      detailsTitle: 'Flight details',
      stopsLabel: 'Stops',
      from: 'Departure',
      to: 'Arrival',
      airportTerminal: '{airport}, {terminal}',
      sticky: 'Book this flight',
      dateCol: 'Date',
      fareCol: 'Indicative fare',
      indicative: 'Indicative',
      onTimeHide: 'Hide this section',
      onTimeShow: 'Show on-time record',
      datesCount: '{n} upcoming',
      datesEmpty: 'No upcoming dates in the current schedule.',
      similarSeen: 'From {price}, {date}',
      similarNoPrice: 'Price when you search',
    },
  },
};
export type Messages = (typeof messages)['ar'];
