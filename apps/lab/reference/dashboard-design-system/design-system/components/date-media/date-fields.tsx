"use client";

/**
 * @file Design-system demo: DateField in Hijri and Gregorian calendars plus DateRangeField
 *
 */

import { DateField, DateRangeField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function DateHijriDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ availableFrom: "" }}>
      <DateField
        name="availableFrom"
        label={t("dsDateMediaDemos.date.availableFromLabel")}
        calendar="hijri"
        description={t("dsDateMediaDemos.date.availableFromDescription")}
      />
    </DemoForm>
  );
}

export function DateGregorianDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ contractDate: "2026-08-01" }}>
      <DateField
        name="contractDate"
        label={t("dsDateMediaDemos.date.contractDateLabel")}
        required
      />
    </DemoForm>
  );
}

export function DateRangeDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ contractFrom: "", contractTo: "" }}>
      <DateRangeField
        fromName="contractFrom"
        toName="contractTo"
        fromLabel={t("dsDateMediaDemos.dateRange.contractFromLabel")}
        toLabel={t("dsDateMediaDemos.dateRange.contractToLabel")}
      />
    </DemoForm>
  );
}
