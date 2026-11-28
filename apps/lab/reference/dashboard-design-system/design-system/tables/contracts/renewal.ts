/**
 * @file Renewal contracts table schema: status options, custom cells, columns and search keys
 *
 */

import * as React from "react";
import { cn } from "@/lib/utils";
import type { ColumnSchema, StatusOption } from "@/components/data-grid";
import type { RenewalContract } from "@/lib/mock/contracts";

export const renewalStatusOptions: StatusOption[] = [
  { value: "renewing", label: "contracts.renewals.status.renewing", tone: "success" },
  { value: "pending", label: "contracts.renewals.status.pending", tone: "warning" },
  { value: "expiring", label: "contracts.renewals.status.expiring", tone: "destructive" },
  { value: "renewed", label: "contracts.renewals.status.renewed", tone: "info" },
  { value: "cancelled", label: "contracts.renewals.status.cancelled", tone: "destructive" },
];

const paymentMethodOptions = [
  { value: "monthly", label: "contracts.common.paymentMethods.monthly" },
  { value: "quarterly", label: "contracts.common.paymentMethods.quarterly" },
  { value: "semi", label: "contracts.common.paymentMethods.semi" },
  { value: "annual", label: "contracts.common.paymentMethods.annual" },
];

const propertyTypeOptions = [
  { value: "residential", label: "contracts.renewals.propertyTypes.residential" },
  { value: "commercial", label: "contracts.renewals.propertyTypes.commercial" },
  { value: "office", label: "contracts.renewals.propertyTypes.office" },
  { value: "industrial", label: "contracts.renewals.propertyTypes.industrial" },
  { value: "retail", label: "contracts.renewals.propertyTypes.retail" },
];

/** Days-left badge, coloured by how close the contract is to expiry. */
function renderDaysLeft(
  row: RenewalContract,
  t: (key: string, vars?: Record<string, string | number>) => string,
): React.ReactNode {
  const d = row.daysLeft;
  return React.createElement(
    "span",
    {
      className: cn(
        "rounded-full px-2 py-0.5 text-11 font-bold tabular-nums",
        d <= 7
          ? "bg-destructive/10 text-destructive"
          : d <= 30
            ? "bg-warning/10 text-warning-soft-foreground"
            : d <= 60
              ? "bg-accent-teal/10 text-accent-teal-on-soft"
              : "bg-success/10 text-success-soft-foreground",
      ),
    },
    t("contracts.renewal.daysLeft", { n: d }),
  );
}

function renderRentIncrease(row: RenewalContract): React.ReactNode {
  const pct = row.rentIncreasePercent;
  return React.createElement(
    "span",
    {
      className: cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-11 font-semibold tabular-nums",
        pct === 0
          ? "bg-muted text-muted-foreground"
          : pct <= 5
            ? "bg-success/10 text-success-soft-foreground"
            : "bg-warning/10 text-warning-soft-foreground",
      ),
    },
    `${pct > 0 ? "+" : ""}${pct.toLocaleString("en-US")}%`,
  );
}

function renderPaymentMethod(
  row: RenewalContract,
  t: (key: string, vars?: Record<string, string | number>) => string,
): React.ReactNode {
  const colorMap: Record<string, string> = {
    monthly: "bg-accent-blue/10 text-accent-blue-on-soft",
    quarterly: "bg-accent-violet/10 text-accent-violet-on-soft",
    semi: "bg-accent-cyan/10 text-accent-cyan-on-soft",
    annual: "bg-accent-emerald/10 text-accent-emerald-on-soft",
  };
  return React.createElement(
    "span",
    {
      className: cn(
        "rounded-full px-2 py-0.5 text-11 font-medium",
        colorMap[row.paymentMethod] ?? "bg-muted text-muted-foreground",
      ),
    },
    t(`contracts.common.paymentMethods.${row.paymentMethod}`),
  );
}

function renderPropertyType(
  row: RenewalContract,
  t: (key: string, vars?: Record<string, string | number>) => string,
): React.ReactNode {
  const colorMap: Record<string, string> = {
    residential: "bg-accent-cyan/10 text-accent-cyan-on-soft",
    commercial: "bg-accent-amber/10 text-accent-amber-on-soft",
    office: "bg-accent-violet/10 text-accent-violet-on-soft",
    industrial: "bg-muted-foreground/10 text-muted-foreground",
    retail: "bg-accent-rose/10 text-accent-rose-on-soft",
  };
  return React.createElement(
    "span",
    {
      className: cn(
        "rounded-full px-2 py-0.5 text-11 font-medium",
        colorMap[row.propertyType] ?? "bg-muted text-muted-foreground",
      ),
    },
    t(`contracts.renewals.propertyTypes.${row.propertyType}`),
  );
}

export const renewalColumns: ColumnSchema<RenewalContract>[] = [
  {
    id: "id",
    accessorKey: "id",
    header: "grid.tables.renewal.id",
    cellType: "copy",
    width: 148,
    filterType: "text",
  },
  {
    id: "client",
    accessorKey: "client",
    header: "grid.tables.renewal.client",
    cellType: "user-info",
    cellProps: { subKey: "clientPhone" },
    width: 180,
    filterType: "text",
  },
  {
    id: "property",
    accessorKey: "property",
    header: "grid.tables.renewal.property",
    cellType: "text",
    width: 155,
    filterType: "text",
  },
  {
    id: "propertyType",
    accessorKey: "propertyType",
    header: "grid.tables.renewal.propertyType",
    cellType: "custom",
    render: renderPropertyType,
    width: 100,
    align: "center",
    filterType: "select",
    filterOptions: propertyTypeOptions,
  },
  {
    id: "annualRent",
    accessorKey: "annualRent",
    header: "grid.tables.renewal.annualRent",
    cellType: "currency",
    cellProps: { currency: "SAR" },
    width: 145,
    align: "end",
    filterType: "number",
  },
  {
    id: "newAnnualRent",
    accessorKey: "newAnnualRent",
    header: "grid.tables.renewal.newAnnualRent",
    cellType: "currency",
    cellProps: { currency: "SAR" },
    width: 145,
    align: "end",
    filterType: "number",
  },
  {
    id: "rentIncreasePercent",
    accessorKey: "rentIncreasePercent",
    header: "grid.tables.renewal.rentIncreasePercent",
    cellType: "custom",
    render: renderRentIncrease,
    width: 90,
    align: "center",
    filterType: "number",
  },
  {
    id: "paymentMethod",
    accessorKey: "paymentMethod",
    header: "grid.tables.renewal.paymentMethod",
    cellType: "custom",
    render: renderPaymentMethod,
    width: 110,
    align: "center",
    filterType: "select",
    filterOptions: paymentMethodOptions,
  },
  {
    id: "assignedAgent",
    accessorKey: "assignedAgent",
    header: "grid.tables.renewal.assignedAgent",
    cellType: "user-info",
    width: 190,
    filterType: "text",
  },
  {
    id: "endDate",
    accessorKey: "endDate",
    header: "grid.tables.renewal.endDate",
    cellType: "date",
    width: 148,
    filterType: "date-range",
  },
  {
    id: "daysLeft",
    accessorKey: "daysLeft",
    header: "grid.tables.renewal.daysLeft",
    cellType: "custom",
    render: renderDaysLeft,
    width: 100,
    align: "center",
    filterType: "number",
  },
  {
    id: "notificationSent",
    accessorKey: "notificationSent",
    header: "grid.tables.renewal.notificationSent",
    cellType: "boolean",
    width: 80,
    align: "center",
    filterType: "select",
    filterOptions: [
      { value: "true", label: "form.yes" },
      { value: "false", label: "form.no" },
    ],
  },
  {
    id: "status",
    accessorKey: "status",
    header: "grid.tables.renewal.status",
    cellType: "status-badge",
    cellProps: { options: renewalStatusOptions },
    width: 148,
    filterType: "select",
    filterOptions: renewalStatusOptions.map((o) => ({ value: o.value, label: o.label })),
  },
];

export const renewalSearchKeys: (keyof RenewalContract)[] = [
  "id",
  "client",
  "property",
  "assignedAgent",
  "city",
];
