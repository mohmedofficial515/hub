/**
 * @file Clients table schema: Client type, status and segment options, columns and search keys
 * @description Covers every DataGrid cell type in the cell registry. Client rows (clientsData) live
 * in src/lib/mock/clients.ts, since API-like entities do not stay in table config.
 *
 */

import { createElement as h } from "react";
import type { ColumnSchema, StatusOption } from "@/components/data-grid";
import { cn } from "@/lib/utils";

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  contracts: number;
  status: "active" | "inactive" | "pending";
  joinDate: string;
  birthDate: string;
  lastUpdate: string;
  // Extra fields that exercise every cell type
  avatar: string;
  nationalId: string;
  balance: number;
  loyaltyPoints: number;
  profileCompletion: number;
  rating: number;
  vip: boolean;
  interests: string[];
  lastLogin: string;
  website: { href: string; text: string };
  segment: "vip" | "regular" | "new" | "at_risk";
  properties: number;
  region: string;
  growth: number;
  contractValue: number;
  riskLevel: "low" | "medium" | "high";
  /** Broker or branch the client is assigned to; set through bulk assignment. */
  assignedBroker?: string;
}

export const clientStatusOptions: StatusOption[] = [
  { value: "active", label: "common.status.active", tone: "success" },
  { value: "inactive", label: "common.status.inactive", tone: "secondary" },
  { value: "pending", label: "common.status.pending", tone: "warning" },
];

// Segments use a different tone set from activity status, to exercise status-badge reuse.
export const clientSegmentOptions: StatusOption[] = [
  { value: "vip", label: "clients.segmentOptions.vip", tone: "info" },
  { value: "regular", label: "clients.segmentOptions.regular", tone: "secondary" },
  { value: "new", label: "clients.segmentOptions.new", tone: "success" },
  { value: "at_risk", label: "clients.segmentOptions.at_risk", tone: "destructive" },
];

const cityOptions = [
  { value: "الرياض", label: "common.cities.الرياض" },
  { value: "جدة", label: "common.cities.جدة" },
  { value: "الدمام", label: "common.cities.الدمام" },
  { value: "المدينة", label: "common.cities.المدينة" },
  { value: "مكة", label: "common.cities.مكة" },
];

const regionOptions = [
  { value: "نجد", label: "clients.regions.نجد" },
  { value: "الحجاز", label: "clients.regions.الحجاز" },
  { value: "الشرقية", label: "clients.regions.الشرقية" },
  { value: "الجنوب", label: "clients.regions.الجنوب" },
  { value: "الشمال", label: "clients.regions.الشمال" },
];

const riskOptions = [
  { value: "low", label: "common.performance.low" },
  { value: "medium", label: "common.performance.medium" },
  { value: "high", label: "common.performance.high" },
];

const RISK_META: Record<Client["riskLevel"], { label: string; dot: string; text: string }> = {
  low: { label: "common.performance.low", dot: "bg-success", text: "text-success-soft-foreground" },
  medium: { label: "common.performance.medium", dot: "bg-warning", text: "text-warning-strong" },
  high: {
    label: "common.performance.high",
    dot: "bg-destructive",
    text: "text-destructive-soft-foreground",
  },
};

export const clientColumns: ColumnSchema<Client>[] = [
  {
    id: "name",
    accessorKey: "name",
    header: "grid.tables.client.name",
    cellType: "user-info",
    cellProps: { subKey: "id", avatarKey: "avatar" },
    width: 220,
    filterType: "text",
  },
  {
    id: "avatar",
    accessorKey: "avatar",
    header: "grid.tables.client.avatar",
    cellType: "image-thumbnail",
    cellProps: { shape: "rounded", size: 36 },
    width: 90,
    align: "center",
    enableSorting: false,
  },
  {
    id: "nationalId",
    accessorKey: "nationalId",
    header: "grid.tables.client.nationalId",
    cellType: "copy",
    width: 170,
    filterType: "text",
  },
  {
    id: "phone",
    accessorKey: "phone",
    header: "grid.tables.client.phone",
    cellType: "phone",
    width: 150,
    filterType: "text",
  },
  {
    id: "email",
    accessorKey: "email",
    header: "grid.tables.client.email",
    cellType: "email",
    width: 200,
    filterType: "text",
  },
  {
    id: "website",
    accessorKey: "website",
    header: "grid.tables.client.website",
    cellType: "link",
    width: 160,
    enableSorting: false,
  },
  {
    id: "city",
    accessorKey: "city",
    header: "grid.tables.client.city",
    cellType: "location",
    cellProps: { locationType: "city" },
    width: 150,
    filterType: "select",
    filterOptions: cityOptions,
  },
  {
    id: "region",
    accessorKey: "region",
    header: "grid.tables.client.region",
    cellType: "location",
    cellProps: { locationType: "region" },
    width: 150,
    filterType: "select",
    filterOptions: regionOptions,
  },
  {
    id: "status",
    accessorKey: "status",
    header: "grid.tables.client.status",
    cellType: "status-badge",
    cellProps: { options: clientStatusOptions },
    width: 120,
    filterType: "select",
    filterOptions: clientStatusOptions.map((o) => ({ value: o.value, label: o.label })),
  },
  {
    id: "segment",
    accessorKey: "segment",
    header: "grid.tables.client.segment",
    cellType: "status-badge",
    cellProps: { options: clientSegmentOptions },
    width: 130,
    filterType: "select",
    filterOptions: clientSegmentOptions.map((o) => ({ value: o.value, label: o.label })),
  },
  {
    id: "riskLevel",
    accessorKey: "riskLevel",
    header: "grid.tables.client.riskLevel",
    cellType: "custom",
    render: (r, t) => {
      const m = RISK_META[r.riskLevel];
      return h(
        "span",
        { className: cn("inline-flex items-center gap-1.5 text-12 font-medium", m.text) },
        h("span", { className: cn("size-2 rounded-full", m.dot) }),
        t(m.label),
      );
    },
    width: 120,
    filterType: "select",
    filterOptions: riskOptions,
  },
  {
    id: "vip",
    accessorKey: "vip",
    header: "grid.tables.client.vip",
    cellType: "boolean",
    width: 110,
    align: "center",
    filterType: "boolean",
  },
  {
    id: "interests",
    accessorKey: "interests",
    header: "grid.tables.client.interests",
    cellType: "tag-list",
    cellProps: { maxVisible: 3, tone: "info" },
    width: 200,
    enableSorting: false,
  },
  {
    id: "contracts",
    accessorKey: "contracts",
    header: "grid.tables.client.contracts",
    cellType: "count-badge",
    cellProps: { suffix: "common.units.contract" },
    width: 110,
    align: "center",
    filterType: "number",
  },
  {
    id: "properties",
    accessorKey: "properties",
    header: "grid.tables.client.properties",
    cellType: "count-badge",
    cellProps: { suffix: "common.units.property" },
    width: 120,
    align: "center",
    filterType: "number",
  },
  {
    id: "rating",
    accessorKey: "rating",
    header: "grid.tables.client.rating",
    cellType: "rating",
    cellProps: { max: 5 },
    width: 150,
    filterType: "number",
  },
  {
    id: "profileCompletion",
    accessorKey: "profileCompletion",
    header: "grid.tables.client.profileCompletion",
    cellType: "progress-bar",
    width: 170,
    filterType: "number",
  },
  {
    id: "loyaltyPoints",
    accessorKey: "loyaltyPoints",
    header: "grid.tables.client.loyaltyPoints",
    cellType: "number",
    cellProps: { suffix: "common.units.point" },
    width: 130,
    filterType: "number",
  },
  {
    id: "growth",
    accessorKey: "growth",
    header: "grid.tables.client.growth",
    cellType: "number",
    cellProps: { suffix: "%", decimals: 1 },
    width: 110,
    filterType: "number",
  },
  {
    id: "balance",
    accessorKey: "balance",
    header: "grid.tables.client.balance",
    cellType: "currency",
    cellProps: { currency: "SAR" },
    width: 140,
    filterType: "number",
  },
  {
    id: "contractValue",
    accessorKey: "contractValue",
    header: "grid.tables.client.contractValue",
    cellType: "currency",
    cellProps: { currency: "SAR" },
    width: 150,
    filterType: "number",
  },
  {
    id: "joinDate",
    accessorKey: "joinDate",
    header: "grid.tables.client.joinDate",
    cellType: "date",
    width: 150,
    filterType: "date-range",
  },
  {
    id: "birthDate",
    accessorKey: "birthDate",
    header: "grid.tables.client.birthDate",
    cellType: "date",
    width: 150,
    filterType: "date-range",
  },
  {
    id: "lastLogin",
    accessorKey: "lastLogin",
    header: "grid.tables.client.lastLogin",
    cellType: "datetime",
    width: 170,
    filterType: "date-range",
  },
  {
    id: "lastUpdate",
    accessorKey: "lastUpdate",
    header: "grid.tables.client.lastUpdate",
    cellType: "date",
    width: 150,
    filterType: "date-range",
  },
];

export const clientSearchKeys: (keyof Client)[] = ["name", "phone", "email", "id"];
