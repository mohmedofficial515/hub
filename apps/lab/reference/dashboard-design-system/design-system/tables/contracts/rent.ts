/**
 * @file Rent contracts table schema: status options, columns and search keys
 * @description Schemas only; rent contract data lives in @/lib/mock/contracts.
 *
 */

import type { ColumnSchema, StatusOption } from "@/components/data-grid";
import type { RentContract } from "@/lib/mock/contracts";

export const rentContractStatusOptions: StatusOption[] = [
  { value: "active", label: "contracts.rent.status.active", tone: "success" },
  { value: "pending", label: "contracts.rent.status.pending", tone: "warning" },
  { value: "expired", label: "contracts.rent.status.expired", tone: "destructive" },
];

export const rentContractColumns: ColumnSchema<RentContract>[] = [
  {
    id: "id",
    accessorKey: "id",
    header: "grid.tables.rentContract.id",
    cellType: "copy",
    width: 140,
    filterType: "text",
  },
  {
    id: "client",
    accessorKey: "client",
    header: "grid.tables.rentContract.client",
    cellType: "text",
    width: 160,
    filterType: "text",
  },
  {
    id: "property",
    accessorKey: "property",
    header: "grid.tables.rentContract.property",
    cellType: "text",
    width: 160,
    filterType: "text",
  },
  {
    id: "annualRent",
    accessorKey: "annualRent",
    header: "grid.tables.rentContract.annualRent",
    cellType: "currency",
    cellProps: { currency: "SAR" },
    width: 150,
    align: "end",
    filterType: "number",
  },
  {
    id: "startDate",
    accessorKey: "startDate",
    header: "grid.tables.rentContract.startDate",
    cellType: "date",
    width: 150,
    filterType: "date-range",
  },
  {
    id: "endDate",
    accessorKey: "endDate",
    header: "grid.tables.rentContract.endDate",
    cellType: "date",
    width: 150,
    filterType: "date-range",
  },
  {
    id: "status",
    accessorKey: "status",
    header: "grid.tables.rentContract.status",
    cellType: "status-badge",
    cellProps: { options: rentContractStatusOptions },
    width: 120,
    filterType: "select",
    filterOptions: rentContractStatusOptions.map((o) => ({ value: o.value, label: o.label })),
  },
];

export const rentContractSearchKeys: (keyof RentContract)[] = ["id", "client", "property"];
