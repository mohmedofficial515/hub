"use client";

/**
 * @file Design-system demo: compact contracts DataGrid embedded inside a dashboard panel
 *
 */

import { DataGrid } from "@/components/data-grid";
import { contractsData } from "@/features/design-system/tables/contracts";
import { useTranslation } from "@/lib/i18n/use-translation";
import { embeddedConfig } from "./config";

export function EmbeddedGridDemo() {
  const { t } = useTranslation();
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4">
      <p className="mb-3 text-13 font-bold">{t("dsTablesDemos.latestContracts")}</p>
      <DataGrid
        config={embeddedConfig}
        data={contractsData.slice(0, 5)}
        toolbar={false}
        pagination={false}
        frame="none"
      />
    </div>
  );
}
