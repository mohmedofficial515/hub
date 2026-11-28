"use client";

/**
 * @file Design-system demo: CrNumberField and VatNumberField for Saudi business identifiers
 *
 */

import { CrNumberField, VatNumberField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function CrNumberDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ cr: "" }}>
      <CrNumberField
        name="cr"
        label={t("dsIdentityFieldsDemos.crNumber.label")}
        description={t("dsIdentityFieldsDemos.crNumber.description")}
      />
    </DemoForm>
  );
}

export function VatNumberDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ vat: "" }}>
      <VatNumberField
        name="vat"
        label={t("dsIdentityFieldsDemos.vatNumber.label")}
        description={t("dsIdentityFieldsDemos.vatNumber.description")}
      />
    </DemoForm>
  );
}
