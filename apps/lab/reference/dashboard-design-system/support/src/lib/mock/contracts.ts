/**
 * @file Mock sale, rent and renewal contracts with their row types for the contracts pages
 * @description Row types live next to their data and are re-exported from
 * `@/features/design-system/tables/contracts`. `contractsData` (type Contract) stays in
 * features/design-system/tables/contracts/contract.ts and is not affected by this file.
 *
 */

// Row types

export interface SaleContract {
  id: string;
  client: string;
  property: string;
  /** Deterministic map coordinates of the property (plan 09 section 4); feed DealsMap. */
  lat?: number;
  lng?: number;
  amount: number;
  date: string;
  status: "active" | "pending" | "completed" | "cancelled";
}

export interface RentContract {
  id: string;
  client: string;
  property: string;
  /** Deterministic map coordinates of the property (plan 09 section 4); feed DealsMap. */
  lat?: number;
  lng?: number;
  annualRent: number;
  startDate: string;
  endDate: string;
  status: "active" | "pending" | "expired";
}

export interface RenewalContract {
  id: string;
  // Client
  client: string;
  clientPhone: string;
  clientIdNumber: string;
  // Property
  property: string;
  propertyType: "residential" | "commercial" | "office" | "industrial" | "retail";
  unitNumber: string;
  city: string;
  /** Deterministic map coordinates derived from the city centre (plan 09 section 4). */
  lat?: number;
  lng?: number;
  // Contract term
  startDate: string;
  endDate: string;
  daysLeft: number;
  renewalDurationMonths: number;
  // Financials
  annualRent: number;
  newAnnualRent: number;
  rentIncreasePercent: number;
  paymentMethod: "monthly" | "quarterly" | "semi" | "annual";
  installments: number;
  // Management
  assignedAgent: string;
  notificationSent: boolean;
  clientApproved: boolean;
  renewalCount: number;
  status: "renewing" | "pending" | "expiring" | "renewed" | "cancelled";
  notes?: string;
}

// Data

export const saleContracts: SaleContract[] = [
  {
    id: "SAL-2026-001",
    client: "خالد الشمري",
    property: "أرض الياسمين",
    lat: 24.7136,
    lng: 46.6753,
    amount: 850000,
    date: "2026/05/25",
    status: "completed",
  },
  {
    id: "SAL-2026-002",
    client: "عبدالله المنصور",
    property: "فيلا النخيل",
    lat: 24.7266,
    lng: 46.6923,
    amount: 1850000,
    date: "2026/06/01",
    status: "active",
  },
  {
    id: "SAL-2026-003",
    client: "منيرة العتيبي",
    property: "شقة الواحة",
    lat: 24.7396,
    lng: 46.7093,
    amount: 720000,
    date: "2026/06/05",
    status: "pending",
  },
  {
    id: "SAL-2026-004",
    client: "سلطان المالكي",
    property: "مبنى الرواد",
    lat: 24.7526,
    lng: 46.7263,
    amount: 3200000,
    date: "2026/04/18",
    status: "completed",
  },
  {
    id: "SAL-2026-005",
    client: "هند القحطاني",
    property: "أرض المروج",
    lat: 24.7656,
    lng: 46.7433,
    amount: 640000,
    date: "2026/06/10",
    status: "active",
  },
  {
    id: "SAL-2026-006",
    client: "ماجد الدوسري",
    property: "دوبلكس الفيحاء",
    lat: 24.7786,
    lng: 46.6753,
    amount: 1450000,
    date: "2026/03/30",
    status: "cancelled",
  },
  {
    id: "SAL-2026-007",
    client: "ريم الزهراني",
    property: "شقة البحيرة",
    lat: 24.7916,
    lng: 46.6923,
    amount: 980000,
    date: "2026/06/12",
    status: "pending",
  },
];

export const rentContracts: RentContract[] = [
  {
    id: "RNT-2026-001",
    client: "عبدالله المنصور",
    property: "فيلا النخيل",
    lat: 24.65,
    lng: 46.6,
    annualRent: 45000,
    startDate: "2026/01/01",
    endDate: "2026/12/31",
    status: "active",
  },
  {
    id: "RNT-2026-002",
    client: "فهد العمري",
    property: "شقة السلام",
    lat: 24.663,
    lng: 46.617,
    annualRent: 28000,
    startDate: "2026/03/01",
    endDate: "2027/02/28",
    status: "pending",
  },
  {
    id: "RNT-2026-003",
    client: "سارة القحطاني",
    property: "مكتب الريادة",
    lat: 24.676,
    lng: 46.634,
    annualRent: 65000,
    startDate: "2026/02/01",
    endDate: "2027/01/31",
    status: "active",
  },
  {
    id: "RNT-2026-004",
    client: "نورة الحربي",
    property: "شقة الأمل",
    lat: 24.689,
    lng: 46.651,
    annualRent: 32000,
    startDate: "2025/06/01",
    endDate: "2026/05/31",
    status: "expired",
  },
  {
    id: "RNT-2026-005",
    client: "محمد الدوسري",
    property: "مستودع الصناعة",
    lat: 24.702,
    lng: 46.668,
    annualRent: 95000,
    startDate: "2026/01/01",
    endDate: "2026/12/31",
    status: "active",
  },
  {
    id: "RNT-2026-006",
    client: "شركة الأفق",
    property: "معرض الطريق",
    lat: 24.715,
    lng: 46.6,
    annualRent: 120000,
    startDate: "2026/04/01",
    endDate: "2027/03/31",
    status: "active",
  },
  {
    id: "RNT-2026-007",
    client: "بدر الشهري",
    property: "شقة الواحة",
    lat: 24.728,
    lng: 46.617,
    annualRent: 36000,
    startDate: "2026/05/15",
    endDate: "2027/05/14",
    status: "pending",
  },
];

export const renewalContracts: RenewalContract[] = [
  {
    id: "RNT-2026-004",
    client: "نورة الحربي",
    clientPhone: "0501234567",
    clientIdNumber: "1082345678",
    property: "شقة الأمل",
    propertyType: "residential",
    unitNumber: "A-12",
    city: "الرياض",
    lat: 24.7201,
    lng: 46.6838,
    startDate: "2025/06/19",
    endDate: "2026/06/19",
    daysLeft: 5,
    renewalDurationMonths: 12,
    annualRent: 32000,
    newAnnualRent: 34000,
    rentIncreasePercent: 6.25,
    paymentMethod: "quarterly",
    installments: 4,
    assignedAgent: "أحمد العتيبي",
    notificationSent: true,
    clientApproved: false,
    renewalCount: 2,
    status: "expiring",
    notes: "العميلة مترددة في التجديد",
  },
  {
    id: "RNT-2026-008",
    client: "سلطان المالكي",
    clientPhone: "0559876543",
    clientIdNumber: "1091234560",
    property: "مكتب 302",
    propertyType: "office",
    unitNumber: "302",
    city: "جدة",
    lat: 21.5628,
    lng: 39.1983,
    startDate: "2025/06/26",
    endDate: "2026/06/26",
    daysLeft: 12,
    renewalDurationMonths: 12,
    annualRent: 55000,
    newAnnualRent: 58000,
    rentIncreasePercent: 5.45,
    paymentMethod: "semi",
    installments: 2,
    assignedAgent: "سارة المالكي",
    notificationSent: true,
    clientApproved: false,
    renewalCount: 1,
    status: "pending",
  },
  {
    id: "RNT-2026-012",
    client: "شركة الأفق",
    clientPhone: "0112345678",
    clientIdNumber: "7003456789",
    property: "المستودع ب",
    propertyType: "industrial",
    unitNumber: "B-5",
    city: "الدمام",
    lat: 26.4532,
    lng: 50.1313,
    startDate: "2025/07/06",
    endDate: "2026/07/06",
    daysLeft: 22,
    renewalDurationMonths: 24,
    annualRent: 95000,
    newAnnualRent: 99000,
    rentIncreasePercent: 4.21,
    paymentMethod: "annual",
    installments: 1,
    assignedAgent: "أحمد العتيبي",
    notificationSent: true,
    clientApproved: true,
    renewalCount: 3,
    status: "renewing",
    notes: "العقد يتضمن شرط صيانة تكييف",
  },
  {
    id: "RNT-2026-015",
    client: "فهد العمري",
    clientPhone: "0536543210",
    clientIdNumber: "1045678901",
    property: "شقة السلام",
    propertyType: "residential",
    unitNumber: "C-7",
    city: "الرياض",
    lat: 24.7591,
    lng: 46.7348,
    startDate: "2025/07/28",
    endDate: "2026/07/28",
    daysLeft: 44,
    renewalDurationMonths: 12,
    annualRent: 28000,
    newAnnualRent: 29400,
    rentIncreasePercent: 5.0,
    paymentMethod: "quarterly",
    installments: 4,
    assignedAgent: "محمد الغامدي",
    notificationSent: false,
    clientApproved: false,
    renewalCount: 0,
    status: "pending",
  },
  {
    id: "RNT-2026-019",
    client: "هند القحطاني",
    clientPhone: "0508765432",
    clientIdNumber: "1056789012",
    property: "فيلا الورود",
    propertyType: "residential",
    unitNumber: "V-3",
    city: "الرياض",
    lat: 24.7721,
    lng: 46.7518,
    startDate: "2025/08/12",
    endDate: "2026/08/12",
    daysLeft: 59,
    renewalDurationMonths: 12,
    annualRent: 75000,
    newAnnualRent: 78000,
    rentIncreasePercent: 4.0,
    paymentMethod: "semi",
    installments: 2,
    assignedAgent: "سارة المالكي",
    notificationSent: true,
    clientApproved: true,
    renewalCount: 4,
    status: "renewing",
  },
  {
    id: "RNT-2026-023",
    client: "بدر الشهري",
    clientPhone: "0543219876",
    clientIdNumber: "1067890123",
    property: "معرض الطريق",
    propertyType: "retail",
    unitNumber: "R-1",
    city: "جدة",
    lat: 21.6148,
    lng: 39.1813,
    startDate: "2025/09/01",
    endDate: "2026/09/01",
    daysLeft: 79,
    renewalDurationMonths: 12,
    annualRent: 120000,
    newAnnualRent: 126000,
    rentIncreasePercent: 5.0,
    paymentMethod: "monthly",
    installments: 12,
    assignedAgent: "محمد الغامدي",
    notificationSent: false,
    clientApproved: false,
    renewalCount: 1,
    status: "pending",
  },
  {
    id: "RNT-2026-027",
    client: "عبدالله المنصور",
    clientPhone: "0521098765",
    clientIdNumber: "1078901234",
    property: "مكتب الريادة",
    propertyType: "office",
    unitNumber: "F2-4",
    city: "الرياض",
    lat: 24.7981,
    lng: 46.7008,
    startDate: "2025/09/10",
    endDate: "2026/09/10",
    daysLeft: 88,
    renewalDurationMonths: 24,
    annualRent: 65000,
    newAnnualRent: 68000,
    rentIncreasePercent: 4.62,
    paymentMethod: "quarterly",
    installments: 8,
    assignedAgent: "أحمد العتيبي",
    notificationSent: true,
    clientApproved: true,
    renewalCount: 5,
    status: "renewing",
  },
  {
    id: "RNT-2026-031",
    client: "منيرة العتيبي",
    clientPhone: "0567890123",
    clientIdNumber: "1089012345",
    property: "شقة الواحة",
    propertyType: "residential",
    unitNumber: "D-9",
    city: "مكة المكرمة",
    lat: 21.3956,
    lng: 39.9004,
    startDate: "2025/10/15",
    endDate: "2026/10/15",
    daysLeft: 113,
    renewalDurationMonths: 12,
    annualRent: 42000,
    newAnnualRent: 44100,
    rentIncreasePercent: 5.0,
    paymentMethod: "quarterly",
    installments: 4,
    assignedAgent: "سارة المالكي",
    notificationSent: false,
    clientApproved: false,
    renewalCount: 0,
    status: "pending",
  },
];
