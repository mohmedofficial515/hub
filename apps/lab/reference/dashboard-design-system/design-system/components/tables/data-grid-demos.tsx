"use client";

/**
 * @file Design-system demo: full-featured clients DataGrid and a leads grid with quick filters
 *
 */

import { DataGrid } from "@/components/data-grid";
import { clientsData } from "@/lib/mock/clients";
import { leadsData } from "@/lib/mock/leads";
import { useTranslation } from "@/lib/i18n/use-translation";
import { clientsConfig, leadsConfig } from "./config";

export function FullGridDemo() {
  const { t } = useTranslation();
  return (
    <DataGrid
      config={clientsConfig}
      data={clientsData}
      searchPlaceholder={t("grid.toolbar.searchPlaceholder")}
      exportName="ds-clients"
      urlStateKey="ds-clients"
    />
  );
}

export function LeadsGridDemo() {
  const { t } = useTranslation();
  return (
    <DataGrid
      config={leadsConfig}
      data={leadsData}
      searchPlaceholder={t("grid.toolbar.searchPlaceholder")}
      exportName="ds-leads"
      urlStateKey="ds-leads"
    />
  );
}
