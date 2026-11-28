/**
 * @file Design-system composite for cards: a brokerage analytics dashboard combining card types
 *
 */

import {
  GradientStatCard,
  ProgressStat,
  SegmentBar,
  SparklineStatCard,
  StatCard,
} from "@/components/analytics";

import { Building2, FileSignature, Eye, HandCoins, Target, TrendingUp, Wallet } from "lucide-react";
import { useTranslation } from "@/lib/i18n/use-translation";
export function CardsComposite() {
  const { t } = useTranslation();
  return (
    <div className="space-y-4">
      {/* Row 1: quarterly goals on gradient cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <GradientStatCard
          title={t("dsCardsDemos.composite.q3RevenueTitle")}
          value="8.4M"
          hint={t("dsCardsDemos.composite.q3RevenueHint")}
          hintIcon={Target}
          variant="emerald"
        />
        <GradientStatCard
          title={t("dsCardsDemos.composite.totalSalesTitle")}
          value="124"
          hint={t("dsCardsDemos.composite.totalSalesHint")}
          hintIcon={Building2}
          variant="blue"
        />
        <GradientStatCard
          title={t("dsCardsDemos.composite.occupancyRateTitle")}
          value="91%"
          hint={t("dsCardsDemos.composite.occupancyRateHint")}
          hintIcon={TrendingUp}
          variant="violet"
        />
        <GradientStatCard
          title={t("dsCardsDemos.composite.todaysTasksTitle")}
          value="23"
          hint={t("dsCardsDemos.composite.todaysTasksHint")}
          variant="slate"
        />
      </div>

      {/* Row 2: activity KPIs with sparklines */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t("dsCardsDemos.composite.totalRevenueTitle")}
          amount="4250000"
          amountCurrency="SAR"
          icon={Wallet}
          accent="emerald"
          change="+12.4%"
          changeType="up"
          subtitle={t("dsCardsDemos.composite.totalRevenueSubtitle")}
        />
        <SparklineStatCard
          title={t("dsCardsDemos.composite.newContractsTitle")}
          value="86"
          icon={FileSignature}
          accent="blue"
          change="+8"
          changeType="up"
          data={[12, 18, 14, 22, 19, 26, 24, 31]}
        />
        <SparklineStatCard
          title={t("dsCardsDemos.composite.platformVisitsTitle")}
          value="12,480"
          icon={Eye}
          accent="violet"
          change="+18%"
          changeType="up"
          data={[320, 410, 380, 520, 480, 610, 590, 720]}
        />
        <SparklineStatCard
          title={t("dsCardsDemos.composite.avgDealValueTitle")}
          amount="1180000"
          amountCurrency="SAR"
          icon={HandCoins}
          accent="cyan"
          chart="bar"
          data={[900, 1050, 980, 1120, 1060, 1180]}
        />
      </div>

      {/* Row 3: progress and distribution */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Team performance as ranked bars */}
        <div className="space-y-3 rounded-2xl border border-border/70 bg-card p-4">
          <p className="text-12 font-semibold text-muted-foreground">
            {t("dsCardsDemos.composite.salesTeamPerformance")}
          </p>
          {[
            {
              label: t("dsCardsDemos.composite.brokers.ahmad"),
              value: 94,
              accent: "emerald" as const,
            },
            { label: t("dsCardsDemos.composite.brokers.sara"), value: 82, accent: "blue" as const },
            {
              label: t("dsCardsDemos.composite.brokers.mohammad"),
              value: 68,
              accent: "violet" as const,
            },
            {
              label: t("dsCardsDemos.composite.brokers.fatima"),
              value: 45,
              accent: "amber" as const,
            },
          ].map((m) => (
            <div key={m.label} className="space-y-1">
              <div className="flex items-center justify-between text-11">
                <span className="text-muted-foreground">{m.label}</span>
                <span className="font-bold tabular-nums text-foreground">{m.value}%</span>
              </div>
              <ProgressStat value={m.value} accent={m.accent} size="md" />
            </div>
          ))}
        </div>
        {/* Properties by city */}
        <div className="rounded-2xl border border-border/70 bg-card p-4">
          <SegmentBar
            title={t("dsCardsDemos.composite.cityDistributionTitle")}
            showLegend
            data={[
              {
                label: t("dsCardsDemos.composite.cities.riyadh"),
                value: 42,
                color: "var(--accent-emerald)",
              },
              {
                label: t("dsCardsDemos.composite.cities.jeddah"),
                value: 28,
                color: "var(--accent-cyan)",
              },
              {
                label: t("dsCardsDemos.composite.cities.dammam"),
                value: 14,
                color: "var(--accent-violet)",
              },
              {
                label: t("dsCardsDemos.composite.cities.makkah"),
                value: 10,
                color: "var(--accent-amber)",
              },
              {
                label: t("dsCardsDemos.composite.cities.other"),
                value: 6,
                color: "var(--muted-foreground)",
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
