/**
 * @file Mock real-estate analytics datasets that feed the reports center charts
 * @description Numbers are stored with Latin digits and formatted only at display time.
 *
 */

// Category colours embedded directly in chart slices (pie, funnel, treemap). The category
// colours (emerald/blue/violet) follow --chart-N and update with the theme; the semantic ones
// (amber/rose/slate) are fixed because their meaning does not change.
const C = {
  emerald: "var(--chart-1)", // primary: positive / top category
  emeraldSoft: "var(--chart-4)", // light primary: area fill / second tier
  emeraldPale: "var(--chart-5)", // pale primary: backgrounds / inactive
  blue: "var(--chart-2)", // primary +45deg: comparison
  violet: "var(--chart-3)", // primary +90deg: third category
  amber: "var(--accent-amber)", // fixed, semantic: warning / vacant
  cyan: "var(--accent-cyan)", // fixed: distinct standalone category
  rose: "var(--accent-rose)", // fixed, semantic: negative / expired
  slate: "var(--chart-neutral)", // fixed, neutral: neutral / maintenance
};

export const MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

// Financial analytics

export const revenueExpenseProfit = [
  { month: "يناير", revenue: 285000, expenses: 142000, profit: 143000 },
  { month: "فبراير", revenue: 320000, expenses: 155000, profit: 165000 },
  { month: "مارس", revenue: 298000, expenses: 148000, profit: 150000 },
  { month: "أبريل", revenue: 365000, expenses: 162000, profit: 203000 },
  { month: "مايو", revenue: 410000, expenses: 178000, profit: 232000 },
  { month: "يونيو", revenue: 385000, expenses: 168000, profit: 217000 },
  { month: "يوليو", revenue: 442000, expenses: 185000, profit: 257000 },
  { month: "أغسطس", revenue: 468000, expenses: 192000, profit: 276000 },
  { month: "سبتمبر", revenue: 425000, expenses: 175000, profit: 250000 },
  { month: "أكتوبر", revenue: 490000, expenses: 198000, profit: 292000 },
  { month: "نوفمبر", revenue: 512000, expenses: 205000, profit: 307000 },
  { month: "ديسمبر", revenue: 538000, expenses: 215000, profit: 323000 },
];

export const cashFlow = [
  { month: "يوليو", inflow: 442000, outflow: 185000 },
  { month: "أغسطس", inflow: 468000, outflow: 192000 },
  { month: "سبتمبر", inflow: 425000, outflow: 175000 },
  { month: "أكتوبر", inflow: 490000, outflow: 198000 },
  { month: "نوفمبر", inflow: 512000, outflow: 205000 },
  { month: "ديسمبر", inflow: 538000, outflow: 215000 },
];

export const revenueBySource = [
  { name: "عمولات البيع", value: 1850000, fill: C.emerald },
  { name: "إيجارات مُدارة", value: 1420000, fill: C.blue },
  { name: "رسوم تقييم", value: 540000, fill: C.violet },
  { name: "إعلانات مميزة", value: 320000, fill: C.amber },
  { name: "إدارة أملاك", value: 808000, fill: C.cyan },
];

export const expenseByCategory = [
  { category: "رواتب وعمولات", amount: 168000 },
  { category: "تسويق وإعلان", amount: 62000 },
  { category: "صيانة وتشغيل", amount: 48000 },
  { category: "إيجارات مكاتب", amount: 35000 },
  { category: "تقنية وأنظمة", amount: 22000 },
];

export const arAging = [
  { bucket: "0 - 30 يوم", amount: 245000, count: 38, tone: "success" as const },
  { bucket: "31 - 60 يوم", amount: 132000, count: 19, tone: "info" as const },
  { bucket: "61 - 90 يوم", amount: 78000, count: 11, tone: "warning" as const },
  { bucket: "أكثر من 90 يوم", amount: 41000, count: 6, tone: "destructive" as const },
];

// Sales and rentals

export const salesFunnel = [
  { stage: "عملاء محتملون", value: 1240, fill: C.emerald },
  { stage: "معاينات", value: 720, fill: C.emeraldSoft },
  { stage: "عروض مقدّمة", value: 385, fill: C.blue },
  { stage: "تفاوض", value: 196, fill: C.violet },
  { stage: "صفقات مغلقة", value: 98, fill: C.amber },
];

export const monthlyDeals = [
  { month: "يوليو", sale: 14, rent: 22 },
  { month: "أغسطس", sale: 18, rent: 26 },
  { month: "سبتمبر", sale: 12, rent: 19 },
  { month: "أكتوبر", sale: 21, rent: 28 },
  { month: "نوفمبر", sale: 24, rent: 31 },
  { month: "ديسمبر", sale: 27, rent: 35 },
];

export const conversionTrend = [
  { month: "يوليو", rate: 6.8 },
  { month: "أغسطس", rate: 7.4 },
  { month: "سبتمبر", rate: 6.1 },
  { month: "أكتوبر", rate: 8.2 },
  { month: "نوفمبر", rate: 8.9 },
  { month: "ديسمبر", rate: 9.6 },
];

// Top brokers compared across several metrics (0-100 scale). Each broker has one clear
// strength so the radar shapes differ: the first leads on sales volume and closing, the second
// on satisfaction and renewals, the third on response speed and conversion.
export const brokerRadar = [
  { metric: "إغلاق الصفقات", "خالد الدوسري": 96, "سارة الحربي": 70, "محمد العتيبي": 65 },
  { metric: "رضا العملاء", "خالد الدوسري": 80, "سارة الحربي": 97, "محمد العتيبي": 74 },
  { metric: "سرعة الاستجابة", "خالد الدوسري": 68, "سارة الحربي": 78, "محمد العتيبي": 95 },
  { metric: "حجم المبيعات", "خالد الدوسري": 98, "سارة الحربي": 73, "محمد العتيبي": 58 },
  { metric: "التجديدات", "خالد الدوسري": 62, "سارة الحربي": 94, "محمد العتيبي": 82 },
];

export const brokerLeaderboard = [
  {
    name: "خالد الدوسري",
    city: "الرياض",
    deals: 42,
    value: 18600000,
    rating: 4.9,
    conversion: 11.2,
  },
  { name: "سارة الحربي", city: "جدة", deals: 36, value: 14200000, rating: 4.8, conversion: 10.4 },
  { name: "محمد العتيبي", city: "الرياض", deals: 31, value: 9800000, rating: 4.6, conversion: 8.9 },
  { name: "نورة الأحمدي", city: "الدمام", deals: 24, value: 7600000, rating: 4.5, conversion: 7.7 },
  {
    name: "فهد القحطاني",
    city: "المدينة",
    deals: 19,
    value: 5400000,
    rating: 4.3,
    conversion: 6.8,
  },
];

// Property performance

export const occupancyRadial = [
  { name: "مشغولة", value: 78, fill: C.emerald },
  { name: "شاغرة", value: 15, fill: C.amber },
  { name: "صيانة", value: 7, fill: C.slate },
];

export const portfolioTreemap = [
  { name: "شقق", size: 82, fill: C.emerald },
  { name: "فلل", size: 45, fill: C.emeraldSoft },
  { name: "مكاتب", size: 34, fill: C.blue },
  { name: "أراضٍ", size: 28, fill: C.violet },
  { name: "تجارية", size: 22, fill: C.amber },
  { name: "مستودعات", size: 18, fill: C.cyan },
];

export const occupancyByCity = [
  { city: "الرياض", occupancy: 86, units: 142 },
  { city: "جدة", occupancy: 79, units: 98 },
  { city: "الدمام", occupancy: 71, units: 64 },
  { city: "المدينة", occupancy: 74, units: 38 },
  { city: "مكة", occupancy: 68, units: 31 },
];

export const pricePerSqm = [
  { month: "يوليو", sale: 5200, rent: 320 },
  { month: "أغسطس", sale: 5350, rent: 326 },
  { month: "سبتمبر", sale: 5280, rent: 318 },
  { month: "أكتوبر", sale: 5460, rent: 335 },
  { month: "نوفمبر", sale: 5610, rent: 342 },
  { month: "ديسمبر", sale: 5720, rent: 351 },
];

export const topProperties = [
  { title: "فيلا النخيل", city: "الرياض", type: "فيلا", occupancy: 100, revenue: 540000, roi: 9.2 },
  { title: "برج الريادة", city: "جدة", type: "مكتب", occupancy: 92, revenue: 480000, roi: 8.6 },
  { title: "مجمع الأمل", city: "الرياض", type: "شقق", occupancy: 88, revenue: 410000, roi: 8.1 },
  {
    title: "مستودع الصناعة",
    city: "الدمام",
    type: "مستودع",
    occupancy: 95,
    revenue: 360000,
    roi: 10.4,
  },
  {
    title: "بلازا البوليفارد",
    city: "الرياض",
    type: "تجاري",
    occupancy: 84,
    revenue: 320000,
    roi: 7.8,
  },
];

// Clients and brokers

export const clientAcquisition = [
  { month: "يوليو", new: 28, returning: 14 },
  { month: "أغسطس", new: 34, returning: 18 },
  { month: "سبتمبر", new: 22, returning: 16 },
  { month: "أكتوبر", new: 41, returning: 21 },
  { month: "نوفمبر", new: 38, returning: 24 },
  { month: "ديسمبر", new: 45, returning: 27 },
];

export const clientSegments = [
  { name: "مستثمرون", value: 42, fill: C.emerald },
  { name: "مستخدم نهائي", value: 31, fill: C.blue },
  { name: "مستأجرون", value: 19, fill: C.violet },
  { name: "شركات", value: 8, fill: C.amber },
];

// Single series, 0-100 scale
export const satisfactionRadar = [
  { dimension: "السعر", score: 82 },
  { dimension: "جودة الخدمة", score: 91 },
  { dimension: "سرعة الإنجاز", score: 76 },
  { dimension: "التواصل", score: 88 },
  { dimension: "الاحترافية", score: 93 },
  { dimension: "المتابعة", score: 79 },
];

// Scatter: deals x rating, bubble size = revenue
export const brokerScatter = [
  { name: "خالد الدوسري", deals: 42, rating: 4.9, revenue: 18600000 },
  { name: "سارة الحربي", deals: 36, rating: 4.8, revenue: 14200000 },
  { name: "محمد العتيبي", deals: 31, rating: 4.6, revenue: 9800000 },
  { name: "نورة الأحمدي", deals: 24, rating: 4.5, revenue: 7600000 },
  { name: "فهد القحطاني", deals: 19, rating: 4.3, revenue: 5400000 },
  { name: "عبدالله الشمري", deals: 15, rating: 4.1, revenue: 3900000 },
];

export const requestsByType = [
  { type: "شراء", open: 34, fulfilled: 58 },
  { type: "إيجار", open: 47, fulfilled: 72 },
  { type: "تقييم", open: 12, fulfilled: 29 },
];

// Operations and performance

export const maintenanceByType = [
  { month: "يوليو", كهرباء: 8, سباكة: 6, تكييف: 11, عام: 5 },
  { month: "أغسطس", كهرباء: 6, سباكة: 9, تكييف: 14, عام: 7 },
  { month: "سبتمبر", كهرباء: 10, سباكة: 5, تكييف: 9, عام: 4 },
  { month: "أكتوبر", كهرباء: 7, سباكة: 8, تكييف: 12, عام: 6 },
  { month: "نوفمبر", كهرباء: 9, سباكة: 7, تكييف: 8, عام: 5 },
  { month: "ديسمبر", كهرباء: 5, سباكة: 6, تكييف: 7, عام: 3 },
];

// Each item is its own RadialBar ring, as a percentage
export const slaGauges = [
  { name: "التزام SLA", value: 94, fill: C.emerald },
  { name: "إنجاز المهام", value: 87, fill: C.blue },
  { name: "سرعة الاستجابة", value: 79, fill: C.amber },
];

// Four-slice donut with a centre index; all colours follow --chart-N and update with the theme.
export const efficiencyDonut = [
  { name: "أداء عالٍ جداً", value: 11, fill: "var(--chart-1)" }, // primary
  { name: "أداء عالٍ", value: 24, fill: "var(--chart-2)" }, // primary +45deg
  { name: "أداء متوسط", value: 26, fill: "var(--chart-4)" }, // light primary
  { name: "دون المتوسط", value: 39, fill: "var(--chart-5)" }, // pale primary
];

/** Platform efficiency index: actual / target ratio. */
export const EFFICIENCY_INDEX = 1.05;

// Valuation accuracy: estimated versus final value (scatter, in thousands of SAR)
export const valuationAccuracy = [
  { estimated: 850, final: 880 },
  { estimated: 1200, final: 1150 },
  { estimated: 640, final: 660 },
  { estimated: 2100, final: 2040 },
  { estimated: 980, final: 1010 },
  { estimated: 1450, final: 1490 },
  { estimated: 720, final: 700 },
  { estimated: 1680, final: 1720 },
  { estimated: 540, final: 560 },
  { estimated: 2350, final: 2280 },
];

export const financingPipeline = [
  { stage: "تم التقديم", value: 124, fill: C.emerald },
  { stage: "قيد المراجعة", value: 86, fill: C.blue },
  { stage: "معتمد", value: 52, fill: C.violet },
  { stage: "مصروف", value: 38, fill: C.amber },
];

export const taskTrend = [
  { month: "يوليو", created: 64, completed: 58 },
  { month: "أغسطس", created: 72, completed: 69 },
  { month: "سبتمبر", created: 55, completed: 51 },
  { month: "أكتوبر", created: 81, completed: 74 },
  { month: "نوفمبر", created: 68, completed: 66 },
  { month: "ديسمبر", created: 59, completed: 57 },
];

// Overview (home page)

export const overviewRevenueTrend = revenueExpenseProfit.map((d) => ({
  month: d.month,
  revenue: d.revenue,
}));

export const overviewPortfolioMix = [
  { name: "سكني", value: 155, fill: C.emerald },
  { name: "تجاري", value: 56, fill: C.blue },
  { name: "أراضٍ", value: 28, fill: C.violet },
  { name: "صناعي", value: 18, fill: C.amber },
];
