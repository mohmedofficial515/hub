"use client";

/**
 * @file Design-system demo: SparklineStatCard with area and bar sparklines, daily and negative trends
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import {
  Activity,
  Clock,
  Eye,
  FileSignature,
  HandCoins,
  MapPin,
  MessageSquare,
  Phone,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { SparklineStatCard } from "@/components/analytics";

export function SparkAreaDemo() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SparklineStatCard
        title={t("dsCardsDemos.composite.platformVisitsTitle")}
        value="12,480"
        icon={Activity}
        accent="blue"
        change="+18%"
        changeType="up"
        data={[320, 410, 380, 520, 480, 610, 590, 720]}
      />
      <SparklineStatCard
        title={t("dsCardsDemos.sparkCard.signedContractsTitle")}
        value="86"
        icon={FileSignature}
        accent="emerald"
        change="+8"
        changeType="up"
        data={[12, 18, 14, 22, 19, 26, 24, 31]}
      />
    </div>
  );
}

export function SparkBarDemo() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SparklineStatCard
        title={t("dsCardsDemos.composite.avgDealValueTitle")}
        amount="1180000"
        amountCurrency="SAR"
        icon={HandCoins}
        accent="violet"
        chart="bar"
        data={[900, 1050, 980, 1120, 1060, 1180]}
      />
      <SparklineStatCard
        title={t("dsCardsDemos.sparkCard.conversionRateTitle")}
        value="4.8"
        unit="%"
        icon={TrendingUp}
        accent="cyan"
        chart="bar"
        change="+0.6%"
        changeType="up"
        data={[3.2, 3.8, 3.5, 4.1, 4.4, 4.8]}
      />
    </div>
  );
}

export function SparkDailyTrackingDemo() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <SparklineStatCard
        title={t("dsCardsDemos.sparkCard.todaysVisitsTitle")}
        value="847"
        icon={Eye}
        accent="blue"
        change="+12%"
        changeType="up"
        subtitle={t("dsCardsDemos.sparkCard.todaysVisitsSubtitle")}
        data={[540, 620, 710, 680, 790, 820, 847]}
      />
      <SparklineStatCard
        title={t("dsCardsDemos.sparkCard.incomingInquiriesTitle")}
        value="63"
        icon={MessageSquare}
        accent="violet"
        change="+7"
        changeType="up"
        data={[28, 35, 31, 44, 52, 58, 63]}
      />
      <SparklineStatCard
        title={t("dsCardsDemos.sparkCard.scheduledViewingsTitle")}
        value="18"
        icon={MapPin}
        accent="emerald"
        subtitle={t("dsCardsDemos.sparkCard.scheduledViewingsSubtitle")}
        data={[6, 9, 8, 12, 11, 15, 18]}
      />
      <SparklineStatCard
        title={t("dsCardsDemos.sparkCard.clientCallsTitle")}
        value="142"
        icon={Phone}
        accent="cyan"
        change="+23"
        changeType="up"
        data={[75, 88, 94, 101, 115, 128, 142]}
      />
    </div>
  );
}

export function SparkNegativeTrendDemo() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SparklineStatCard
        title={t("dsCardsDemos.sparkCard.leadingFinanceRequestsTitle")}
        value="31"
        icon={TrendingDown}
        accent="rose"
        change="-18%"
        changeType="down"
        subtitle={t("dsCardsDemos.sparkCard.leadingFinanceRequestsSubtitle")}
        data={[58, 54, 49, 46, 41, 37, 31]}
      />
      <SparklineStatCard
        title={t("dsCardsDemos.sparkCard.avgClosingTimeTitle")}
        value="47"
        unit={t("dsCardsDemos.sparkCard.avgClosingTimeUnit")}
        icon={Clock}
        accent="teal"
        change="+9"
        changeType="down"
        subtitle={t("dsCardsDemos.sparkCard.avgClosingTimeSubtitle")}
        chart="bar"
        data={[30, 33, 36, 38, 41, 44, 47]}
      />
    </div>
  );
}
