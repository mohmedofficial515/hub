"use client";

/**
 * @file Design-system demo: StatCard accents, currency values, full palette and a broker leaderboard
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import {
  Activity,
  AlertTriangle,
  Award,
  Building2,
  Calendar,
  Eye,
  HandCoins,
  Home,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { StatCard } from "@/components/analytics";

export function StatCardAccentsDemo() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <StatCard
        title={t("dsCardsDemos.statCard.totalPropertiesTitle")}
        value="248"
        icon={Building2}
        accent="emerald"
        change="+24"
        changeType="up"
        subtitle={t("dsCardsDemos.statCard.totalPropertiesSubtitle")}
      />
      <StatCard
        title={t("dsCardsDemos.statCard.activeClientsTitle")}
        value="1,560"
        icon={Users}
        accent="blue"
        change="+7.2%"
        changeType="up"
      />
      <StatCard
        title={t("dsCardsDemos.statCard.pendingRequestsTitle")}
        value="37"
        icon={Activity}
        accent="rose"
        change="-12%"
        changeType="down"
        subtitle={t("dsCardsDemos.statCard.pendingRequestsSubtitle")}
      />
    </div>
  );
}

export function StatCardCurrencyDemo() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <StatCard
        title={t("dsCardsDemos.statCard.monthlyRevenueTitle")}
        amount="4250000"
        amountCurrency="SAR"
        icon={Wallet}
        accent="emerald"
        change="+12.4%"
        changeType="up"
      />
      <StatCard
        title={t("dsCardsDemos.statCard.dueCommissionsTitle")}
        amount="318500"
        amountCurrency="SAR"
        icon={HandCoins}
        accent="teal"
        subtitle={t("dsCardsDemos.statCard.dueCommissionsSubtitle")}
      />
    </div>
  );
}

export function StatCardFullPaletteDemo() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <StatCard
        title={t("dsCardsDemos.statCard.residentialUnitsTitle")}
        value="184"
        icon={Home}
        accent="emerald"
        change="+6"
        changeType="up"
        subtitle={t("dsCardsDemos.statCard.residentialUnitsSubtitle")}
      />
      <StatCard
        title={t("dsCardsDemos.statCard.commercialUnitsTitle")}
        value="64"
        icon={Building2}
        accent="blue"
        change="+3"
        changeType="up"
        subtitle={t("dsCardsDemos.statCard.commercialUnitsSubtitle")}
      />
      <StatCard
        title={t("dsCardsDemos.statCard.monthlyCommissionsTitle")}
        amount="218400"
        amountCurrency="SAR"
        icon={HandCoins}
        accent="violet"
        change="+9.1%"
        changeType="up"
      />
      <StatCard
        title={t("dsCardsDemos.statCard.expiringContractsTitle")}
        value="12"
        icon={Calendar}
        accent="teal"
        subtitle={t("dsCardsDemos.statCard.expiringContractsSubtitle")}
      />
      <StatCard
        title={t("dsCardsDemos.statCard.openComplaintsTitle")}
        value="5"
        icon={AlertTriangle}
        accent="rose"
        change="-3"
        changeType="down"
        subtitle={t("dsCardsDemos.statCard.openComplaintsSubtitle")}
      />
      <StatCard
        title={t("dsCardsDemos.statCard.todaysViewingsTitle")}
        value="29"
        icon={Eye}
        accent="cyan"
        change="+11"
        changeType="up"
        subtitle={t("dsCardsDemos.statCard.todaysViewingsSubtitle")}
      />
    </div>
  );
}

export function StatCardBrokerLeaderboardDemo() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        title={t("dsCardsDemos.composite.brokers.ahmad")}
        value="38"
        icon={Award}
        accent="teal"
        subtitle={t("dsCardsDemos.statCard.dealRank1")}
      />
      <StatCard
        title={t("dsCardsDemos.composite.brokers.sara")}
        value="31"
        icon={Award}
        accent="blue"
        subtitle={t("dsCardsDemos.statCard.dealRank2")}
      />
      <StatCard
        title={t("dsCardsDemos.composite.brokers.mohammad")}
        value="26"
        icon={Award}
        accent="violet"
        subtitle={t("dsCardsDemos.statCard.dealRank3")}
      />
      <StatCard
        title={t("dsCardsDemos.composite.brokers.fatima")}
        value="19"
        icon={User}
        accent="cyan"
        subtitle={t("dsCardsDemos.statCard.dealRank4")}
      />
    </div>
  );
}
