/**
 * @file Sale contracts table schema: status options, columns and search keys
 * @description Schemas only; sale contract data lives in @/lib/mock/contracts.
 *
 */

import type { ColumnSchema, StatusOption } from "@/components/data-grid";
import type { SaleContract } from "@/lib/mock/contracts";

export const saleContractStatusOptions: StatusOption[] = [
  { value: "active", label: "contracts.sale.status.active", tone: "success" },
  { value: "pending", label: "contracts.sale.status.pending", tone: "warning" },
  { value: "completed", label: "contracts.sale.status.completed", tone: "info" },
  { value: "cancelled", label: "contracts.sale.status.cancelled", tone: "destructive" },
];

export const saleContractColumns: ColumnSchema<SaleContract>[] = [
  {
    id: "id",
    accessorKey: "id",
    header: "grid.tables.saleContract.id",
    cellType: "copy",
    width: 140,
    filterType: "text",
  },
  {
    id: "client",
    accessorKey: "client",
    header: "grid.tables.saleContract.client",
    cellType: "text",
    width: 160,
    filterType: "text",
  },
  {
    id: "property",
    accessorKey: "property",
    header: "grid.tables.saleContract.property",
    cellType: "text",
    width: 160,
    filterType: "text",
  },
  {
    id: "amount",
    accessorKey: "amount",
    header: "grid.tables.saleContract.amount",
    cellType: "currency",
    cellProps: { currency: "SAR" },
    width: 150,
    align: "end",
    filterType: "number",
  },
  {
    id: "date",
    accessorKey: "date",
    header: "grid.tables.saleContract.date",
    cellType: "date",
    width: 150,
    filterType: "date-range",
  },
  {
    id: "status",
    accessorKey: "status",
    header: "grid.tables.saleContract.status",
    cellType: "status-badge",
    cellProps: { options: saleContractStatusOptions },
    width: 130,
    filterType: "select",
    filterOptions: saleContractStatusOptions.map((o) => ({ value: o.value, label: o.label })),
  },
];

export const saleContractSearchKeys: (keyof SaleContract)[] = ["id", "client", "property"];
