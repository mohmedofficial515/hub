/**
 * @file Mock contracts registry: one ContractRecord model for sale, rent, brokerage and more
 * @description Merges the sale/rent contracts from ./contracts with brokerage, management and
 * reservation contracts for /contracts/[id], the create wizard and PDF templates. Dates are
 * "YYYY/MM/DD" with Latin digits; data is deterministic (no Date.now/Math.random) to avoid
 * hydration mismatches.
 *
 */

import type { StatusOption } from "@/components/data-grid";
import type { StatusTone } from "@/components/analytics";
import { saleContracts, rentContracts, type SaleContract, type RentContract } from "./contracts";
import { amountText } from "@/lib/money";

// Types

export type ContractKind =
  | "sale"
  | "rent"
  | "renewal"
  | "brokerage" // brokerage / property marketing
  | "management" // property management
  | "reservation"; // reservation / memorandum of understanding

export type ContractStatus =
  | "draft"
  | "pending" // awaiting signature
  | "active"
  | "completed"
  | "expired"
  | "cancelled"
  | "renewing";

export type PaymentMethod = "monthly" | "quarterly" | "semi" | "annual" | "onceoff";

export type ScheduleStatus = "paid" | "due" | "upcoming" | "overdue";

export interface PaymentScheduleItem {
  no: number;
  label: string;
  dueDate: string;
  amount: number;
  status: ScheduleStatus;
  paidDate?: string;
}

export interface ContractParty {
  name: string;
  role: string; // Arabic role label, e.g. lessor, tenant, broker
  phone: string;
  idNumber: string;
  email?: string;
}

export interface ContractClause {
  title: string;
  body: string;
}

export interface ContractDocument {
  name: string;
  kind: "pdf" | "image" | "doc";
  size: string;
  date: string;
}

export type TimelineKind =
  "created" | "signed" | "payment" | "renewed" | "amended" | "terminated" | "note";

export interface ContractEvent {
  date: string;
  title: string;
  detail?: string;
  actor?: string;
  kind: TimelineKind;
}

export interface ContractRecord {
  id: string;
  kind: ContractKind;
  title: string;
  status: ContractStatus;
  parties: ContractParty[];
  // Property
  property: string;
  propertyType: string; // Arabic display text, ready to render
  unitNumber?: string;
  city: string;
  address: string;
  area?: number; // m²
  lat?: number;
  lng?: number;
  // Term
  issueDate: string;
  startDate: string;
  endDate?: string;
  durationMonths?: number;
  // Financials
  value: number; // total value: sale price, annual rent or commission
  vatRate: number; // 0.15, or 0 for exempt residential rent
  commissionRate?: number; // agency commission, in percent
  paymentMethod: PaymentMethod;
  deposit?: number; // security deposit or down payment
  schedule: PaymentScheduleItem[];
  // Content
  clauses: ContractClause[];
  documents: ContractDocument[];
  timeline: ContractEvent[];
  assignedAgent: string;
  renewalCount?: number;
  notes?: string;
}

// Labels and options

export const contractKindLabels: Record<ContractKind, string> = {
  sale: "بيع",
  rent: "إيجار",
  renewal: "تجديد",
  brokerage: "وساطة عقارية",
  management: "إدارة أملاك",
  reservation: "حجز",
};

export const contractKindIconKey: Record<ContractKind, string> = {
  sale: "FileSignature",
  rent: "FileCheck2",
  renewal: "RefreshCw",
  brokerage: "Handshake",
  management: "Building2",
  reservation: "BookmarkCheck",
};

export const registryStatusMeta: Record<ContractStatus, { label: string; tone: StatusTone }> = {
  draft: { label: "مسودة", tone: "secondary" },
  pending: { label: "قيد التوقيع", tone: "warning" },
  active: { label: "نشط", tone: "success" },
  completed: { label: "مكتمل", tone: "info" },
  expired: { label: "منتهي", tone: "destructive" },
  cancelled: { label: "ملغي", tone: "destructive" },
  renewing: { label: "قيد التجديد", tone: "success" },
};

export const registryStatusOptions: StatusOption[] = (
  Object.entries(registryStatusMeta) as [ContractStatus, { label: string; tone: StatusTone }][]
).map(([value, m]) => ({ value, label: m.label, tone: m.tone }));

export const scheduleStatusMeta: Record<ScheduleStatus, { label: string; tone: StatusTone }> = {
  paid: { label: "مسدّدة", tone: "success" },
  due: { label: "مستحقّة", tone: "warning" },
  upcoming: { label: "قادمة", tone: "secondary" },
  overdue: { label: "متأخّرة", tone: "destructive" },
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  monthly: "شهري",
  quarterly: "ربع سنوي",
  semi: "نصف سنوي",
  annual: "سنوي",
  onceoff: "دفعة واحدة",
};

// Deterministic date helpers

function parseDate(s: string): [number, number, number] {
  const [y, m, d] = s.split("/").map(Number);
  return [y || 2026, m || 1, d || 1];
}
function fmtDate(y: number, m: number, d: number): string {
  return `${y}/${String(m).padStart(2, "0")}/${String(d).padStart(2, "0")}`;
}
// Adds months to a "YYYY/MM/DD" date; the day is clamped to 28 to avoid month overflow.
function addMonths(s: string, months: number): string {
  const [y, m, d] = parseDate(s);
  const total = y * 12 + (m - 1) + months;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return fmtDate(ny, nm, Math.min(d, 28));
}

const STEP_MONTHS: Record<PaymentMethod, number> = {
  monthly: 1,
  quarterly: 3,
  semi: 6,
  annual: 12,
  onceoff: 0,
};

// Builds a deterministic payment schedule; the first `paidCount` installments are marked paid.
function buildSchedule(
  startDate: string,
  total: number,
  method: PaymentMethod,
  installments: number,
  paidCount: number,
): PaymentScheduleItem[] {
  const step = STEP_MONTHS[method];
  const per = Math.round(total / installments);
  const items: PaymentScheduleItem[] = [];
  for (let i = 0; i < installments; i++) {
    const amount = i === installments - 1 ? total - per * (installments - 1) : per;
    const dueDate = addMonths(startDate, step * i);
    const status: ScheduleStatus = i < paidCount ? "paid" : i === paidCount ? "due" : "upcoming";
    items.push({
      no: i + 1,
      label: installments === 1 ? "دفعة كاملة" : `القسط ${i + 1}`,
      dueDate,
      amount,
      status,
      paidDate: i < paidCount ? dueDate : undefined,
    });
  }
  return items;
}

// Deterministic pools used to enrich the migrated contracts

const OWNERS = [
  { name: "لوحة التحكم", phone: "0112000111", idNumber: "7001234567" },
  { name: "سعود بن ناصر", phone: "0501110022", idNumber: "1032109876" },
  { name: "ورثة آل مبارك", phone: "0553330099", idNumber: "7009988776" },
  { name: "فيصل الحربي", phone: "0561240087", idNumber: "1044556677" },
];
const AGENTS = ["أحمد العتيبي", "سارة المالكي", "محمد الغامدي", "نوف الدوسري"];
const CITIES = ["الرياض", "جدة", "الدمام", "مكة المكرمة"];
const ADDRESSES = [
  "حي الياسمين، طريق الملك عبدالعزيز",
  "حي العليا، شارع التحلية",
  "حي الشاطئ، طريق الكورنيش",
  "حي النرجس، الطريق الدائري الشمالي",
];

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

const COMPANY_PARTY: ContractParty = {
  name: "لوحة التحكم",
  role: "الطرف الأول (المكتب)",
  phone: "9200011122",
  idNumber: "1010445566",
  email: "contracts@alrimal.sa",
};

// Standard clauses

const RENT_CLAUSES: ContractClause[] = [
  {
    title: "البند الأول — العين المؤجرة",
    body: "أقرّ الطرف الثاني (المستأجر) باستلامه العين المؤجرة الموضّحة أعلاه بحالة جيدة وصالحة للاستعمال المتّفق عليه، وتعهّد بالمحافظة عليها وردّها بالحالة ذاتها عند انتهاء العقد.",
  },
  {
    title: "البند الثاني — مدة الإيجار وقيمته",
    body: "تبدأ مدة الإيجار من تاريخ بداية العقد وتنتهي بتاريخ نهايته، وتُسدَّد القيمة الإيجارية وفق جدول الدفعات المرفق. ويُعدّ هذا الجدول جزءًا لا يتجزّأ من العقد.",
  },
  {
    title: "البند الثالث — التزامات المستأجر",
    body: "يلتزم المستأجر بسداد فواتير الخدمات (كهرباء/مياه/إنترنت)، وعدم إجراء أي تعديل إنشائي دون موافقة خطية من المؤجر، وعدم التأجير من الباطن إلا بإذن مسبق.",
  },
  {
    title: "البند الرابع — الصيانة",
    body: "يتحمّل المؤجر الصيانة الإنشائية الأساسية، بينما يتحمّل المستأجر الصيانة التشغيلية الناتجة عن سوء الاستخدام. ويُوثَّق العقد إلكترونيًا عبر منصّة إيجار.",
  },
];

const SALE_CLAUSES: ContractClause[] = [
  {
    title: "البند الأول — المبيع",
    body: "باع الطرف الأول (البائع) للطرف الثاني (المشتري) كامل العقار الموضّح أعلاه بحدوده ومرافقه، بيعًا باتًّا نافذًا خاليًا من الرهون والحقوق للغير.",
  },
  {
    title: "البند الثاني — الثمن وطريقة السداد",
    body: "اتّفق الطرفان على ثمن البيع الإجمالي المذكور، يُسدَّد وفق جدول الدفعات المرفق، على أن يتمّ إفراغ الصك باسم المشتري بعد سداد كامل الثمن.",
  },
  {
    title: "البند الثالث — الإفراغ والتسليم",
    body: "يتعهّد البائع بإفراغ العقار وتسليمه خاليًا من الشواغل في الموعد المتّفق عليه، ويتحمّل الطرف المتسبّب أي غرامة تأخير منصوص عليها نظامًا.",
  },
  {
    title: "البند الرابع — الضمانات",
    body: "يضمن البائع خلوّ العقار من العيوب الخفية والالتزامات المالية السابقة، ويقرّ بصحّة الصك وسلامة إجراءات النقل عبر كتابة العدل.",
  },
];

const BROKERAGE_CLAUSES: ContractClause[] = [
  {
    title: "البند الأول — نطاق التفويض",
    body: "يفوّض المالك المكتب العقاري بتسويق العقار الموضّح أعلاه وعرضه على المشترين/المستأجرين المحتملين خلال مدة سريان هذا العقد، تفويضًا حصريًا.",
  },
  {
    title: "البند الثاني — العمولة",
    body: "يستحق المكتب عمولة بنسبة متّفق عليها من قيمة الصفقة عند إتمامها بنجاح، وتُسدَّد عند توقيع عقد البيع/الإيجار النهائي.",
  },
  {
    title: "البند الثالث — التزامات المكتب",
    body: "يلتزم المكتب ببذل العناية اللازمة في التسويق، وتقديم تقارير دورية للمالك عن العروض والزيارات، والالتزام بنظام الوساطة العقارية ولائحته التنفيذية.",
  },
];

const MANAGEMENT_CLAUSES: ContractClause[] = [
  {
    title: "البند الأول — نطاق الإدارة",
    body: "يعهد المالك للمكتب بإدارة العقار وتشغيله، شاملًا تحصيل الإيجارات، وإبرام عقود المستأجرين، ومتابعة الصيانة، وإعداد التقارير المالية الدورية.",
  },
  {
    title: "البند الثاني — أتعاب الإدارة",
    body: "يتقاضى المكتب أتعاب إدارة بنسبة متّفق عليها من إجمالي الإيرادات المحصّلة، تُخصم شهريًا قبل توريد صافي الدخل لحساب المالك.",
  },
  {
    title: "البند الثالث — التقارير والشفافية",
    body: "يقدّم المكتب كشف حساب شهريًا يوضّح الإيرادات والمصروفات وصافي الدخل، مع حقّ المالك في الاطّلاع على المستندات في أي وقت.",
  },
];

const RESERVATION_CLAUSES: ContractClause[] = [
  {
    title: "البند الأول — الوحدة المحجوزة",
    body: "يحجز الطرف الثاني الوحدة الموضّحة أعلاه بموجب دفع مبلغ العربون، على أن تُخصم قيمته من إجمالي قيمة العقد النهائي عند إتمامه.",
  },
  {
    title: "البند الثاني — مدة الحجز",
    body: "يسري الحجز خلال المدة المحدّدة، ويلتزم الطرفان بإبرام العقد النهائي قبل انتهائها، وإلا اعتُبر الحجز لاغيًا وفق شروط استرداد العربون المتّفق عليها.",
  },
];

export const clausesByKind: Record<ContractKind, ContractClause[]> = {
  sale: SALE_CLAUSES,
  rent: RENT_CLAUSES,
  renewal: RENT_CLAUSES,
  brokerage: BROKERAGE_CLAUSES,
  management: MANAGEMENT_CLAUSES,
  reservation: RESERVATION_CLAUSES,
};

function stdDocuments(kind: ContractKind, issueDate: string): ContractDocument[] {
  const base: ContractDocument[] = [
    { name: "نسخة العقد الموقّعة.pdf", kind: "pdf", size: "412 KB", date: issueDate },
    { name: "صورة هوية العميل.jpg", kind: "image", size: "1.2 MB", date: issueDate },
  ];
  if (kind === "sale" || kind === "reservation")
    base.push({ name: "صك الملكية.pdf", kind: "pdf", size: "780 KB", date: issueDate });
  if (kind === "rent" || kind === "renewal")
    base.push({ name: "توثيق منصة إيجار.pdf", kind: "pdf", size: "233 KB", date: issueDate });
  if (kind === "brokerage" || kind === "management")
    base.push({ name: "تفويض المالك.pdf", kind: "pdf", size: "190 KB", date: issueDate });
  return base;
}

// Transformers: existing contracts to the unified model

const saleStatusMap: Record<SaleContract["status"], ContractStatus> = {
  active: "active",
  pending: "pending",
  completed: "completed",
  cancelled: "cancelled",
};
const rentStatusMap: Record<RentContract["status"], ContractStatus> = {
  active: "active",
  pending: "pending",
  expired: "expired",
};

function buildFromSale(s: SaleContract, i: number): ContractRecord {
  const owner = pick(OWNERS, i);
  const paidCount = s.status === "completed" ? 3 : s.status === "active" ? 1 : 0;
  const schedule = buildSchedule(s.date, s.amount, "onceoff", 3, paidCount).map((it, idx) => ({
    ...it,
    label: ["دفعة الحجز", "دفعة التعاقد", "دفعة الإفراغ"][idx] ?? it.label,
    dueDate: addMonths(s.date, idx),
  }));
  return {
    id: s.id,
    kind: "sale",
    title: `عقد بيع — ${s.property}`,
    status: saleStatusMap[s.status],
    parties: [
      { ...owner, role: "الطرف الأول (البائع)" },
      {
        name: s.client,
        role: "الطرف الثاني (المشتري)",
        phone: pick(["0551234567", "0567654321", "0509988776"], i),
        idNumber: pick(["1055667788", "1066778899", "1077889900"], i),
      },
    ],
    property: s.property,
    propertyType: pick(["فيلا", "أرض", "شقة", "مبنى تجاري"], i),
    city: pick(CITIES, i),
    address: pick(ADDRESSES, i),
    area: pick([420, 300, 180, 650, 240], i),
    lat: s.lat,
    lng: s.lng,
    issueDate: s.date,
    startDate: s.date,
    durationMonths: undefined,
    value: s.amount,
    vatRate: 0.15,
    paymentMethod: "onceoff",
    deposit: Math.round(s.amount * 0.05),
    schedule,
    clauses: SALE_CLAUSES,
    documents: stdDocuments("sale", s.date),
    timeline: [
      { date: s.date, title: "أُنشئ العقد", kind: "created", actor: pick(AGENTS, i) },
      { date: addMonths(s.date, 0), title: "وُقّع من الطرفين", kind: "signed" },
      ...(paidCount > 0
        ? [
            {
              date: addMonths(s.date, 0),
              title: "دفعة الحجز مستلمة",
              detail: amountText(schedule[0].amount, "SAR"),
              kind: "payment" as TimelineKind,
            },
          ]
        : []),
      ...(s.status === "completed"
        ? [
            {
              date: addMonths(s.date, 2),
              title: "أُفرغ الصك واكتمل البيع",
              kind: "signed" as TimelineKind,
            },
          ]
        : []),
    ],
    assignedAgent: pick(AGENTS, i),
    notes: s.status === "cancelled" ? "أُلغي العقد بطلب من المشتري." : undefined,
  };
}

function buildFromRent(r: RentContract, i: number): ContractRecord {
  const owner = pick(OWNERS, i + 1);
  const paidCount = r.status === "expired" ? 4 : r.status === "active" ? 2 : 0;
  const schedule = buildSchedule(r.startDate, r.annualRent, "quarterly", 4, paidCount);
  return {
    id: r.id,
    kind: "rent",
    title: `عقد إيجار — ${r.property}`,
    status: rentStatusMap[r.status],
    parties: [
      { ...owner, role: "الطرف الأول (المؤجر)" },
      {
        name: r.client,
        role: "الطرف الثاني (المستأجر)",
        phone: pick(["0551239876", "0534567812", "0508123456"], i),
        idNumber: pick(["1088990011", "1099001122", "1100112233"], i),
      },
    ],
    property: r.property,
    propertyType: pick(["شقة", "مكتب", "مستودع", "معرض", "فيلا"], i),
    unitNumber: pick(["A-12", "302", "B-5", "R-1", "V-3"], i),
    city: pick(CITIES, i),
    address: pick(ADDRESSES, i),
    area: pick([120, 240, 800, 95, 380], i),
    lat: r.lat,
    lng: r.lng,
    issueDate: r.startDate,
    startDate: r.startDate,
    endDate: r.endDate,
    durationMonths: 12,
    value: r.annualRent,
    vatRate: 0, // residential rent is VAT-exempt
    paymentMethod: "quarterly",
    deposit: Math.round(r.annualRent * 0.08),
    schedule,
    clauses: RENT_CLAUSES,
    documents: stdDocuments("rent", r.startDate),
    timeline: [
      { date: r.startDate, title: "أُنشئ العقد", kind: "created", actor: pick(AGENTS, i) },
      { date: r.startDate, title: "وُثّق عبر منصّة إيجار", kind: "signed" },
      ...(paidCount > 0
        ? [
            {
              date: schedule[0].dueDate,
              title: "القسط الأول مستلم",
              detail: amountText(schedule[0].amount, "SAR"),
              kind: "payment" as TimelineKind,
            },
          ]
        : []),
      ...(r.status === "expired"
        ? [{ date: r.endDate, title: "انتهت مدة العقد", kind: "terminated" as TimelineKind }]
        : []),
    ],
    assignedAgent: pick(AGENTS, i),
  };
}

// New contract types: brokerage, management, reservation

export const brokerageContracts: ContractRecord[] = [
  {
    id: "BRK-2026-001",
    kind: "brokerage",
    title: "عقد تسويق حصري — البرج التجاري",
    status: "active",
    parties: [
      COMPANY_PARTY,
      {
        name: "مجموعة الرواد القابضة",
        role: "الطرف الثاني (المالك)",
        phone: "0114567890",
        idNumber: "7005544332",
      },
    ],
    property: "البرج التجاري",
    propertyType: "مبنى تجاري",
    city: "الرياض",
    address: "حي العليا، طريق الملك فهد",
    area: 4200,
    lat: 24.7106,
    lng: 46.6753,
    issueDate: "2026/05/01",
    startDate: "2026/05/01",
    endDate: "2026/11/01",
    durationMonths: 6,
    value: 18000000,
    vatRate: 0.15,
    commissionRate: 2.5,
    paymentMethod: "onceoff",
    schedule: [
      {
        no: 1,
        label: "عمولة عند الإتمام",
        dueDate: "2026/11/01",
        amount: 450000,
        status: "upcoming",
      },
    ],
    clauses: BROKERAGE_CLAUSES,
    documents: stdDocuments("brokerage", "2026/05/01"),
    timeline: [
      {
        date: "2026/05/01",
        title: "أُبرم عقد التسويق الحصري",
        kind: "created",
        actor: "سارة المالكي",
      },
      { date: "2026/05/03", title: "نُشر العقار على المنصّات", kind: "note" },
      { date: "2026/06/12", title: "3 عروض شراء مستلمة", kind: "note" },
    ],
    assignedAgent: "سارة المالكي",
    notes: "تفويض حصري لمدة 6 أشهر بعمولة 2.5٪ من قيمة الصفقة.",
  },
  {
    id: "BRK-2026-002",
    kind: "brokerage",
    title: "عقد تسويق — فيلات مشروع الواحة",
    status: "pending",
    parties: [
      COMPANY_PARTY,
      {
        name: "شركة الواحة للتطوير",
        role: "الطرف الثاني (المالك)",
        phone: "0126677889",
        idNumber: "7002233445",
      },
    ],
    property: "مشروع الواحة السكني (12 فيلا)",
    propertyType: "مجمّع سكني",
    city: "جدة",
    address: "حي الشاطئ، طريق الأمير سلطان",
    area: 6800,
    lat: 21.5892,
    lng: 39.1543,
    issueDate: "2026/06/20",
    startDate: "2026/06/20",
    endDate: "2027/06/20",
    durationMonths: 12,
    value: 42000000,
    vatRate: 0.15,
    commissionRate: 2.0,
    paymentMethod: "onceoff",
    schedule: [
      {
        no: 1,
        label: "عمولة عند بيع كل وحدة",
        dueDate: "2027/06/20",
        amount: 840000,
        status: "upcoming",
      },
    ],
    clauses: BROKERAGE_CLAUSES,
    documents: stdDocuments("brokerage", "2026/06/20"),
    timeline: [
      {
        date: "2026/06/20",
        title: "أُنشئ العقد بانتظار توقيع المالك",
        kind: "created",
        actor: "محمد الغامدي",
      },
    ],
    assignedAgent: "محمد الغامدي",
  },
];

export const managementContracts: ContractRecord[] = [
  {
    id: "MGT-2026-001",
    kind: "management",
    title: "عقد إدارة أملاك — مجمّع النرجس السكني",
    status: "active",
    parties: [
      COMPANY_PARTY,
      {
        name: "سعود بن ناصر",
        role: "الطرف الثاني (المالك)",
        phone: "0501110022",
        idNumber: "1032109876",
      },
    ],
    property: "مجمّع النرجس السكني (24 شقة)",
    propertyType: "مجمّع سكني",
    city: "الرياض",
    address: "حي النرجس، الطريق الدائري الشمالي",
    area: 3600,
    lat: 24.8221,
    lng: 46.6432,
    issueDate: "2026/01/01",
    startDate: "2026/01/01",
    endDate: "2026/12/31",
    durationMonths: 12,
    value: 960000, // expected total annual revenue
    vatRate: 0.15,
    commissionRate: 8,
    paymentMethod: "monthly",
    schedule: buildSchedule("2026/01/01", 76800, "monthly", 12, 6).map((it) => ({
      ...it,
      label: `أتعاب إدارة — الشهر ${it.no}`,
    })),
    clauses: MANAGEMENT_CLAUSES,
    documents: stdDocuments("management", "2026/01/01"),
    timeline: [
      { date: "2026/01/01", title: "بدأ عقد الإدارة", kind: "created", actor: "أحمد العتيبي" },
      { date: "2026/02/01", title: "أول كشف حساب شهري", kind: "note" },
      { date: "2026/06/01", title: "نسبة الإشغال بلغت 92٪", kind: "note" },
    ],
    assignedAgent: "أحمد العتيبي",
    notes: "أتعاب إدارة 8٪ من الإيرادات المحصّلة، كشف حساب شهري للمالك.",
  },
];

export const reservationContracts: ContractRecord[] = [
  {
    id: "RSV-2026-001",
    kind: "reservation",
    title: "حجز وحدة — شقة الواحة D-9",
    status: "active",
    parties: [
      COMPANY_PARTY,
      {
        name: "منيرة العتيبي",
        role: "الطرف الثاني (العميل)",
        phone: "0567890123",
        idNumber: "1089012345",
      },
    ],
    property: "شقة الواحة",
    propertyType: "شقة",
    unitNumber: "D-9",
    city: "مكة المكرمة",
    address: "حي العزيزية، طريق الملك عبدالله",
    area: 145,
    lat: 21.3956,
    lng: 39.9004,
    issueDate: "2026/07/01",
    startDate: "2026/07/01",
    endDate: "2026/07/31",
    durationMonths: 1,
    value: 720000,
    vatRate: 0.15,
    paymentMethod: "onceoff",
    deposit: 36000,
    schedule: [
      {
        no: 1,
        label: "العربون",
        dueDate: "2026/07/01",
        amount: 36000,
        status: "paid",
        paidDate: "2026/07/01",
      },
      {
        no: 2,
        label: "دفعة التعاقد النهائي",
        dueDate: "2026/07/31",
        amount: 684000,
        status: "upcoming",
      },
    ],
    clauses: RESERVATION_CLAUSES,
    documents: stdDocuments("reservation", "2026/07/01"),
    timeline: [
      {
        date: "2026/07/01",
        title: "أُنشئ الحجز واستُلم العربون",
        kind: "created",
        actor: "نوف الدوسري",
      },
    ],
    assignedAgent: "نوف الدوسري",
    notes: "يُخصم العربون من قيمة العقد النهائي عند إتمامه خلال 30 يومًا.",
  },
];

// Registry and lookup

export const contractRegistry: ContractRecord[] = [
  ...saleContracts.map(buildFromSale),
  ...rentContracts.map(buildFromRent),
  ...brokerageContracts,
  ...managementContracts,
  ...reservationContracts,
];

const byId = new Map(contractRegistry.map((c) => [c.id, c]));

export function getContract(id: string): ContractRecord | undefined {
  return byId.get(id);
}

/** Sum of the paid installments in the schedule. */
export function paidTotal(rec: ContractRecord): number {
  return rec.schedule.filter((s) => s.status === "paid").reduce((a, b) => a + b.amount, 0);
}

/** Financial summary: subtotal, VAT, grand total, amount paid and remaining balance. */
export function contractFinancials(rec: ContractRecord) {
  const vat = Math.round(rec.value * rec.vatRate);
  const grand = rec.value + vat;
  const paid = paidTotal(rec);
  return { subtotal: rec.value, vat, grand, paid, balance: Math.max(0, grand - paid) };
}
