"use client";

/**
 * @file Design-system demo: CheckboxField and CheckboxGroupField in columns, pills and searchable modes
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { CheckboxField, CheckboxGroupField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { FEATURE_OPTIONS, SERVICE_OPTIONS } from "./shared";

export function CheckboxBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ terms: false, marketing: true }} className="space-y-3">
      <CheckboxField
        name="terms"
        label={t("dsChoiceFieldsDemos.checkbox.termsLabel")}
        description={t("dsChoiceFieldsDemos.checkbox.termsDescription")}
      />
      <CheckboxField name="marketing" label={t("dsChoiceFieldsDemos.checkbox.marketingLabel")} />
    </DemoForm>
  );
}

export function CheckboxGroupColumnsDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ amenities: ["parking"] }}>
      <CheckboxGroupField
        name="amenities"
        label={t("dsChoiceFieldsDemos.checkbox.amenitiesLabel")}
        columns={2}
        options={[
          {
            value: "parking",
            label: t("dsChoiceFieldsDemos.options.amenities.parking"),
            description: t("dsChoiceFieldsDemos.options.amenities.parkingDescription"),
          },
          {
            value: "security",
            label: t("dsChoiceFieldsDemos.options.amenities.security"),
            description: t("dsChoiceFieldsDemos.options.amenities.securityDescription"),
          },
          {
            value: "gym",
            label: t("dsChoiceFieldsDemos.options.amenities.gym"),
            description: t("dsChoiceFieldsDemos.options.amenities.gymDescription"),
          },
          {
            value: "playground",
            label: t("dsChoiceFieldsDemos.options.amenities.playground"),
            description: t("dsChoiceFieldsDemos.options.amenities.playgroundDescription"),
          },
        ]}
      />
    </DemoForm>
  );
}

export function CheckboxGroupPillsDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ services: ["water", "electricity"] }}>
      <CheckboxGroupField
        name="services"
        label={t("dsChoiceFieldsDemos.checkbox.servicesLabel")}
        variant="pills"
        options={SERVICE_OPTIONS.map((o) => ({
          ...o,
          label: t(`dsChoiceFieldsDemos.options.services.${o.value}`),
        }))}
      />
    </DemoForm>
  );
}

export function CheckboxGroupSearchableDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ features: ["pool"] }}>
      <CheckboxGroupField
        name="features"
        label={t("dsChoiceFieldsDemos.checkbox.featuresLabel")}
        variant="pills"
        searchable
        options={[
          ...FEATURE_OPTIONS,
          { value: "maid", label: "غرفة خادمة" },
          { value: "driver", label: "غرفة سائق" },
          { value: "solar", label: "طاقة شمسية" },
          { value: "gym", label: "نادٍ رياضي" },
        ].map((o) => ({ ...o, label: t(`dsChoiceFieldsDemos.options.features.${o.value}`) }))}
      />
    </DemoForm>
  );
}
