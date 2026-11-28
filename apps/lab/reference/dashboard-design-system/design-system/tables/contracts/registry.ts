/**
 * @file Unified contract registry schema (brokerage, management, booking) for the DataGrid list
 * @description Renders ContractRecord rows on the brokerage and management pages.
 *
 */

import * as React from "react";
import type { ColumnSchema } from "@/components/data-grid";
import type { ContractRecord } from "@/lib/mock/contracts-registry";
import { registryStatusOptions, paymentMethodLabels } from "@/lib/mock/contracts-registry";

/** Counterparty (owner or client): the second entry in `parties`, falling back to the first. */
function renderCounterparty(row: ContractRecord): React.ReactNode {
  const p = row.parties[1] ?? row.parties[0];
  return React.createElement(
    "div",
    { className: "flex flex-col" },
    React.createElement(
      "span",
      { className: "text-13 font-medium text-foreground" },
      p?.name ?? "—",
    ),
    React.createElement("span", { className: "text-11 text-muted-foreground" }, p?.phone ?? ""),
  );
}

function renderCommission(row: ContractRecord): React.ReactNode {
  if (typeof row.commissionRate !== "number")
    return React.createElement("span", { className: "text-muted-foreground" }, "—");
  return React.createElement(
    "span",
    {
      className:
        "inline-flex items-center rounded-full bg-accent-violet/10 px-2 py-0.5 text-11 font-semibold tabular-nums text-accent-violet-on-soft",
    },
    `${row.commissionRate.toLocaleString("en-US")}%`,
  );
}

function renderRegistryPayment(row: ContractRecord): React.ReactNode {
  return React.createElement(
    "span",
    {
      className: "rounded-full bg-muted px-2 py-0.5 text-11 font-medium text-muted-foreground",
    },
    paymentMethodLabels[row.paymentMethod],
  );
}

export const registryListColumns: ColumnSchema<ContractRecord>[] = [
  {
    id: "id",
    accessorKey: "id",
    header: "grid.tables.registryList.id",
    cellType: "copy",
    width: 150,
    filterType: "text",
  },
  {
    id: "property",
    accessorKey: "property",
    header: "grid.tables.registryList.property",
    cellType: "text",
    width: 190,
    filterType: "text",
  },
  {
    id: "counterparty",
    accessorKey: "id",
    header: "grid.tables.registryList.counterparty",
    cellType: "custom",
    render: renderCounterparty,
    width: 180,
    filterType: "text",
  },
  {
    id: "city",
    accessorKey: "city",
    header: "grid.tables.registryList.city",
    cellType: "text",
    width: 110,
    filterType: "text",
  },
  {
    id: "value",
    accessorKey: "value",
    header: "grid.tables.registryList.value",
    cellType: "currency",
    cellProps: { currency: "SAR" },
    width: 150,
    align: "end",
    filterType: "number",
  },
  {
    id: "commissionRate",
    accessorKey: "commissionRate",
    header: "grid.tables.registryList.commissionRate",
    cellType: "custom",
    render: renderCommission,
    width: 120,
    align: "center",
    filterType: "number",
  },
  {
    id: "paymentMethod",
    accessorKey: "paymentMethod",
    header: "grid.tables.registryList.paymentMethod",
    cellType: "custom",
    render: renderRegistryPayment,
    width: 110,
    align: "center",
  },
  {
    id: "startDate",
    accessorKey: "startDate",
    header: "grid.tables.registryList.startDate",
    cellType: "date",
    width: 140,
    filterType: "date-range",
  },
  {
    id: "endDate",
    accessorKey: "endDate",
    header: "grid.tables.registryList.endDate",
    cellType: "date",
    width: 140,
    filterType: "date-range",
  },
  {
    id: "assignedAgent",
    accessorKey: "assignedAgent",
    header: "grid.tables.registryList.assignedAgent",
    cellType: "user-info",
    width: 160,
    filterType: "text",
  },
  {
    id: "status",
    accessorKey: "status",
    header: "grid.tables.registryList.status",
    cellType: "status-badge",
    cellProps: { options: registryStatusOptions },
    width: 130,
    filterType: "select",
    filterOptions: registryStatusOptions.map((o) => ({ value: o.value, label: o.label })),
  },
];

export const registrySearchKeys: (keyof ContractRecord)[] = [
  "id",
  "property",
  "title",
  "assignedAgent",
  "city",
];
