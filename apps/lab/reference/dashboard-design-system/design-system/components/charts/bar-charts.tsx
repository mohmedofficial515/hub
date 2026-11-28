"use client";

/**
 * @file Design-system demo: BreakdownBars by age and gender, and a VerticalBarsChart of activity
 *
 */

import * as React from "react";
import { formatCount } from "@/lib/money";
import { useTranslation } from "@/lib/i18n/use-translation";
import {
  BreakdownBars,
  type BreakdownRow,
  type BreakdownSeries,
  CHART_PALETTE,
  VerticalBarsChart,
  type VerticalBarsDatum,
  type VerticalBarsRange,
} from "@/components/analytics";

export function BarChartDemo() {
  const { t } = useTranslation();
  const ageGenderSeries: BreakdownSeries[] = [
    { key: "male", label: t("dsChartsDemos.male"), color: CHART_PALETTE.primary },
    { key: "female", label: t("dsChartsDemos.female"), color: CHART_PALETTE.violet },
  ];

  const ageGenderData: BreakdownRow[] = [
    { label: "18-24", values: { male: 620, female: 430 } },
    { label: "25-34", values: { male: 2480, female: 1560 } },
    { label: "35-44", values: { male: 1980, female: 2860 } },
    { label: "45-64", values: { male: 3480, female: 4578 } },
    { label: "65+", values: { male: 6120, female: 4560 } },
  ];

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
      <BreakdownBars
        eyebrow={t("dsChartsDemos.stats")}
        title={t("dsChartsDemos.ageGenderTitle")}
        totalLabel={t("dsChartsDemos.total")}
        series={ageGenderSeries}
        data={ageGenderData}
      />
    </div>
  );
}

export function VerticalBarsDemo() {
  const { t } = useTranslation();
  const ONLINE_USERS_RANGES: VerticalBarsRange[] = [
    { key: "quarter", label: t("dsChartsDemos.rangeQuarter") },
    { key: "semester", label: t("dsChartsDemos.rangeSemester") },
    { key: "annual", label: t("dsChartsDemos.periodAnnual") },
  ];

  const ONLINE_USERS_DATA: Record<string, VerticalBarsDatum[]> = {
    quarter: [
      { label: t("dsChartsDemos.jan"), value: 540 },
      { label: t("dsChartsDemos.feb"), value: 1850 },
      { label: t("dsChartsDemos.mar"), value: 2650 },
    ],
    semester: [
      { label: t("dsChartsDemos.jan"), value: 540 },
      { label: t("dsChartsDemos.feb"), value: 1850 },
      { label: t("dsChartsDemos.mar"), value: 2650 },
      { label: t("dsChartsDemos.apr"), value: 560 },
      { label: t("dsChartsDemos.may"), value: 1720 },
      { label: t("dsChartsDemos.jun"), value: 2680 },
    ],
    annual: [
      { label: t("dsChartsDemos.jan"), value: 540 },
      { label: t("dsChartsDemos.feb"), value: 1850 },
      { label: t("dsChartsDemos.mar"), value: 2650 },
      { label: t("dsChartsDemos.apr"), value: 560 },
      { label: t("dsChartsDemos.may"), value: 1720 },
      { label: t("dsChartsDemos.jun"), value: 2680 },
      { label: t("dsChartsDemos.jul"), value: 1320 },
      { label: t("dsChartsDemos.aug"), value: 720 },
      { label: t("dsChartsDemos.sep"), value: 1880 },
      { label: t("dsChartsDemos.oct"), value: 560 },
      { label: t("dsChartsDemos.nov"), value: 1860 },
      { label: t("dsChartsDemos.dec"), value: 2700 },
    ],
  };

  return (
    <VerticalBarsChart
      eyebrow={t("dsChartsDemos.activity")}
      title={t("dsChartsDemos.onlineUsers")}
      ranges={ONLINE_USERS_RANGES}
      dataByRange={ONLINE_USERS_DATA}
      defaultRange="annual"
      valueFormatter={(v) => formatCount(v, 1_000)}
    />
  );
}
