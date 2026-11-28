"use client";

/**
 * @file Design-system demo: PhoneField empty, and prefilled owner and agent phone fields
 *
 */

import { PhoneField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function PhoneBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ phone: "" }}>
      <PhoneField name="phone" label={t("dsTextFieldsDemos.composite.phoneLabel")} />
    </DemoForm>
  );
}

export function PhoneFilledDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm
      defaultValues={{ ownerPhone: t("dsTextFieldsDemos.phone.ownerPhoneDefault"), agentPhone: "" }}
      className="space-y-4"
    >
      <PhoneField name="ownerPhone" label={t("dsTextFieldsDemos.phone.ownerPhoneLabel")} required />
      <PhoneField
        name="agentPhone"
        label={t("dsTextFieldsDemos.phone.agentPhoneLabel")}
        description={t("dsTextFieldsDemos.phone.agentPhoneDescription")}
      />
    </DemoForm>
  );
}
