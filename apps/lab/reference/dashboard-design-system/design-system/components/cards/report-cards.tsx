"use client";

/**
 * @file Design-system demo: ReportToolbar on its own and inside a rich report header with KPIs
 *
 */

import * as React from "react";
import { useTranslation } from "@/lib/i18n/use-translation";
import { toast } from "sonner";
import { ReportToolbar } from "@/components/analytics";

export function ReportToolbarDemo() {
  const { t } = useTranslation();
  const REPORT_PERIODS = [
    { value: "month", label: t("dsCardsDemos.reportToolbar.thisMonth") },
    { value: "quarter", label: t("dsCardsDemos.reportToolbar.thisQuarter") },
    { value: "year", label: t("dsCardsDemos.reportToolbar.thisYear") },
  ] as const;
  const [period, setPeriod] = React.useState("quarter");
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-4">
      <div>
        <p className="text-13 font-bold">{t("dsCardsDemos.reportToolbar.financialReport")}</p>
        <p className="text-11 text-muted-foreground">
          {t("dsCardsDemos.reportToolbar.selectedPeriod")}:{" "}
          {REPORT_PERIODS.find((p) => p.value === period)?.label}
        </p>
      </div>
      <ReportToolbar
        periods={REPORT_PERIODS}
        period={period}
        onPeriodChange={setPeriod}
        onExportCsv={() => toast.success(t("dsCardsDemos.reportToolbar.csvExported"))}
      />
    </div>
  );
}

export function ReportToolbarRichHeaderDemo() {
  const { t } = useTranslation();
  const REPORT_PERIODS = [
    { value: "month", label: t("dsCardsDemos.reportToolbar.thisMonth") },
    { value: "quarter", label: t("dsCardsDemos.reportToolbar.thisQuarter") },
    { value: "year", label: t("dsCardsDemos.reportToolbar.thisYear") },
  ] as const;
  const [period, setPeriod] = React.useState("quarter");
  const periodLabel = REPORT_PERIODS.find((p) => p.value === period)?.label ?? "";
  return (
    <div className="space-y-4">
      {/* Report header */}
      <div className="rounded-2xl border border-border/70 bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-15 font-bold text-foreground">
              {t("dsCardsDemos.reportToolbar.financialPerformanceReport")}
            </h3>
            <p className="mt-0.5 text-12 text-muted-foreground">
              {t("dsCardsDemos.reportToolbar.reportSummary")} {periodLabel}
            </p>
          </div>
          <ReportToolbar
            periods={REPORT_PERIODS}
            period={period}
            onPeriodChange={setPeriod}
            onExportCsv={() => toast.success(t("dsCardsDemos.reportToolbar.exported"))}
          />
        </div>
        {/* Quick KPIs inside the header */}
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/50 pt-4 md:grid-cols-4">
          {[
            {
              label: t("dsCardsDemos.composite.totalRevenueTitle"),
              value: t("dsCardsDemos.reportToolbar.sar1"),
            },
            {
              label: t("dsCardsDemos.reportToolbar.netProfit"),
              value: t("dsCardsDemos.reportToolbar.sar2"),
            },
            {
              label: t("dsCardsDemos.reportToolbar.dealsCount"),
              value: t("dsCardsDemos.reportToolbar.dealsValue"),
            },
            {
              label: t("dsCardsDemos.composite.avgDealValueTitle"),
              value: t("dsCardsDemos.reportToolbar.sar3"),
            },
          ].map((k) => (
            <div key={k.label}>
              <p className="text-11 text-muted-foreground">{k.label}</p>
              <p className="text-13 font-bold tabular-nums text-foreground">{k.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
