"use client";

/**
 * @file Design-system demo: TextareaField basics and a length-limited textarea with a counter
 *
 */

import { TextareaField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function TextareaBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ description: "" }}>
      <TextareaField
        name="description"
        label={t("dsTextFieldsDemos.textarea.descLabel")}
        placeholder={t("dsTextFieldsDemos.textarea.descPlaceholder")}
        rows={4}
      />
    </DemoForm>
  );
}

export function TextareaCounterDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ summary: t("dsTextFieldsDemos.textarea.summaryDefault") }}>
      <TextareaField
        name="summary"
        label={t("dsTextFieldsDemos.textarea.summaryLabel")}
        rows={3}
        maxLength={160}
      />
    </DemoForm>
  );
}
