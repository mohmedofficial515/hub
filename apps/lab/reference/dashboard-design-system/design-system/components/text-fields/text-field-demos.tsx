"use client";

/**
 * @file Design-system demo: TextField basics, prefix and suffix adornments, and field states
 *
 */

import { Mail, Search } from "lucide-react";
import { TextField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function TextFieldBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm
      defaultValues={{ title: t("dsTextFieldsDemos.textField.basicTitle") }}
      className="space-y-4"
    >
      <TextField
        name="title"
        label={t("dsTextFieldsDemos.textField.adTitleLabel")}
        placeholder={t("dsTextFieldsDemos.textField.adTitlePlaceholder")}
        required
      />
      <TextField
        name="district"
        label={t("dsTextFieldsDemos.textField.districtLabel")}
        placeholder={t("dsTextFieldsDemos.textField.districtPlaceholder")}
        description={t("dsTextFieldsDemos.textField.districtDescription")}
      />
    </DemoForm>
  );
}

export function TextFieldPrefixDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ email: "", website: "", search: "" }} className="space-y-4">
      <TextField
        name="email"
        type="email"
        label={t("dsTextFieldsDemos.composite.emailLabel")}
        placeholder={t("dsTextFieldsDemos.composite.emailPlaceholder")}
        prefix={<Mail className="size-4" />}
      />
      <TextField
        name="search"
        type="search"
        label={t("dsTextFieldsDemos.textField.searchLabel")}
        placeholder={t("dsTextFieldsDemos.textField.searchPlaceholder")}
        prefix={<Search className="size-4" />}
      />
    </DemoForm>
  );
}

export function TextFieldStatesDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm
      defaultValues={{
        readonly: t("dsTextFieldsDemos.textField.readonlyDefault"),
        disabled: t("dsTextFieldsDemos.textField.disabledDefault"),
      }}
      className="space-y-4"
    >
      <TextField
        name="readonly"
        label={t("dsTextFieldsDemos.textField.refLabel")}
        readOnly
        description={t("dsTextFieldsDemos.textField.refDescription")}
      />
      <TextField name="disabled" label={t("dsTextFieldsDemos.textField.disabledLabel")} disabled />
    </DemoForm>
  );
}
