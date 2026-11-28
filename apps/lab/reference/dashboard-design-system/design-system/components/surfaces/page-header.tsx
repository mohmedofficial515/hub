"use client";

/**
 * @file Design-system demo: analytics PageHeader with an action button, and a plain variant
 *
 */

import { Building2, Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/analytics";
import { useTranslation } from "@/lib/i18n/use-translation";

export function PageHeaderDemo() {
  const { t } = useTranslation();
  return (
    <PageHeader
      icon={Building2}
      title={t("dsSurfacesDemos.realEstate")}
      description={t("dsSurfacesDemos.manageRealEstateRecords")}
      actions={
        <Button className="gap-2">
          <Plus className="size-4" /> {t("dsSurfacesDemos.addRealEstate")}
        </Button>
      }
    />
  );
}

export function PageHeaderPlainDemo() {
  const { t } = useTranslation();
  return (
    <PageHeader
      icon={Wallet}
      title={t("dsSurfacesDemos.financialCenter")}
      description={t("dsSurfacesDemos.unifiedFinancialOverview")}
    />
  );
}
