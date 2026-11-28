"use client";

/**
 * @file Design-system demo: PasswordField for sign-in and for a new password with a strength meter
 *
 */

import { PasswordField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function PasswordBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ password: "" }}>
      <PasswordField
        name="password"
        label={t("dsTextFieldsDemos.composite.passwordLabel")}
        autoComplete="current-password"
      />
    </DemoForm>
  );
}

export function PasswordStrengthDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ newPassword: "" }}>
      <PasswordField
        name="newPassword"
        label={t("dsTextFieldsDemos.password.newPasswordLabel")}
        autoComplete="new-password"
        showStrength
      />
    </DemoForm>
  );
}
