/** Strings of v3-fare-first: the shared copy plus this version's headings. Labels stay short for Turkish. */
import { common } from '../_shared/copy';

export const messages = {
  ar: {
    ...common.ar,
    pageTitle: 'تفاصيل العرض',
    bar: { title: 'الرحلة بمقياس الوقت', hint: 'عرض كل قطعة يمثّل مدتها، والفراغ هو الانتظار.', flight: 'رحلة', wait: 'انتظار' },
    fares: { title: 'اختر أجرتك', hint: 'الرحلات نفسها، والفرق في ما تشمله كل أجرة.', group: 'الأجرات المتاحة', diff: (amount: string) => `+${amount}` },
    tabs: { label: 'أقسام العرض', flights: 'الرحلات', rules: 'الأمتعة والشروط', price: 'السعر' },
    flightsTab: { stop: 'محطة الانتظار', airport: 'المطار' },
    rulesTab: {
      title: (name: string) => `ما تشمله أجرة ${name}`,
      perFlight: 'الحقيبة المشحونة لكل رحلة',
      change: (fee: string) => `تغيير الموعد برسم ${fee} لكل مسافر.`,
      changeFree: 'تغيير الموعد دون رسوم.',
      changeNo: 'لا يمكن تغيير الموعد.',
      refund: (fee: string) => `استرداد بعد خصم ${fee} لكل مسافر.`,
      refundFree: 'استرداد كامل قبل الإقلاع.',
      refundNo: 'لا يُسترد ثمن التذكرة.',
      unknown: 'لم ترسل شركة الطيران هذا الشرط. نؤكده لك قبل الدفع.',
      note: 'الرسوم بسعر شركة الطيران وقت الطلب، لكل مسافر ولكل اتجاه.',
    },
    priceTab: { title: 'إيصال السعر', traveller: 'المسافر', unit: 'للواحد', subtotal: 'المجموع', note: 'لا تُضاف رسوم أخرى عند الدفع.' },
    dock: { details: 'تفاصيل السعر', fare: 'الأجرة' },
  },
  en: {
    ...common.en,
    pageTitle: 'Offer details',
    bar: { title: 'The trip to scale', hint: 'A block is as wide as its flight; a gap is the wait.', flight: 'Flight', wait: 'Wait' },
    fares: { title: 'Choose your fare', hint: 'The same flights; the difference is what each fare includes.', group: 'Available fares', diff: (amount: string) => `+${amount}` },
    tabs: { label: 'Offer sections', flights: 'Flights', rules: 'Bags and rules', price: 'Price' },
    flightsTab: { stop: 'Layover', airport: 'Airport' },
    rulesTab: {
      title: (name: string) => `What ${name} includes`,
      perFlight: 'Checked bag per flight',
      change: (fee: string) => `Change dates for ${fee} per traveller.`,
      changeFree: 'Change dates with no fee.',
      changeNo: 'Dates cannot be changed.',
      refund: (fee: string) => `Refund minus ${fee} per traveller.`,
      refundFree: 'Fully refundable before departure.',
      refundNo: 'The ticket price is not refunded.',
      unknown: 'The airline did not send this rule. We confirm it before you pay.',
      note: 'Fees are the airline price at request time, per traveller and per direction.',
    },
    priceTab: { title: 'Price receipt', traveller: 'Traveller', unit: 'each', subtotal: 'Subtotal', note: 'No other fees are added at payment.' },
    dock: { details: 'Price details', fare: 'Fare' },
  },
};

export type T = typeof messages.ar;
