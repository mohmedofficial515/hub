"use client";

/**
 * @file Design-system demo: Badge variants, semantic tones, badges with icons and StatusBadge
 *
 */

import { AlertTriangle, CheckCircle2, Sparkles, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/analytics";
import { useTranslation } from "@/lib/i18n/use-translation";

export function BadgeVariantsDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge>{t("dsFeedbackDemos.default")}</Badge>
      <Badge variant="secondary">{t("dsFeedbackDemos.secondary")}</Badge>
      <Badge variant="outline">{t("dsFeedbackDemos.selected")}</Badge>
      <Badge variant="ghost">{t("dsFeedbackDemos.ghost")}</Badge>
      <Badge variant="destructive">{t("dsFeedbackDemos.destructive")}</Badge>
    </div>
  );
}

export function BadgeSemanticDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge variant="success">{t("dsFeedbackDemos.completed")}</Badge>
      <Badge variant="warning">{t("dsFeedbackDemos.warning")}</Badge>
      <Badge variant="info">{t("dsFeedbackDemos.info")}</Badge>
      <Badge variant="teal">{t("dsFeedbackDemos.special")}</Badge>
    </div>
  );
}

export function BadgeWithIconDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge variant="success" className="gap-1">
        <CheckCircle2 className="size-3" /> {t("dsFeedbackDemos.verified")}
      </Badge>
      <Badge variant="warning" className="gap-1">
        <AlertTriangle className="size-3" /> {t("dsFeedbackDemos.expiringSoon")}
      </Badge>
      <Badge variant="info" className="gap-1">
        <Sparkles className="size-3" /> {t("dsFeedbackDemos.new")}
      </Badge>
      <Badge variant="outline" className="gap-1">
        <Tag className="size-3" /> {t("dsFeedbackDemos.tag")}
      </Badge>
    </div>
  );
}

export function StatusBadgeDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <StatusBadge label={t("dsFeedbackDemos.active")} tone="success" />
      <StatusBadge label={t("dsFeedbackDemos.info")} tone="info" />
      <StatusBadge label={t("dsFeedbackDemos.underReview")} tone="warning" />
      <StatusBadge label={t("dsFeedbackDemos.expired")} tone="destructive" />
      <StatusBadge label={t("dsFeedbackDemos.neutral")} tone="secondary" />
      <StatusBadge label={t("dsFeedbackDemos.planned")} tone="outline" />
    </div>
  );
}
