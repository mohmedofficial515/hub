"use client";

/**
 * @file Design-system demo: SegmentBar basics, city distribution and listing status breakdowns
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { SegmentBar } from "@/components/analytics";

export function SegmentBarDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg">
      <SegmentBar
        title={t("dsCardsDemos.segmentBar.portfolioDistributionTitle")}
        showLegend
        data={[
          {
            label: t("dsCardsDemos.segmentBar.residential"),
            value: 52,
            color: "var(--accent-emerald)",
          },
          {
            label: t("dsCardsDemos.segmentBar.commercial"),
            value: 26,
            color: "var(--accent-cyan)",
          },
          { label: t("dsCardsDemos.segmentBar.lands"), value: 14, color: "var(--accent-amber)" },
          {
            label: t("dsCardsDemos.segmentBar.industrial"),
            value: 8,
            color: "var(--accent-violet)",
          },
        ]}
      />
    </div>
  );
}

export function SegmentCityDistributionDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg space-y-5">
      <SegmentBar
        title={t("dsCardsDemos.segmentBar.residentialUnitsByCityTitle")}
        showLegend
        data={[
          {
            label: t("dsCardsDemos.composite.cities.riyadh"),
            value: 184,
            color: "var(--accent-emerald-deep)",
          },
          {
            label: t("dsCardsDemos.composite.cities.jeddah"),
            value: 112,
            color: "var(--accent-cyan)",
          },
          {
            label: t("dsCardsDemos.composite.cities.dammam"),
            value: 56,
            color: "var(--accent-violet)",
          },
          {
            label: t("dsCardsDemos.composite.cities.makkahAlmukarramah"),
            value: 38,
            color: "var(--accent-amber)",
          },
          {
            label: t("dsCardsDemos.composite.cities.madinah"),
            value: 22,
            color: "var(--accent-rose)",
          },
          {
            label: t("dsCardsDemos.composite.cities.other"),
            value: 18,
            color: "var(--muted-foreground)",
          },
        ]}
      />
    </div>
  );
}

export function SegmentListingStatusDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <p className="mb-3 text-12 font-semibold text-muted-foreground">
          {t("dsCardsDemos.segmentBar.residentialUnits2025")}
        </p>
        <SegmentBar
          showLegend
          data={[
            { label: t("dsCardsDemos.segmentBar.available"), value: 68, color: "var(--success)" },
            { label: t("dsCardsDemos.segmentBar.negotiation"), value: 22, color: "var(--warning)" },
            { label: t("dsCardsDemos.segmentBar.sold"), value: 31, color: "var(--accent-cyan)" },
            {
              label: t("dsCardsDemos.segmentBar.rented"),
              value: 63,
              color: "var(--accent-violet)",
            },
          ]}
        />
      </div>
      <div>
        <p className="mb-3 text-12 font-semibold text-muted-foreground">
          {t("dsCardsDemos.segmentBar.commercialUnits2025")}
        </p>
        <SegmentBar
          showLegend
          data={[
            { label: t("dsCardsDemos.segmentBar.available"), value: 14, color: "var(--success)" },
            { label: t("dsCardsDemos.segmentBar.negotiation"), value: 8, color: "var(--warning)" },
            { label: t("dsCardsDemos.segmentBar.sold"), value: 18, color: "var(--accent-cyan)" },
            {
              label: t("dsCardsDemos.segmentBar.rented"),
              value: 24,
              color: "var(--accent-violet)",
            },
          ]}
        />
      </div>
    </div>
  );
}
