"use client";

/**
 * @file Design-system demo: ComplianceBar in its basic form and across compliant, pending, urgent states
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { AlertTriangle, Clock, ShieldAlert, ShieldCheck } from "lucide-react";
import { ComplianceBar } from "@/components/analytics";

export function ComplianceBarDemo() {
  const { t } = useTranslation();
  return (
    <ComplianceBar
      message={t("dsCardsDemos.complianceBar.msg1")}
      badges={[
        t("dsCardsDemos.complianceBar.reag"),
        t("dsCardsDemos.complianceBar.zatca"),
        t("dsCardsDemos.complianceBar.ejar"),
      ]}
      syncedAt={t("dsCardsDemos.complianceBar.synced5m")}
    />
  );
}

export function ComplianceMultiStateDemo() {
  const { t } = useTranslation();
  return (
    <div className="space-y-3">
      {/* Verified and compliant */}
      <ComplianceBar
        icon={ShieldCheck}
        message={t("dsCardsDemos.complianceBar.msg2")}
        badges={[t("dsCardsDemos.complianceBar.ejar"), t("dsCardsDemos.complianceBar.housing")]}
        syncedAt={t("dsCardsDemos.complianceBar.synced3m")}
      />
      {/* Pending remarks */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-warning/20 bg-warning/[0.04] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-medium text-foreground">
          <Clock className="size-4 text-warning-strong" />
          {t("dsCardsDemos.complianceBar.msg3")}
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center rounded-full bg-warning/15 px-2 py-0.5 text-11 font-medium text-warning-soft-foreground">
            {t("dsCardsDemos.complianceBar.zatcaReview")}
          </span>
        </div>
        <span aria-hidden className="flex-1" />
        <span className="inline-flex items-center gap-1.5 text-11 text-muted-foreground">
          <Clock className="size-3" /> {t("dsCardsDemos.complianceBar.checked18m")}
        </span>
      </div>
      {/* Urgent action required */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-destructive/20 bg-destructive/[0.04] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-medium text-foreground">
          <ShieldAlert className="size-4 text-destructive" />
          {t("dsCardsDemos.complianceBar.msg4")}
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center rounded-full bg-destructive/15 px-2 py-0.5 text-11 font-medium text-destructive-soft-foreground">
            {t("dsCardsDemos.complianceBar.urgentAction")}
          </span>
        </div>
        <span aria-hidden className="flex-1" />
        <span className="inline-flex items-center gap-1.5 text-11 text-muted-foreground">
          <AlertTriangle className="size-3 text-destructive" />{" "}
          {t("dsCardsDemos.complianceBar.attentionRequired")}
        </span>
      </div>
    </div>
  );
}
