"use client";

/**
 * @file Design-system demo: SelectField plus single and multiple ComboboxField selection
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { ComboboxField, FormRow, SelectField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { CITY_OPTIONS, FEATURE_OPTIONS, STATUS_OPTIONS } from "./shared";

export function SelectBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ status: "active", cycle: "" }}>
      <FormRow columns={2}>
        <SelectField
          name="status"
          label={t("dsChoiceFieldsDemos.select.statusLabel")}
          options={STATUS_OPTIONS.map((o) => ({
            ...o,
            label: t(`dsChoiceFieldsDemos.options.statuses.${o.value}`),
          }))}
        />
        <SelectField
          name="cycle"
          label={t("dsChoiceFieldsDemos.select.cycleLabel")}
          placeholder={t("dsChoiceFieldsDemos.select.cyclePlaceholder")}
          options={[
            { value: "monthly", label: t("dsChoiceFieldsDemos.options.cycles.monthly") },
            { value: "quarterly", label: t("dsChoiceFieldsDemos.options.cycles.quarterly") },
            { value: "yearly", label: t("dsChoiceFieldsDemos.options.cycles.yearly") },
          ]}
        />
      </FormRow>
    </DemoForm>
  );
}

export function ComboboxSingleDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ city: "riyadh" }}>
      <ComboboxField
        name="city"
        label={t("dsChoiceFieldsDemos.combobox.cityLabel")}
        options={CITY_OPTIONS.map((o) => ({
          ...o,
          label: t(`dsChoiceFieldsDemos.options.cities.${o.value}`),
        }))}
        required
      />
    </DemoForm>
  );
}

export function ComboboxMultipleDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ features: ["pool", "elevator"] }}>
      <ComboboxField
        name="features"
        label={t("dsChoiceFieldsDemos.combobox.featuresLabel")}
        options={FEATURE_OPTIONS.map((o) => ({
          ...o,
          label: t(`dsChoiceFieldsDemos.options.features.${o.value}`),
        }))}
        multiple
        placeholder={t("dsChoiceFieldsDemos.combobox.featuresPlaceholder")}
      />
    </DemoForm>
  );
}
