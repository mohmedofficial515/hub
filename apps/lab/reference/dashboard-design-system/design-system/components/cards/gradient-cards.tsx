"use client";

/**
 * @file Design-system demo: GradientStatCard colour variants, quarterly goals and a hero layout
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { Building2, HandCoins, Target, TrendingUp, Users } from "lucide-react";
import { GradientStatCard } from "@/components/analytics";

export function GradientVariantsDemo() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <GradientStatCard
        title={t("dsCardsDemos.composite.occupancyRateTitle")}
        value="92%"
        hint={t("dsCardsDemos.gradientCard.occupancyRateHint")}
        hintIcon={TrendingUp}
        variant="emerald"
      />
      <GradientStatCard
        title={t("dsCardsDemos.gradientCard.netProfitTitle")}
        value="1.2M"
        hint={t("dsCardsDemos.gradientCard.netProfitHint")}
        variant="blue"
      />
      <GradientStatCard
        title={t("dsCardsDemos.gradientCard.activeCampaignsTitle")}
        value="14"
        hint={t("dsCardsDemos.gradientCard.activeCampaignsHint")}
        variant="violet"
      />
      <GradientStatCard
        title={t("dsCardsDemos.composite.todaysTasksTitle")}
        value="23"
        hint={t("dsCardsDemos.composite.todaysTasksHint")}
        variant="slate"
      />
    </div>
  );
}

export function GradientGoalsDemo() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <GradientStatCard
        title={t("dsCardsDemos.gradientCard.yearlyRevenueGoalTitle")}
        value="8.4M"
        hint={t("dsCardsDemos.gradientCard.yearlyRevenueGoalHint")}
        hintIcon={Target}
        variant="emerald"
      />
      <GradientStatCard
        title={t("dsCardsDemos.gradientCard.soldUnitsGoalTitle")}
        value="124"
        hint={t("dsCardsDemos.gradientCard.soldUnitsGoalHint")}
        hintIcon={Building2}
        variant="blue"
      />
      <GradientStatCard
        title={t("dsCardsDemos.gradientCard.newClientsGoalTitle")}
        value="312"
        hint={t("dsCardsDemos.gradientCard.newClientsGoalHint")}
        hintIcon={Users}
        variant="violet"
      />
      <GradientStatCard
        title={t("dsCardsDemos.gradientCard.commissionsGoalTitle")}
        value="2.1M"
        hint={t("dsCardsDemos.gradientCard.commissionsGoalHint")}
        hintIcon={HandCoins}
        variant="slate"
      />
    </div>
  );
}

export function GradientHeroDemo() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <GradientStatCard
        title={t("dsCardsDemos.gradientCard.netProfitQ3Title")}
        value="4,812,500"
        hint={t("dsCardsDemos.gradientCard.netProfitQ3Hint")}
        hintIcon={TrendingUp}
        variant="emerald"
        className="lg:col-span-2"
      />
      <div className="grid gap-4">
        <GradientStatCard
          title={t("dsCardsDemos.composite.newContractsTitle")}
          value="86"
          hint={t("dsCardsDemos.gradientCard.newContractsHint")}
          variant="blue"
        />
        <GradientStatCard
          title={t("dsCardsDemos.gradientCard.closingRateTitle")}
          value="63%"
          hint={t("dsCardsDemos.gradientCard.closingRateHint")}
          variant="violet"
        />
      </div>
    </div>
  );
}
