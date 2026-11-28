"use client";

/**
 * @file Design-system demo: SeriesReportChart in line, area and bar kinds plus custom sales reports
 *
 */

import * as React from "react";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import {
  AXIS_TICK,
  CHART_PALETTE,
  ChartFrame,
  ChartTip,
  SeriesReportChart,
  type SeriesReportKind,
  TrendPill,
} from "@/components/analytics";
import type { ChartConfig } from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { Amount, amountTick, amountTooltip } from "@/components/shared/amount";
import { useTranslation } from "@/lib/i18n/use-translation";

type SeriesKey = "properties" | "rentals" | "other";
type RangeKey = "7d" | "30d" | "12m";
interface ReportDatum {
  label: string;
  properties: number;
  rentals: number;
  other: number;
}

function SalesReport({ kind }: { kind: SeriesReportKind }) {
  const { t } = useTranslation();
  const REPORT_SERIES: { key: SeriesKey; label: string; color: string }[] = [
    { key: "properties", label: t("dsChartsDemos.propertySales"), color: CHART_PALETTE.primary },
    { key: "rentals", label: t("dsChartsDemos.rentalCommissions"), color: CHART_PALETTE.rose },
    { key: "other", label: t("dsChartsDemos.otherRevenues"), color: CHART_PALETTE.info },
  ];

  const REPORT_RANGES: { key: RangeKey; label: string }[] = [
    { key: "7d", label: t("dsChartsDemos.range7d") },
    { key: "30d", label: t("dsChartsDemos.range30d") },
    { key: "12m", label: t("dsChartsDemos.range12m") },
  ];

  const REPORT_DATA: Record<RangeKey, ReportDatum[]> = {
    "7d": [
      { label: t("dsChartsDemos.daySat"), properties: 42000, rentals: 28000, other: 15000 },
      { label: t("dsChartsDemos.daySun"), properties: 68000, rentals: 35000, other: 22000 },
      { label: t("dsChartsDemos.dayMon"), properties: 95000, rentals: 52000, other: 34000 },
      { label: t("dsChartsDemos.dayTue"), properties: 120000, rentals: 61000, other: 40000 },
      { label: t("dsChartsDemos.dayWed"), properties: 98000, rentals: 74000, other: 38000 },
      { label: t("dsChartsDemos.dayThu"), properties: 145000, rentals: 88000, other: 52000 },
      { label: t("dsChartsDemos.dayFri"), properties: 132000, rentals: 79000, other: 47000 },
    ],
    "30d": [
      { label: "01", properties: 210000, rentals: 130000, other: 74000 },
      { label: "05", properties: 285000, rentals: 168000, other: 96000 },
      { label: "10", properties: 342000, rentals: 205000, other: 118000 },
      { label: "15", properties: 298000, rentals: 240000, other: 132000 },
      { label: "20", properties: 415000, rentals: 262000, other: 148000 },
      { label: "25", properties: 468000, rentals: 228000, other: 160000 },
      { label: "30", properties: 512000, rentals: 295000, other: 176000 },
    ],
    "12m": [
      { label: t("dsChartsDemos.jan"), properties: 285000, rentals: 142000, other: 96000 },
      { label: t("dsChartsDemos.feb"), properties: 320000, rentals: 155000, other: 108000 },
      { label: t("dsChartsDemos.mar"), properties: 498000, rentals: 210000, other: 132000 },
      { label: t("dsChartsDemos.apr"), properties: 365000, rentals: 462000, other: 150000 },
      { label: t("dsChartsDemos.may"), properties: 410000, rentals: 388000, other: 118000 },
      { label: t("dsChartsDemos.jun"), properties: 385000, rentals: 402000, other: 168000 },
      { label: t("dsChartsDemos.jul"), properties: 442000, rentals: 285000, other: 142000 },
      { label: t("dsChartsDemos.aug"), properties: 268000, rentals: 192000, other: 96000 },
      { label: t("dsChartsDemos.sep"), properties: 425000, rentals: 245000, other: 175000 },
      { label: t("dsChartsDemos.oct"), properties: 490000, rentals: 398000, other: 292000 },
      { label: t("dsChartsDemos.nov"), properties: 312000, rentals: 512000, other: 205000 },
      { label: t("dsChartsDemos.dec"), properties: 148000, rentals: 285000, other: 132000 },
    ],
  };

  const reportConfig: ChartConfig = {
    properties: { label: t("dsChartsDemos.propertySales"), color: CHART_PALETTE.primary },
    rentals: { label: t("dsChartsDemos.rentalCommissions"), color: CHART_PALETTE.rose },
    other: { label: t("dsChartsDemos.otherRevenues"), color: CHART_PALETTE.info },
  };

  return (
    <SeriesReportChart
      kind={kind}
      eyebrow={t("dsChartsDemos.stats")}
      title={t("dsChartsDemos.salesReportTitle")}
      series={REPORT_SERIES}
      ranges={REPORT_RANGES}
      dataByRange={REPORT_DATA as unknown as Record<string, Record<string, string | number>[]>}
      defaultRange="12m"
      config={reportConfig}
      leftAxis={{ currency: "SAR" }}
    />
  );
}

export function SalesReportLinesDemo() {
  return <SalesReport kind="line" />;
}

export function SalesReportAreaKindDemo() {
  return <SalesReport kind="area" />;
}

export function SalesReportBarKindDemo() {
  return <SalesReport kind="bar" />;
}

type SalesRangeKey = "daily" | "weekly" | "annually";

export function SalesReportAreaDemo() {
  const { t } = useTranslation();
  const SALES_RANGES: { key: SalesRangeKey; label: string }[] = [
    { key: "daily", label: t("dsChartsDemos.periodDaily") },
    { key: "weekly", label: t("dsChartsDemos.periodWeekly") },
    { key: "annually", label: t("dsChartsDemos.periodAnnual") },
  ];

  const SALES_TREND: Record<SalesRangeKey, { label: string; value: number }[]> = {
    daily: [
      { label: t("dsChartsDemos.daySat"), value: 1850 },
      { label: t("dsChartsDemos.daySun"), value: 2400 },
      { label: t("dsChartsDemos.dayMon"), value: 2100 },
      { label: t("dsChartsDemos.dayTue"), value: 3200 },
      { label: t("dsChartsDemos.dayWed"), value: 2850 },
      { label: t("dsChartsDemos.dayThu"), value: 3600 },
      { label: t("dsChartsDemos.dayFri"), value: 3100 },
    ],
    weekly: [
      { label: t("dsChartsDemos.week1"), value: 2600 },
      { label: t("dsChartsDemos.week2"), value: 3100 },
      { label: t("dsChartsDemos.week3"), value: 2400 },
      { label: t("dsChartsDemos.week4"), value: 3400 },
      { label: t("dsChartsDemos.week5"), value: 3900 },
      { label: t("dsChartsDemos.week6"), value: 3200 },
    ],
    annually: [
      { label: t("dsChartsDemos.jan"), value: 2600 },
      { label: t("dsChartsDemos.feb"), value: 3100 },
      { label: t("dsChartsDemos.mar"), value: 2050 },
      { label: t("dsChartsDemos.apr"), value: 3050 },
      { label: t("dsChartsDemos.may"), value: 3900 },
      { label: t("dsChartsDemos.jun"), value: 3050 },
      { label: t("dsChartsDemos.jul"), value: 3150 },
      { label: t("dsChartsDemos.aug"), value: 3300 },
      { label: t("dsChartsDemos.sep"), value: 3200 },
      { label: t("dsChartsDemos.oct"), value: 2500 },
      { label: t("dsChartsDemos.nov"), value: 2200 },
      { label: t("dsChartsDemos.dec"), value: 3800 },
    ],
  };

  const salesConfig: ChartConfig = {
    value: { label: t("dsChartsDemos.salesTitle"), color: CHART_PALETTE.primary },
  };

  const [range, setRange] = React.useState<SalesRangeKey>("annually");
  const data = SALES_TREND[range];
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 border-b border-border/60 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p className="text-11 font-medium uppercase tracking-wide text-muted-foreground">
            {t("dsChartsDemos.sales2022")}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-2xl font-bold tracking-tight text-foreground">
              <Amount value={total} currency="SAR" context="kpi" />
            </span>
            <TrendPill direction="up" value="1.3%" subtitle={t("dsChartsDemos.vsLastYear")} />
          </div>
        </div>

        <div className="inline-flex items-center gap-1 self-start rounded-full bg-muted p-1">
          {SALES_RANGES.map((r) => {
            const active = r.key === range;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => setRange(r.key)}
                aria-pressed={active}
                className={cn(
                  "min-h-8 rounded-full px-3.5 py-1.5 text-xs font-semibold outline-none transition-colors duration-200 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      <div dir="ltr" className="pt-4">
        <ChartFrame config={salesConfig} height={300}>
          <AreaChart data={data} margin={{ top: 16, right: 8, left: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="sales-2022-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_PALETTE.primary} stopOpacity={0.32} />
                <stop offset="100%" stopColor={CHART_PALETTE.primary} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={AXIS_TICK} />
            <YAxis
              orientation="right"
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
              tickFormatter={amountTick("SAR")}
              width={40}
            />
            <Tooltip
              content={<ChartTip itemFormatter={amountTooltip("SAR")} />}
              cursor={{ stroke: CHART_PALETTE.primary, strokeWidth: 1.5, strokeDasharray: "4 4" }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={CHART_PALETTE.primary}
              strokeWidth={2.5}
              fill="url(#sales-2022-fill)"
              activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--card)" }}
            />
          </AreaChart>
        </ChartFrame>
      </div>
    </div>
  );
}

export function SalesReportBarsDemo() {
  const { t } = useTranslation();
  const REALTIME_DATA = [
    { label: "09:00", value: 210 },
    { label: "09:30", value: 228 },
    { label: "10:00", value: 240 },
    { label: "10:30", value: 232 },
    { label: "11:00", value: 258 },
    { label: "11:30", value: 246 },
    { label: "12:00", value: 272 },
    { label: "12:30", value: 305 },
    { label: "13:00", value: 340 },
    { label: "13:30", value: 420 },
    { label: "14:00", value: 470 },
    { label: "14:30", value: 574 },
    { label: "15:00", value: 512 },
    { label: "15:30", value: 448 },
    { label: "16:00", value: 402 },
    { label: "16:30", value: 360 },
    { label: "17:00", value: 336 },
    { label: "17:30", value: 300 },
    { label: "18:00", value: 274 },
  ];

  const realtimeConfig: ChartConfig = {
    value: { label: t("dsChartsDemos.customers"), color: CHART_PALETTE.primary },
  };

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-1 border-b border-border/60 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-0.5">
          <p className="text-11 font-medium uppercase tracking-wide text-muted-foreground">
            {t("dsChartsDemos.stats")}
          </p>
          <h4 className="text-lg font-bold tracking-tight text-foreground">
            {t("dsChartsDemos.realtimeCustomers")}
          </h4>
        </div>
        <div className="flex items-center gap-2 sm:flex-col sm:items-end sm:gap-0.5">
          <span className="text-2xl font-bold tracking-tight text-foreground">
            {(1027).toLocaleString("en-US")}
          </span>
          <TrendPill direction="up" value="12.75%" />
        </div>
      </div>

      <div dir="ltr" className="pt-4">
        <ChartFrame config={realtimeConfig} height={300}>
          <AreaChart data={REALTIME_DATA} margin={{ top: 16, right: 8, left: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="realtime-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_PALETTE.primary} stopOpacity={0.22} />
                <stop offset="100%" stopColor={CHART_PALETTE.primary} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
              ticks={["10:00", "12:00", "14:00", "16:00", "18:00"]}
            />
            <YAxis hide domain={[0, "dataMax + 80"]} />
            <Tooltip
              content={<ChartTip labelFormatter={(l) => String(l)} />}
              cursor={{ stroke: CHART_PALETTE.primary, strokeWidth: 1.5, strokeDasharray: "4 4" }}
            />
            <Area
              type="linear"
              dataKey="value"
              stroke={CHART_PALETTE.primary}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="url(#realtime-fill)"
              activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--card)" }}
            />
          </AreaChart>
        </ChartFrame>
      </div>
    </div>
  );
}
