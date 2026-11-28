/**
 * @file Base contract table schema: Contract type, options, sample data, columns and search keys
 *
 */

import type { ColumnSchema, StatusOption } from "@/components/data-grid";

export interface Contract {
  id: string;
  client: string;
  property: string;
  type: "إيجار" | "بيع";
  amount: number;
  startDate: string;
  endDate: string;
  status: "active" | "pending" | "completed" | "expired";
  /** Optional extra fields, shown in the add/edit form and the details card. */
  paymentMethod?: "monthly" | "quarterly" | "semi" | "annual" | "onceoff";
  commission?: number;
  notes?: string;
}

// Every `label` below is an i18n key, not display text. It is resolved centrally by
// `resolveColumnSchema` (grid columns) and `resolveFieldOptions` (form fields).
export const contractStatusOptions: StatusOption[] = [
  { value: "active", label: "contracts.status.active", tone: "success" },
  { value: "pending", label: "contracts.status.pending", tone: "warning" },
  { value: "completed", label: "contracts.status.completed", tone: "info" },
  { value: "expired", label: "contracts.status.expired", tone: "destructive" },
];

/**
 * Contract type options for add/edit forms. The value is Arabic (the `Contract["type"]`
 * discriminant); the label is an i18n key.
 */
export const contractTypeOptions = [
  { value: "إيجار", label: "contracts.list.types.إيجار" },
  { value: "بيع", label: "contracts.list.types.بيع" },
] as const;

/** Payment method options shared by the contract pages (same keys as renewal.ts). */
export const contractPaymentMethodOptions = [
  { value: "monthly", label: "contracts.common.paymentMethods.monthly" },
  { value: "quarterly", label: "contracts.common.paymentMethods.quarterly" },
  { value: "semi", label: "contracts.common.paymentMethods.semi" },
  { value: "annual", label: "contracts.common.paymentMethods.annual" },
  { value: "onceoff", label: "contracts.common.paymentMethods.onceoff" },
] as const;

const typeOptions = [...contractTypeOptions];

export const contractsData: Contract[] = [
  {
    id: "CTR-2024-001",
    client: "عبدالله المنصور",
    property: "فيلا النخيل",
    type: "إيجار",
    amount: 45000,
    startDate: "2024/01/01",
    endDate: "2024/12/31",
    status: "active",
  },
  {
    id: "CTR-2024-002",
    client: "فهد العمري",
    property: "شقة السلام",
    type: "إيجار",
    amount: 28000,
    startDate: "2024/03/01",
    endDate: "2025/02/28",
    status: "pending",
  },
  {
    id: "CTR-2024-003",
    client: "سارة القحطاني",
    property: "مكتب الريادة",
    type: "إيجار",
    amount: 65000,
    startDate: "2024/02/01",
    endDate: "2025/01/31",
    status: "active",
  },
  {
    id: "CTR-2024-004",
    client: "خالد الشمري",
    property: "أرض الياسمين",
    type: "بيع",
    amount: 850000,
    startDate: "2024/05/25",
    endDate: "",
    status: "completed",
  },
  {
    id: "CTR-2024-005",
    client: "نورة الحربي",
    property: "شقة الأمل",
    type: "إيجار",
    amount: 32000,
    startDate: "2023/06/01",
    endDate: "2024/05/31",
    status: "expired",
  },
  {
    id: "CTR-2024-006",
    client: "محمد الدوسري",
    property: "مستودع الصناعة",
    type: "إيجار",
    amount: 95000,
    startDate: "2024/01/01",
    endDate: "2024/12/31",
    status: "active",
  },
];

export const contractColumns: ColumnSchema<Contract>[] = [
  {
    id: "id",
    accessorKey: "id",
    header: "grid.tables.contract.id",
    cellType: "copy",
    width: 150,
    filterType: "text",
  },
  {
    id: "client",
    accessorKey: "client",
    header: "grid.tables.contract.client",
    cellType: "text",
    width: 160,
    filterType: "text",
  },
  {
    id: "property",
    accessorKey: "property",
    header: "grid.tables.contract.property",
    cellType: "text",
    width: 160,
    filterType: "text",
  },
  {
    id: "type",
    accessorKey: "type",
    header: "grid.tables.contract.type",
    cellType: "tag-list",
    width: 100,
    filterType: "select",
    filterOptions: typeOptions,
  },
  {
    id: "amount",
    accessorKey: "amount",
    header: "grid.tables.contract.amount",
    cellType: "currency",
    cellProps: { currency: "SAR" },
    width: 150,
    align: "end",
    filterType: "number",
  },
  {
    id: "startDate",
    accessorKey: "startDate",
    header: "grid.tables.contract.startDate",
    cellType: "date",
    width: 150,
    filterType: "date-range",
  },
  {
    id: "endDate",
    accessorKey: "endDate",
    header: "grid.tables.contract.endDate",
    cellType: "date",
    width: 150,
    filterType: "date-range",
  },
  {
    id: "status",
    accessorKey: "status",
    header: "grid.tables.contract.status",
    cellType: "status-badge",
    cellProps: { options: contractStatusOptions },
    width: 120,
    filterType: "select",
    filterOptions: contractStatusOptions.map((o) => ({ value: o.value, label: o.label })),
  },
];

export const contractSearchKeys: (keyof Contract)[] = ["id", "client", "property"];
