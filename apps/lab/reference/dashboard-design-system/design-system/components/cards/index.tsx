"use client";

/**
 * @file Design-system category registry for cards: analytics stat, trend, progress and report cards
 *
 */

import {
  Activity,
  Building2,
  CreditCard,
  Gauge,
  LayoutPanelTop,
  PieChart,
  SlidersHorizontal,
  TrendingUp,
  Trophy,
} from "lucide-react";

import type { DsCategory } from "../types";

import { ComplianceBarDemo, ComplianceMultiStateDemo } from "./compliance-cards";
import { GradientGoalsDemo, GradientHeroDemo, GradientVariantsDemo } from "./gradient-cards";
import {
  ProgressAccentsDemo,
  ProgressSizesDemo,
  ProgressSLADemo,
  ProgressTeamLeaderboardDemo,
} from "./progress-cards";
import { ReportToolbarDemo, ReportToolbarRichHeaderDemo } from "./report-cards";
import {
  SegmentBarDemo,
  SegmentCityDistributionDemo,
  SegmentListingStatusDemo,
} from "./segment-cards";
import {
  SparkAreaDemo,
  SparkBarDemo,
  SparkDailyTrackingDemo,
  SparkNegativeTrendDemo,
} from "./spark-cards";
import {
  StatCardAccentsDemo,
  StatCardBrokerLeaderboardDemo,
  StatCardCurrencyDemo,
  StatCardFullPaletteDemo,
} from "./stat-cards";
import {
  TopValueListCardDemo,
  TopValueListCardLandsDemo,
  TopValueListCardSingleDemo,
} from "./top-value-cards";
import { TrendPillDemo, TrendPillInContextDemo } from "./trend-cards";
import { CardsComposite } from "./cards-composite";

export const cardsCategory: DsCategory = {
  slug: "cards",
  navKey: "dsCards",
  description: "dsCards.description",
  icon: CreditCard,
  Composite: CardsComposite,
  compositeDescription: "dsCards.compositeDescription",
  components: [
    {
      slug: "stat-card",
      name: "StatCard",
      title: "dsCards.components.statCard.title",
      description: "dsCards.components.statCard.description",
      icon: CreditCard,
      variants: [
        {
          title: "dsCards.components.statCard.variants.accents.title",
          description: "dsCards.components.statCard.variants.accents.description",
          Demo: StatCardAccentsDemo,
          full: true,
        },
        {
          title: "dsCards.components.statCard.variants.currency.title",
          description: "dsCards.components.statCard.variants.currency.description",
          Demo: StatCardCurrencyDemo,
          full: true,
        },
        {
          title: "dsCards.components.statCard.variants.fullPalette.title",
          description: "dsCards.components.statCard.variants.fullPalette.description",
          Demo: StatCardFullPaletteDemo,
          full: true,
        },
        {
          title: "dsCards.components.statCard.variants.leaderboard.title",
          description: "dsCards.components.statCard.variants.leaderboard.description",
          Demo: StatCardBrokerLeaderboardDemo,
          full: true,
        },
      ],
    },
    {
      slug: "spark-stat-card",
      name: "SparklineStatCard",
      title: "dsCards.components.sparkStatCard.title",
      description: "dsCards.components.sparkStatCard.description",
      icon: Activity,
      variants: [
        {
          title: "dsCards.components.sparkStatCard.variants.area.title",
          description: "dsCards.components.sparkStatCard.variants.area.description",
          Demo: SparkAreaDemo,
          full: true,
        },
        {
          title: "dsCards.components.sparkStatCard.variants.bar.title",
          description: "dsCards.components.sparkStatCard.variants.bar.description",
          Demo: SparkBarDemo,
          full: true,
        },
        {
          title: "dsCards.components.sparkStatCard.variants.dailyTracking.title",
          description: "dsCards.components.sparkStatCard.variants.dailyTracking.description",
          Demo: SparkDailyTrackingDemo,
          full: true,
        },
        {
          title: "dsCards.components.sparkStatCard.variants.negativeTrend.title",
          description: "dsCards.components.sparkStatCard.variants.negativeTrend.description",
          Demo: SparkNegativeTrendDemo,
          full: true,
        },
      ],
    },
    {
      slug: "gradient-stat-card",
      name: "GradientStatCard",
      title: "dsCards.components.gradientStatCard.title",
      description: "dsCards.components.gradientStatCard.description",
      icon: LayoutPanelTop,
      variants: [
        {
          title: "dsCards.components.gradientStatCard.variants.variants.title",
          description: "dsCards.components.gradientStatCard.variants.variants.description",
          Demo: GradientVariantsDemo,
          full: true,
        },
        {
          title: "dsCards.components.gradientStatCard.variants.goals.title",
          description: "dsCards.components.gradientStatCard.variants.goals.description",
          Demo: GradientGoalsDemo,
          full: true,
        },
        {
          title: "dsCards.components.gradientStatCard.variants.hero.title",
          description: "dsCards.components.gradientStatCard.variants.hero.description",
          Demo: GradientHeroDemo,
          full: true,
        },
      ],
    },
    {
      slug: "progress-stat",
      name: "ProgressStat",
      title: "dsCards.components.progressStat.title",
      description: "dsCards.components.progressStat.description",
      icon: Gauge,
      variants: [
        {
          title: "dsCards.components.progressStat.variants.accents.title",
          description: "dsCards.components.progressStat.variants.accents.description",
          Demo: ProgressAccentsDemo,
        },
        {
          title: "dsCards.components.progressStat.variants.sizes.title",
          description: "dsCards.components.progressStat.variants.sizes.description",
          Demo: ProgressSizesDemo,
        },
        {
          title: "dsCards.components.progressStat.variants.teamLeaderboard.title",
          description: "dsCards.components.progressStat.variants.teamLeaderboard.description",
          Demo: ProgressTeamLeaderboardDemo,
        },
        {
          title: "dsCards.components.progressStat.variants.sla.title",
          description: "dsCards.components.progressStat.variants.sla.description",
          Demo: ProgressSLADemo,
        },
      ],
    },
    {
      slug: "segment-bar",
      name: "SegmentBar",
      title: "dsCards.components.segmentBar.title",
      description: "dsCards.components.segmentBar.description",
      icon: PieChart,
      variants: [
        {
          title: "dsCards.components.segmentBar.variants.legend.title",
          description: "dsCards.components.segmentBar.variants.legend.description",
          Demo: SegmentBarDemo,
        },
        {
          title: "dsCards.components.segmentBar.variants.cityDistribution.title",
          description: "dsCards.components.segmentBar.variants.cityDistribution.description",
          Demo: SegmentCityDistributionDemo,
        },
        {
          title: "dsCards.components.segmentBar.variants.listingStatus.title",
          description: "dsCards.components.segmentBar.variants.listingStatus.description",
          Demo: SegmentListingStatusDemo,
        },
      ],
    },
    {
      slug: "trend-pill",
      name: "TrendPill",
      title: "dsCards.components.trendPill.title",
      description: "dsCards.components.trendPill.description",
      icon: TrendingUp,
      variants: [
        {
          title: "dsCards.components.trendPill.variants.upDown.title",
          description: "dsCards.components.trendPill.variants.upDown.description",
          Demo: TrendPillDemo,
        },
        {
          title: "dsCards.components.trendPill.variants.inContext.title",
          description: "dsCards.components.trendPill.variants.inContext.description",
          Demo: TrendPillInContextDemo,
          full: true,
        },
      ],
    },
    {
      slug: "report-toolbar",
      name: "ReportToolbar",
      title: "dsCards.components.reportToolbar.title",
      description: "dsCards.components.reportToolbar.description",
      icon: SlidersHorizontal,
      variants: [
        {
          title: "dsCards.components.reportToolbar.variants.periodExport.title",
          description: "dsCards.components.reportToolbar.variants.periodExport.description",
          Demo: ReportToolbarDemo,
          full: true,
        },
        {
          title: "dsCards.components.reportToolbar.variants.richHeader.title",
          description: "dsCards.components.reportToolbar.variants.richHeader.description",
          Demo: ReportToolbarRichHeaderDemo,
          full: true,
        },
      ],
    },
    {
      slug: "compliance-bar",
      name: "ComplianceBar",
      title: "dsCards.components.complianceBar.title",
      description: "dsCards.components.complianceBar.description",
      icon: Building2,
      variants: [
        {
          title: "dsCards.components.complianceBar.variants.basic.title",
          description: "dsCards.components.complianceBar.variants.basic.description",
          Demo: ComplianceBarDemo,
          full: true,
        },
        {
          title: "dsCards.components.complianceBar.variants.multiState.title",
          description: "dsCards.components.complianceBar.variants.multiState.description",
          Demo: ComplianceMultiStateDemo,
          full: true,
        },
      ],
    },
    {
      slug: "top-value-list-card",
      name: "TopValueListCard",
      title: "dsCards.components.topValueListCard.title",
      description: "dsCards.components.topValueListCard.description",
      icon: Trophy,
      variants: [
        {
          title: "dsCards.components.topValueListCard.variants.projects.title",
          description: "dsCards.components.topValueListCard.variants.projects.description",
          Demo: TopValueListCardDemo,
          full: true,
        },
        {
          title: "dsCards.components.topValueListCard.variants.lands.title",
          description: "dsCards.components.topValueListCard.variants.lands.description",
          Demo: TopValueListCardLandsDemo,
          full: true,
        },
        {
          title: "dsCards.components.topValueListCard.variants.single.title",
          description: "dsCards.components.topValueListCard.variants.single.description",
          Demo: TopValueListCardSingleDemo,
          full: true,
        },
      ],
    },
  ],
};
