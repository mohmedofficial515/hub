"use client";

/**
 * @file Design-system composite for charts: income composed chart beside a revenue source donut
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { IncomeChart } from "./income-chart";
import { SourcePie } from "./pie-charts";
import { CHART_PALETTE, ChartLegend } from "@/components/analytics";

export function ChartsComposite() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-border/70 bg-card p-4">
        <p className="mb-3 text-13 font-bold">{t("dsChartsDemos.incomeTitle")}</p>
        <IncomeChart />
        <ChartLegend
          className="mt-3"
          items={[
            { label: t("dsChartsDemos.revenue"), color: CHART_PALETTE.primary },
            { label: t("dsChartsDemos.expenses"), color: CHART_PALETTE.slate },
            { label: t("dsChartsDemos.profit"), color: CHART_PALETTE.violet },
          ]}
        />
      </div>
      <div className="rounded-2xl border border-border/70 bg-card p-4">
        <p className="mb-3 text-13 font-bold">{t("dsChartsDemos.sourceDistribution")}</p>
        <SourcePie />
      </div>
    </div>
  );
}
