/**
 * @file Design-system composite for choice fields: a property request form combining the choice inputs
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import {
  CheckboxGroupField,
  ComboboxField,
  FormRow,
  RadioCardField,
  SwitchField,
} from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { CITY_OPTIONS, FEATURE_OPTIONS, SERVICE_OPTIONS } from "./shared";
export function ChoiceComposite() {
  const { t } = useTranslation();
  return (
    <DemoForm
      className="mx-auto max-w-2xl space-y-4"
      defaultValues={{
        requestType: "buy",
        propertyType: "villa",
        city: "riyadh",
        features: ["pool", "elevator"],
        services: ["water", "electricity"],
        published: true,
      }}
    >
      <RadioCardField
        name="requestType"
        label={t("dsChoiceFieldsDemos.composite.requestTypeLabel")}
        variant="tabs"
        options={[
          { value: "buy", label: t("dsChoiceFieldsDemos.options.requestTypes.buy") },
          { value: "rent", label: t("dsChoiceFieldsDemos.options.requestTypes.rent") },
          { value: "invest", label: t("dsChoiceFieldsDemos.options.requestTypes.invest") },
        ]}
      />
      <RadioCardField
        name="propertyType"
        label={t("dsChoiceFieldsDemos.composite.propertyTypeLabel")}
        variant="tile"
        columns={4}
        options={[
          {
            value: "villa",
            label: t("dsChoiceFieldsDemos.options.propertyTypes.villa"),
          },
          {
            value: "apartment",
            label: t("dsChoiceFieldsDemos.options.propertyTypes.apartment"),
          },
          {
            value: "land",
            label: t("dsChoiceFieldsDemos.options.propertyTypes.land"),
          },
          {
            value: "shop",
            label: t("dsChoiceFieldsDemos.options.propertyTypes.shop"),
          },
        ]}
      />
      <FormRow columns={2}>
        <ComboboxField
          name="city"
          label={t("dsChoiceFieldsDemos.composite.cityLabel")}
          options={CITY_OPTIONS.map((o) => ({
            ...o,
            label: t(`dsChoiceFieldsDemos.options.cities.${o.value}`),
          }))}
          required
        />
        <ComboboxField
          name="features"
          label={t("dsChoiceFieldsDemos.composite.featuresLabel")}
          options={FEATURE_OPTIONS.map((o) => ({
            ...o,
            label: t(`dsChoiceFieldsDemos.options.features.${o.value}`),
          }))}
          multiple
        />
      </FormRow>
      <CheckboxGroupField
        name="services"
        label={t("dsChoiceFieldsDemos.composite.servicesLabel")}
        variant="pills"
        options={SERVICE_OPTIONS.map((o) => ({
          ...o,
          label: t(`dsChoiceFieldsDemos.options.services.${o.value}`),
        }))}
      />
      <SwitchField
        name="published"
        label={t("dsChoiceFieldsDemos.composite.publishedLabel")}
        description={t("dsChoiceFieldsDemos.composite.publishedDescription")}
      />
    </DemoForm>
  );
}
