"use client";

/**
 * @file Design-system demo: NationalIdField with a label and a helper description
 *
 */

import { NationalIdField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function NationalIdDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ nationalId: "" }}>
      <NationalIdField
        name="nationalId"
        label={t("dsIdentityFieldsDemos.nationalId.label")}
        description={t("dsIdentityFieldsDemos.nationalId.description")}
      />
    </DemoForm>
  );
}
