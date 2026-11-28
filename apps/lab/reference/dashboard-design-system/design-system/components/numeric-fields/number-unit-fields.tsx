"use client";

/**
 * @file Design-system demo: NumberField basics and UnitField with different measurement units
 *
 */

import {
  FormRow,
  NumberField,
  UnitField,
  UNIT_MONTHS,
  UNIT_SQM,
  UNIT_YEARS,
} from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function NumberBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ floors: 2, units: undefined }}>
      <FormRow columns={2}>
        <NumberField
          name="floors"
          label={t("dsNumericFieldsDemos.number.floorsLabel")}
          placeholder="0"
        />
        <NumberField
          name="units"
          label={t("dsNumericFieldsDemos.number.unitsLabel")}
          placeholder="0"
        />
      </FormRow>
    </DemoForm>
  );
}

export function UnitVariantsDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ area: 420, duration: 12, age: 3 }} className="space-y-4">
      <UnitField
        name="area"
        label={t("dsNumericFieldsDemos.unit.areaLabel")}
        unit={UNIT_SQM}
        thousandSeparator
      />
      <FormRow columns={2}>
        <UnitField
          name="duration"
          label={t("dsNumericFieldsDemos.unit.durationLabel")}
          unit={UNIT_MONTHS}
        />
        <UnitField name="age" label={t("dsNumericFieldsDemos.unit.ageLabel")} unit={UNIT_YEARS} />
      </FormRow>
    </DemoForm>
  );
}
