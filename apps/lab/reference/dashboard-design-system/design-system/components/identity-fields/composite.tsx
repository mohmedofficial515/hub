"use client";

/**
 * @file Design-system composite for identity fields: a real-estate establishment verification form
 *
 */

import {
  CrNumberField,
  DeedNumberField,
  FormRow,
  IbanField,
  NationalIdField,
  VatNumberField,
} from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function IdentityComposite() {
  const { t } = useTranslation();
  return (
    <DemoForm
      className="mx-auto max-w-2xl space-y-4"
      defaultValues={{ ownerId: "", cr: "", vat: "", iban: "", deed: "" }}
    >
      <FormRow columns={2}>
        <NationalIdField
          name="ownerId"
          label={t("dsIdentityFieldsDemos.composite.ownerIdLabel")}
          required
        />
        <CrNumberField name="cr" label={t("dsIdentityFieldsDemos.composite.crLabel")} required />
      </FormRow>
      <FormRow columns={2}>
        <VatNumberField name="vat" label={t("dsIdentityFieldsDemos.composite.vatLabel")} />
        <DeedNumberField name="deed" label={t("dsIdentityFieldsDemos.composite.deedLabel")} />
      </FormRow>
      <IbanField name="iban" label={t("dsIdentityFieldsDemos.composite.ibanLabel")} />
    </DemoForm>
  );
}
