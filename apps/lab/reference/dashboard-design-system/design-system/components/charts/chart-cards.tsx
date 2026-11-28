"use client";

/**
 * @file Design-system demo: a cash-flow area chart framed inside an analytics ChartCard
 *
 */

import * as React from "react";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { AXIS_TICK, CHART_PALETTE, ChartCard, ChartFrame, ChartTip } from "@/components/analytics";
import { amountTick, amountTooltip } from "@/components/shared/amount";
import { useTranslation } from "@/lib/i18n/use-translation";
import type { ChartConfig } from "@/components/ui/chart";
import { cashFlow } from "@/lib/mock/analytics";

export function ChartCardDemo() {
  const { t } = useTranslation();
  const cashConfig: ChartConfig = {
    inflow: { label: t("dsChartsDemos.inflow"), color: CHART_PALETTE.primary },
    outflow: { label: t("dsChartsDemos.outflow"), color: CHART_PALETTE.rose },
  };

  return (
    <ChartCard title={t("dsChartsDemos.cashFlow")} description={t("dsChartsDemos.last6Months")}>
      <ChartFrame config={cashConfig} height={240}>
        <AreaChart data={cashFlow} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="ds-card-inflow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={CHART_PALETTE.primary} stopOpacity={0.3} />
              <stop offset="95%" stopColor={CHART_PALETTE.primary} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={AXIS_TICK} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            tickFormatter={amountTick("SAR")}
            width={40}
          />
          <Tooltip content={<ChartTip itemFormatter={amountTooltip("SAR")} />} />
          <Area
            type="monotone"
            dataKey="inflow"
            stroke={CHART_PALETTE.primary}
            strokeWidth={2}
            fill="url(#ds-card-inflow)"
          />
        </AreaChart>
      </ChartFrame>
    </ChartCard>
  );
}
