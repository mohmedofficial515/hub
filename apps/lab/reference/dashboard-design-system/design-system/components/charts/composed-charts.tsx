"use client";

/**
 * @file Design-system demo: sales ComposedChart with an annual, quarterly and monthly period dropdown
 *
 */

import * as React from "react";
import { Area, Bar, CartesianGrid, ComposedChart, Line, Tooltip, XAxis, YAxis } from "recharts";
import { AXIS_TICK, CHART_PALETTE, ChartFrame, ChartTip } from "@/components/analytics";
import { amountTick, amountTooltip } from "@/components/shared/amount";
import { useTranslation } from "@/lib/i18n/use-translation";
import type { ChartConfig } from "@/components/ui/chart";
import { DynamicDropdown } from "@/components/shared/dynamic-dropdown";
import { Button } from "@/components/ui/button";
import { ChevronDown, Check } from "lucide-react";

export function ComposedChartDemo() {
  const { t } = useTranslation();
  const SALES_STAT: Record<string, { label: string; sales: number }[]> = {
    annual: [
      { label: "2017", sales: 2200000 },
      { label: "2018", sales: 1750000 },
      { label: "2019", sales: 2900000 },
      { label: "2020", sales: 1300000 },
      { label: "2021", sales: 1800000 },
      { label: "2022", sales: 1600000 },
    ],
    quarterly: [
      { label: t("dsChartsDemos.salesQ1"), sales: 620000 },
      { label: t("dsChartsDemos.salesQ2"), sales: 910000 },
      { label: t("dsChartsDemos.salesQ3"), sales: 540000 },
      { label: t("dsChartsDemos.salesQ4"), sales: 1180000 },
    ],
    monthly: [
      { label: t("dsChartsDemos.jan"), sales: 285000 },
      { label: t("dsChartsDemos.feb"), sales: 320000 },
      { label: t("dsChartsDemos.mar"), sales: 498000 },
      { label: t("dsChartsDemos.apr"), sales: 365000 },
      { label: t("dsChartsDemos.may"), sales: 410000 },
      { label: t("dsChartsDemos.jun"), sales: 385000 },
      { label: t("dsChartsDemos.jul"), sales: 442000 },
      { label: t("dsChartsDemos.aug"), sales: 268000 },
      { label: t("dsChartsDemos.sep"), sales: 425000 },
      { label: t("dsChartsDemos.oct"), sales: 490000 },
      { label: t("dsChartsDemos.nov"), sales: 312000 },
      { label: t("dsChartsDemos.dec"), sales: 148000 },
    ],
  };

  const SALES_PERIODS: { value: string; label: string }[] = [
    { value: "annual", label: t("dsChartsDemos.periodAnnual") },
    { value: "quarterly", label: t("dsChartsDemos.periodQuarterly") },
    { value: "monthly", label: t("dsChartsDemos.periodMonthly") },
  ];

  const salesStatConfig: ChartConfig = {
    sales: { label: t("dsChartsDemos.salesTitle"), color: CHART_PALETTE.violet },
  };

  function SalesStatTip(props: React.ComponentProps<typeof ChartTip>) {
    const seen = new Set<string>();
    const payload = props.payload?.filter((p) => {
      const key = String(p.dataKey ?? p.name);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return <ChartTip {...props} payload={payload} itemFormatter={amountTooltip("SAR")} />;
  }

  const [period, setPeriod] = React.useState("annual");
  const data = SALES_STAT[period];
  const activeLabel = SALES_PERIODS.find((p) => p.value === period)?.label;

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-4 border-b border-border/60 pb-4">
        <div className="space-y-0.5">
          <p className="text-11 font-medium uppercase tracking-wide text-muted-foreground">
            {t("dsChartsDemos.stats")}
          </p>
          <h4 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
            {t("dsChartsDemos.salesStatsTitle")}
          </h4>
        </div>
        <DynamicDropdown
          trigger={
            <Button
              variant="ghost"
              className="h-9 min-w-[124px] justify-between gap-2 rounded-full bg-muted/60 px-4 font-medium text-foreground hover:bg-muted"
            >
              {activeLabel}
              <ChevronDown className="size-4 opacity-60" />
            </Button>
          }
          contentClassName="min-w-[128px]"
          items={SALES_PERIODS.map((p) => ({
            key: p.value,
            label: p.label,
            icon: p.value === period ? Check : undefined,
            onClick: () => setPeriod(p.value),
          }))}
        />
      </div>

      <div dir="ltr">
        <ChartFrame config={salesStatConfig} height={300}>
          <ComposedChart data={data} margin={{ top: 12, right: 8, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="salesStatBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-3)" stopOpacity={0.85} />
                <stop offset="35%" stopColor="var(--chart-3)" stopOpacity={0.42} />
                <stop offset="70%" stopColor="var(--chart-3)" stopOpacity={0.16} />
                <stop offset="100%" stopColor="var(--chart-3)" stopOpacity={0.04} />
              </linearGradient>
              <linearGradient id="salesStatArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.22} />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
              tickMargin={12}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
              tickFormatter={amountTick("SAR")}
              width={40}
            />
            <Tooltip content={<SalesStatTip />} cursor={{ fill: "var(--muted)", opacity: 0.35 }} />
            <Bar
              dataKey="sales"
              fill="url(#salesStatBar)"
              radius={[10, 10, 0, 0]}
              barSize={38}
              maxBarSize={44}
            />
            <Area
              type="monotone"
              dataKey="sales"
              stroke="none"
              fill="url(#salesStatArea)"
              activeDot={false}
            />
            <Line
              type="monotone"
              dataKey="sales"
              stroke="var(--chart-1)"
              strokeWidth={3}
              dot={{
                r: 5,
                fill: "var(--card)",
                stroke: "var(--chart-1)",
                strokeWidth: 2.5,
              }}
              activeDot={{ r: 6, fill: "var(--card)", stroke: "var(--chart-1)", strokeWidth: 2.5 }}
            />
          </ComposedChart>
        </ChartFrame>
      </div>
    </div>
  );
}
