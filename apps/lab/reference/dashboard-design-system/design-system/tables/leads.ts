/**
 * @file Leads table schema: Lead type, stage options, columns, search keys and quick filters
 *
 */

import type { ColumnSchema, StatusOption, QuickFilter } from "@/components/data-grid";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  source: string;
  interest: string;
  stage: "new" | "contacted" | "qualified" | "negotiation" | "won" | "lost";
  broker: string;
}

export const leadStageOptions: StatusOption[] = [
  { value: "new", label: "clients.leads.stageOptions.new", tone: "info" },
  { value: "contacted", label: "clients.leads.stageOptions.contacted", tone: "default" },
  { value: "qualified", label: "clients.leads.stageOptions.qualified", tone: "success" },
  { value: "negotiation", label: "clients.leads.stageOptions.negotiation", tone: "warning" },
  { value: "won", label: "clients.leads.stageOptions.won", tone: "success" },
  { value: "lost", label: "clients.leads.stageOptions.lost", tone: "destructive" },
];

const sourceOptions = [
  { value: "إعلان جوجل", label: "clients.leads.sourceOptions.إعلان جوجل" },
  { value: "سناب شات", label: "clients.leads.sourceOptions.سناب شات" },
  { value: "إحالة عميل", label: "clients.leads.sourceOptions.إحالة عميل" },
  { value: "الموقع الإلكتروني", label: "clients.leads.sourceOptions.الموقع الإلكتروني" },
  { value: "معرض عقاري", label: "clients.leads.sourceOptions.معرض عقاري" },
  { value: "تواصل اجتماعي", label: "clients.leads.sourceOptions.تواصل اجتماعي" },
];

const brokerOptions = [
  { value: "محمد العتيبي", label: "محمد العتيبي" },
  { value: "خالد الدوسري", label: "خالد الدوسري" },
  { value: "سارة الحربي", label: "سارة الحربي" },
];

export const leadColumns: ColumnSchema<Lead>[] = [
  {
    id: "name",
    accessorKey: "name",
    header: "grid.tables.lead.name",
    cellType: "user-info",
    cellProps: { subKey: "id" },
    width: 220,
    filterType: "text",
  },
  {
    id: "phone",
    accessorKey: "phone",
    header: "grid.tables.lead.phone",
    cellType: "phone",
    width: 150,
    filterType: "text",
  },
  {
    id: "source",
    accessorKey: "source",
    header: "grid.tables.lead.source",
    cellType: "tag-list",
    width: 150,
    filterType: "select",
    filterOptions: sourceOptions,
  },
  {
    id: "interest",
    accessorKey: "interest",
    header: "grid.tables.lead.interest",
    cellType: "text",
    width: 210,
    filterType: "text",
  },
  {
    id: "stage",
    accessorKey: "stage",
    header: "grid.tables.lead.stage",
    cellType: "status-badge",
    cellProps: { options: leadStageOptions },
    width: 130,
    filterType: "select",
    filterOptions: leadStageOptions.map((o) => ({ value: o.value, label: o.label })),
  },
  {
    id: "broker",
    accessorKey: "broker",
    header: "grid.tables.lead.broker",
    cellType: "text",
    width: 160,
    filterType: "select",
    filterOptions: brokerOptions,
  },
];

export const leadSearchKeys: (keyof Lead)[] = ["name", "phone", "interest", "broker", "id"];

export const leadQuickFilters: QuickFilter = {
  columnId: "stage",
  label: "grid.tables.lead.stage",
  options: leadStageOptions.map((o) => ({ value: o.value, label: o.label, tone: o.tone })),
};
