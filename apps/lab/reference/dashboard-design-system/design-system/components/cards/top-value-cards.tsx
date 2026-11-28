"use client";

/**
 * @file Design-system demo: TopValueListCard for top projects, top lands and a single-item list
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { TopValueListCard } from "@/components/analytics";

export function TopValueListCardDemo() {
  const { t } = useTranslation();
  return (
    <TopValueListCard
      currency="SAR"
      title={t("dsCardsDemos.topValueList.highestValueProjects")}
      items={[
        {
          id: "p1",
          title: t("dsCardsDemos.topValueList.project1Title"),
          meta: t("dsCardsDemos.topValueList.project1Meta"),
          value: 184_000_000,
        },
        {
          id: "p2",
          title: t("dsCardsDemos.topValueList.project2Title"),
          meta: t("dsCardsDemos.topValueList.project2Meta"),
          value: 132_500_000,
        },
        {
          id: "p3",
          title: t("dsCardsDemos.topValueList.project3Title"),
          meta: t("dsCardsDemos.topValueList.project3Meta"),
          value: 96_400_000,
        },
        {
          id: "p4",
          title: t("dsCardsDemos.topValueList.project4Title"),
          meta: t("dsCardsDemos.topValueList.project4Meta"),
          value: 61_200_000,
        },
      ]}
    />
  );
}

export function TopValueListCardLandsDemo() {
  const { t } = useTranslation();
  return (
    <TopValueListCard
      currency="SAR"
      title={t("dsCardsDemos.topValueList.highestValueLands")}
      items={[
        {
          id: "l1",
          title: t("dsCardsDemos.topValueList.land1Title"),
          meta: t("dsCardsDemos.topValueList.land1Meta"),
          value: 42_000_000,
        },
        {
          id: "l2",
          title: t("dsCardsDemos.topValueList.land2Title"),
          meta: t("dsCardsDemos.topValueList.land2Meta"),
          value: 18_750_000,
        },
        {
          id: "l3",
          title: t("dsCardsDemos.topValueList.land3Title"),
          meta: t("dsCardsDemos.topValueList.land3Meta"),
          value: 9_300_000,
        },
      ]}
    />
  );
}

export function TopValueListCardSingleDemo() {
  const { t } = useTranslation();
  return (
    <TopValueListCard
      currency="SAR"
      title={t("dsCardsDemos.topValueList.highestValue")}
      items={[
        {
          id: "only",
          title: t("dsCardsDemos.topValueList.onlyProjectTitle"),
          meta: t("dsCardsDemos.topValueList.onlyProjectMeta"),
          value: 7_400_000,
        },
      ]}
    />
  );
}
