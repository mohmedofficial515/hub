/**
 * @file Income chart for the charts composite: revenue and expense bars with a profit line
 *
 */

import { AXIS_TICK, CHART_PALETTE, ChartFrame, ChartTip } from "@/components/analytics";
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { amountTick, amountTooltip } from "@/components/shared/amount";
import { useTranslation } from "@/lib/i18n/use-translation";
import { ChartConfig } from "@/components/ui/chart";
import { revenueExpenseProfit } from "@/lib/mock/analytics";

export function IncomeChart() {
  const { t } = useTranslation();
  const incomeConfig: ChartConfig = {
    revenue: { label: t("dsChartsDemos.revenue"), color: CHART_PALETTE.primary },
    expenses: { label: t("dsChartsDemos.expenses"), color: CHART_PALETTE.slate },
    profit: { label: t("dsChartsDemos.profit"), color: CHART_PALETTE.violet },
  };
  return (
    <ChartFrame config={incomeConfig} height={280}>
      <ComposedChart data={revenueExpenseProfit} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={AXIS_TICK} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={AXIS_TICK}
          tickFormatter={amountTick("SAR")}
          width={40}
        />
        <Tooltip
          content={<ChartTip itemFormatter={amountTooltip("SAR")} />}
          cursor={{ fill: "var(--muted)", opacity: 0.4 }}
        />
        <Bar dataKey="revenue" fill={CHART_PALETTE.primary} radius={[4, 4, 0, 0]} barSize={13} />
        <Bar dataKey="expenses" fill={CHART_PALETTE.slate} radius={[4, 4, 0, 0]} barSize={13} />
        <Line
          type="monotone"
          dataKey="profit"
          stroke={CHART_PALETTE.violet}
          strokeWidth={2.5}
          dot={false}
        />
      </ComposedChart>
    </ChartFrame>
  );
}
