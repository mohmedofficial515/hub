"use client";

/**
 * @file Design-system detail-view category: Amount and the shared detail-page building blocks
 * @description Demos for the primitives used by properties/[id], projects/[id], lands/[id] and
 * requests/[id]. Demos and the category registry live in this single file.
 *
 */

import {
  Banknote,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Coins,
  FileText,
  Hash,
  Layers,
  LayoutList,
  MapPin,
  Phone,
  Ruler,
  ScrollText,
  Table2,
  TrendingUp,
  User,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Amount } from "@/components/shared/amount";
import {
  DataRow,
  InfoRow,
  MetricTile,
  SectionTitle,
  StatCell,
  SummaryRow,
  SurfaceCard,
  Timeline,
} from "@/components/shared/detail-primitives";
import { useTranslation } from "@/lib/i18n/use-translation";
import type { DsCategory } from "./types";

// Composite example: full property details card
function DetailComposite() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <SurfaceCard>
        <SectionTitle
          icon={Building2}
          action={<Badge variant="success">{t("dsDetailViewDemos.forSale")}</Badge>}
        >
          {t("dsDetailViewDemos.duplexVilla")}
        </SectionTitle>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCell icon={Ruler} value="420" label={t("dsDetailViewDemos.sqm")} />
          <StatCell icon={LayoutList} value="5" label={t("dsDetailViewDemos.rooms")} />
          <StatCell icon={Layers} value="2" label={t("dsDetailViewDemos.floors")} accent />
          <StatCell icon={CalendarClock} value="2023" label={t("dsDetailViewDemos.builtYear")} />
        </div>
        <div className="mt-4 divide-y divide-border/60">
          <InfoRow
            icon={MapPin}
            label={t("dsDetailViewDemos.location")}
            value={t("dsDetailViewDemos.riyadhYasmin")}
            variant="bare"
          />
          <InfoRow
            icon={User}
            label={t("dsDetailViewDemos.owner")}
            value={t("dsDetailViewDemos.khalidAlmutairi")}
            variant="bare"
          />
          <InfoRow
            icon={Wallet}
            label={t("dsDetailViewDemos.askingPrice")}
            value={<Amount value={1850000} currency="SAR" />}
            accent
            variant="bare"
          />
        </div>
      </SurfaceCard>
    </div>
  );
}

// Component demos
function AmountDemo() {
  return (
    <div className="flex flex-col items-center gap-4 text-15 font-semibold">
      <div className="flex flex-wrap items-center justify-center gap-6">
        <Amount value={1850000} currency="SAR" />
        <Amount value={85000} currency="SAR" />
        <Amount value={2450} currency="SAR" />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <span className="text-2xl">
          <Amount value={4250000} currency="SAR" context="kpi" />
        </span>
        <Amount value={1200000} currency="SAR" compact="always" />
        <span className="text-12">
          <Amount value={320} currency="SAR" />
        </span>
      </div>
    </div>
  );
}

function SectionTitleDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <SectionTitle icon={Building2}>{t("dsDetailViewDemos.sidebar")}</SectionTitle>
      <SectionTitle icon={FileText} variant="underline">
        {t("dsDetailViewDemos.underline")}
      </SectionTitle>
      <SectionTitle icon={ScrollText} variant="dot">
        {t("dsDetailViewDemos.dot")}
      </SectionTitle>
      <SectionTitle
        icon={Coins}
        action={
          <Button size="xs" variant="outline">
            {t("dsDetailViewDemos.action")}
          </Button>
        }
      >
        {t("dsDetailViewDemos.withAction")}
      </SectionTitle>
    </div>
  );
}

function SurfaceCardDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg">
      <SurfaceCard>
        <SectionTitle icon={FileText} variant="underline">
          {t("dsDetailViewDemos.contractData")}
        </SectionTitle>
        <div className="mt-3 divide-y divide-border/60">
          <DataRow icon={Hash} label={t("dsDetailViewDemos.contractNumber")} value="CTR-2026-014" />
          <DataRow
            icon={User}
            label={t("dsDetailViewDemos.tenant")}
            value={t("dsDetailViewDemos.khalidAlmutairi")}
          />
          <DataRow
            icon={CalendarClock}
            label={t("dsDetailViewDemos.duration")}
            value={t("dsDetailViewDemos.oneYear")}
          />
        </div>
      </SurfaceCard>
    </div>
  );
}

function StatCellDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
      <StatCell icon={Building2} value="248" label={t("dsDetailViewDemos.property")} />
      <StatCell icon={User} value="1,560" label={t("dsDetailViewDemos.client")} accent />
      <StatCell icon={FileText} value="86" label={t("dsDetailViewDemos.contract")} />
      <StatCell icon={TrendingUp} value="92%" label={t("dsDetailViewDemos.occupancy")} accent />
    </div>
  );
}

function DataRowDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg divide-y divide-border/60 rounded-xl border border-border/70 bg-card px-4">
      <DataRow icon={Hash} label={t("dsDetailViewDemos.referenceNumber")} value="REF-2026-0114" />
      <DataRow
        icon={MapPin}
        label={t("dsDetailViewDemos.city")}
        value={t("dsDetailViewDemos.riyadh")}
      />
      <DataRow
        icon={Ruler}
        label={t("dsDetailViewDemos.area")}
        value={`420 ${t("dsDetailViewDemos.sqm")}`}
      />
      <DataRow
        icon={Wallet}
        label={t("dsDetailViewDemos.price")}
        value={<Amount value={1850000} currency="SAR" />}
      />
    </div>
  );
}

function MetricTileDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto grid max-w-2xl gap-3 sm:grid-cols-3">
      <MetricTile
        icon={Wallet}
        value={<Amount value={4250000} currency="SAR" context="kpi" />}
        label={t("dsDetailViewDemos.revenue")}
        accent
        delta={12.4}
      />
      <MetricTile
        icon={FileText}
        value="86"
        label={t("dsDetailViewDemos.newContracts")}
        variant="soft"
        delta={8}
      />
      <MetricTile
        icon={Clock}
        value="37"
        label={t("dsDetailViewDemos.pendingRequests")}
        variant="soft"
        delta={-12}
      />
    </div>
  );
}

function InfoRowDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg space-y-3">
      <InfoRow
        icon={User}
        label={t("dsDetailViewDemos.owner")}
        value={t("dsDetailViewDemos.khalidAlmutairi")}
      />
      <InfoRow icon={Phone} label={t("dsDetailViewDemos.mobile")} value="0551234567" copyable />
      <InfoRow
        icon={Wallet}
        label={t("dsDetailViewDemos.price")}
        value={<Amount value={1850000} currency="SAR" />}
        accent
      />
    </div>
  );
}

function SummaryRowDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg space-y-1 rounded-xl border border-border/70 bg-card p-4">
      <SummaryRow
        icon={Banknote}
        label={t("dsDetailViewDemos.totalBeforeTax")}
        value={<Amount value={85000} currency="SAR" />}
      />
      <SummaryRow
        icon={FileText}
        label={t("dsDetailViewDemos.vat")}
        value={<Amount value={12750} currency="SAR" />}
      />
      <SummaryRow
        icon={Wallet}
        label={t("dsDetailViewDemos.totalDue")}
        value={<Amount value={97750} currency="SAR" />}
        tone="text-primary font-bold"
      />
    </div>
  );
}

function TimelineDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg">
      <Timeline
        items={[
          {
            icon: CheckCircle2,
            title: t("dsDetailViewDemos.contractCreated"),
            meta: t("dsDetailViewDemos.contractCreatedMeta"),
            tone: "done",
          },
          {
            icon: CheckCircle2,
            title: t("dsDetailViewDemos.managementApproval"),
            detail: t("dsDetailViewDemos.afterDocReview"),
            meta: "2026/07/02",
            tone: "done",
          },
          {
            icon: Clock,
            title: t("dsDetailViewDemos.waitingTenantSignature"),
            meta: t("dsDetailViewDemos.sentForSignature"),
            tone: "pending",
          },
          { icon: FileText, title: t("dsDetailViewDemos.activationAndArchiving"), tone: "pending" },
        ]}
      />
    </div>
  );
}

// Category definition
export const detailViewCategory: DsCategory = {
  slug: "detail-view",
  navKey: "dsDetailView",
  description: "dsDetailView.description",
  icon: ScrollText,
  Composite: DetailComposite,
  compositeDescription: "dsDetailView.compositeDescription",
  components: [
    {
      slug: "money",
      name: "Amount",
      title: "dsDetailView.components.money.title",
      description: "dsDetailView.components.money.description",
      icon: Wallet,
      variants: [
        {
          title: "dsDetailView.components.money.variants.sizesAndFormats.title",
          description: "dsDetailView.components.money.variants.sizesAndFormats.description",
          Demo: AmountDemo,
        },
      ],
    },
    {
      slug: "section-title",
      name: "SectionTitle",
      title: "dsDetailView.components.sectionTitle.title",
      description: "dsDetailView.components.sectionTitle.description",
      icon: LayoutList,
      variants: [
        {
          title: "dsDetailView.components.sectionTitle.variants.threeStyles.title",
          description: "dsDetailView.components.sectionTitle.variants.threeStyles.description",
          Demo: SectionTitleDemo,
        },
      ],
    },
    {
      slug: "surface-card",
      name: "SurfaceCard",
      title: "dsDetailView.components.surfaceCard.title",
      description: "dsDetailView.components.surfaceCard.description",
      icon: Table2,
      variants: [
        {
          title: "dsDetailView.components.surfaceCard.variants.detailSection.title",
          description: "dsDetailView.components.surfaceCard.variants.detailSection.description",
          Demo: SurfaceCardDemo,
        },
      ],
    },
    {
      slug: "stat-cell",
      name: "StatCell",
      title: "dsDetailView.components.statCell.title",
      description: "dsDetailView.components.statCell.description",
      icon: Hash,
      variants: [
        {
          title: "dsDetailView.components.statCell.variants.statRow.title",
          description: "dsDetailView.components.statCell.variants.statRow.description",
          Demo: StatCellDemo,
        },
      ],
    },
    {
      slug: "data-row",
      name: "DataRow",
      title: "dsDetailView.components.dataRow.title",
      description: "dsDetailView.components.dataRow.description",
      icon: LayoutList,
      variants: [
        {
          title: "dsDetailView.components.dataRow.variants.dataList.title",
          description: "dsDetailView.components.dataRow.variants.dataList.description",
          Demo: DataRowDemo,
        },
      ],
    },
    {
      slug: "metric-tile",
      name: "MetricTile",
      title: "dsDetailView.components.metricTile.title",
      description: "dsDetailView.components.metricTile.description",
      icon: TrendingUp,
      variants: [
        {
          title: "dsDetailView.components.metricTile.variants.withDelta.title",
          description: "dsDetailView.components.metricTile.variants.withDelta.description",
          Demo: MetricTileDemo,
        },
      ],
    },
    {
      slug: "info-row",
      name: "InfoRow",
      title: "dsDetailView.components.infoRow.title",
      description: "dsDetailView.components.infoRow.description",
      icon: FileText,
      variants: [
        {
          title: "dsDetailView.components.infoRow.variants.cardCopy.title",
          description: "dsDetailView.components.infoRow.variants.cardCopy.description",
          Demo: InfoRowDemo,
        },
      ],
    },
    {
      slug: "summary-row",
      name: "SummaryRow",
      title: "dsDetailView.components.summaryRow.title",
      description: "dsDetailView.components.summaryRow.description",
      icon: Banknote,
      variants: [
        {
          title: "dsDetailView.components.summaryRow.variants.invoiceSummary.title",
          description: "dsDetailView.components.summaryRow.variants.invoiceSummary.description",
          Demo: SummaryRowDemo,
        },
      ],
    },
    {
      slug: "timeline",
      name: "Timeline",
      title: "dsDetailView.components.timeline.title",
      description: "dsDetailView.components.timeline.description",
      icon: CalendarClock,
      variants: [
        {
          title: "dsDetailView.components.timeline.variants.contractPath.title",
          description: "dsDetailView.components.timeline.variants.contractPath.description",
          Demo: TimelineDemo,
        },
      ],
    },
  ],
};
