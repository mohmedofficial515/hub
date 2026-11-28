"use client";

/**
 * @file Design-system composite for text fields: a realistic client contact form
 *
 */

import { Mail } from "lucide-react";
import {
  FormRow,
  PasswordField,
  PhoneField,
  TextareaField,
  TextField,
} from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function TextFieldsComposite() {
  const { t } = useTranslation();
  return (
    <DemoForm
      className="mx-auto max-w-2xl space-y-4"
      defaultValues={{
        name: t("dsTextFieldsDemos.composite.defaultName"),
        email: "",
        phone: "",
        password: "",
        notes: "",
      }}
    >
      <FormRow columns={2}>
        <TextField name="name" label={t("dsTextFieldsDemos.composite.nameLabel")} required />
        <PhoneField name="phone" label={t("dsTextFieldsDemos.composite.phoneLabel")} required />
      </FormRow>
      <FormRow columns={2}>
        <TextField
          name="email"
          type="email"
          label={t("dsTextFieldsDemos.composite.emailLabel")}
          placeholder={t("dsTextFieldsDemos.composite.emailPlaceholder")}
          prefix={<Mail className="size-4" />}
        />
        <PasswordField
          name="password"
          label={t("dsTextFieldsDemos.composite.passwordLabel")}
          autoComplete="new-password"
        />
      </FormRow>
      <TextareaField
        name="notes"
        label={t("dsTextFieldsDemos.composite.notesLabel")}
        placeholder={t("dsTextFieldsDemos.composite.notesPlaceholder")}
        rows={3}
        maxLength={300}
      />
    </DemoForm>
  );
}
