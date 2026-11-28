"use client";

/**
 * @file Design-system composite for tables: contracts DataGrid with search, quick filters and row actions
 *
 */

import { DataGrid } from "@/components/data-grid";
import { contractsData } from "@/features/design-system/tables/contracts";
import { useTranslation } from "@/lib/i18n/use-translation";
import { contractsConfig } from "./config";

export function TablesComposite() {
  const { t } = useTranslation();
  return (
    <DataGrid
      config={contractsConfig}
      data={contractsData}
      searchPlaceholder={t("grid.toolbar.searchPlaceholder")}
      exportName="ds-contracts"
      urlStateKey="ds-contracts"
    />
  );
}
