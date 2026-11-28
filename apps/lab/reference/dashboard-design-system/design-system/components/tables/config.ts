/**
 * @file DataGrid configs for the table demos: contracts, clients, leads and an embedded grid
 *
 */

import { Eye } from "lucide-react";
import type { DataGridConfig } from "@/components/data-grid";
import {
  clientColumns,
  clientSearchKeys,
  clientStatusOptions,
  type Client,
} from "@/features/design-system/tables/clients";
import {
  contractColumns,
  contractSearchKeys,
  contractStatusOptions,
  type Contract,
} from "@/features/design-system/tables/contracts";
import {
  leadColumns,
  leadQuickFilters,
  leadSearchKeys,
  type Lead,
} from "@/features/design-system/tables/leads";

export const contractsConfig: DataGridConfig<Contract> = {
  id: "ds-contracts",
  columns: contractColumns,
  getRowId: (row) => row.id,
  searchKeys: contractSearchKeys,
  quickFilters: {
    columnId: "status",
    options: contractStatusOptions.map((o) => ({ value: o.value, label: o.label, tone: o.tone })),
  },
  enableRowSelection: true,
  rowActions: [
    { id: "view", label: "dsTablesDemos.viewAction", icon: Eye, inline: true, onClick: () => {} },
  ],
};

export const clientsConfig: DataGridConfig<Client> = {
  id: "ds-clients",
  columns: clientColumns,
  getRowId: (row) => row.id,
  searchKeys: clientSearchKeys,
  quickFilters: {
    columnId: "status",
    options: clientStatusOptions.map((o) => ({ value: o.value, label: o.label, tone: o.tone })),
  },
  enableRowSelection: true,
};

export const leadsConfig: DataGridConfig<Lead> = {
  id: "ds-leads",
  columns: leadColumns,
  getRowId: (row) => row.id,
  searchKeys: leadSearchKeys,
  quickFilters: leadQuickFilters,
};

// Embedded dashboard panel: no toolbar, pagination or card wrapper.
export const embeddedConfig: DataGridConfig<Contract> = {
  id: "ds-contracts-embedded",
  columns: contractColumns.slice(0, 5),
  getRowId: (row) => row.id,
};
