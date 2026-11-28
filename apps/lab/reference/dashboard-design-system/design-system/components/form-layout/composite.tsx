"use client";

/**
 * @file Design-system composite for form layout: a complete owner details form with sections
 *
 */

import { z } from "zod";
import {
  AppForm,
  CurrencyField,
  FormActions,
  FormRow,
  FormSection,
  PhoneField,
  SelectField,
  TextField,
} from "@/components/shared/form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function FormLayoutComposite() {
  const { t } = useTranslation();
  return (
    <AppForm
      className="mx-auto max-w-2xl space-y-6"
      schema={z.object({
        ownerName: z.string().trim().min(1, t("dsFormLayoutDemos.validation.ownerNameRequired")),
        ownerPhone: z.string().optional(),
        price: z
          .number({ error: t("dsFormLayoutDemos.validation.priceRequired") })
          .positive(t("dsFormLayoutDemos.validation.pricePositive")),
        city: z.string().optional(),
      })}
      defaultValues={{ ownerName: "", ownerPhone: "", price: undefined, city: "" }}
      onSubmit={async () => {
        await new Promise((resolve) => setTimeout(resolve, 900));
      }}
    >
      <FormSection
        title={t("dsFormLayoutDemos.composite.ownerSectionTitle")}
        description={t("dsFormLayoutDemos.composite.ownerSectionDescription")}
        bare
      >
        <FormRow columns={2}>
          <TextField
            name="ownerName"
            label={t("dsFormLayoutDemos.composite.ownerNameLabel")}
            required
          />
          <PhoneField name="ownerPhone" label={t("dsFormLayoutDemos.composite.ownerPhoneLabel")} />
        </FormRow>
      </FormSection>
      <FormSection title={t("dsFormLayoutDemos.composite.pricingSectionTitle")} bare>
        <FormRow columns={2}>
          <CurrencyField
            name="price"
            currency="SAR"
            label={t("dsFormLayoutDemos.composite.priceLabel")}
            required
          />
          <SelectField
            name="city"
            label={t("dsFormLayoutDemos.composite.cityLabel")}
            options={[
              { value: "riyadh", label: t("dsFormLayoutDemos.options.selectCities.riyadh") },
              { value: "jeddah", label: t("dsFormLayoutDemos.options.selectCities.jeddah") },
            ]}
          />
        </FormRow>
      </FormSection>
      <FormActions
        submitLabel={t("dsFormLayoutDemos.composite.saveButton")}
        cancelLabel={t("dsFormLayoutDemos.composite.cancelButton")}
        onCancel={() => {}}
      />
    </AppForm>
  );
}
