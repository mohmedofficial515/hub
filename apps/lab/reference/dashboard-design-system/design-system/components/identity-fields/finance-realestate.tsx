"use client";

/**
 * @file Design-system demo: IbanField for bank accounts and DeedNumberField for property deeds
 *
 */

import { DeedNumberField, IbanField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function IbanDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ iban: "" }}>
      <IbanField
        name="iban"
        label={t("dsIdentityFieldsDemos.iban.label")}
        description={t("dsIdentityFieldsDemos.iban.description")}
      />
    </DemoForm>
  );
}

export function DeedNumberDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ deed: "" }}>
      <DeedNumberField name="deed" label={t("dsIdentityFieldsDemos.deedNumber.label")} />
    </DemoForm>
  );
}
