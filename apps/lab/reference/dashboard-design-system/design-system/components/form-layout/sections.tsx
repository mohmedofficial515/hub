"use client";

/**
 * @file Design-system demo: FormSection, FormRow and FormActions composing a sectioned form
 *
 */

import {
  CurrencyField,
  FormRow,
  FormSection,
  PhoneField,
  TextField,
} from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function SectionRowDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm className="space-y-6" defaultValues={{ name: "", phone: "", price: undefined }}>
      <FormSection
        title={t("dsFormLayoutDemos.sectionRow.sectionTitle")}
        description={t("dsFormLayoutDemos.sectionRow.sectionDescription")}
      >
        <FormRow columns={2}>
          <TextField name="name" label={t("dsFormLayoutDemos.sectionRow.nameLabel")} />
          <PhoneField name="phone" label={t("dsFormLayoutDemos.sectionRow.phoneLabel")} />
        </FormRow>
        <CurrencyField
          currency="SAR"
          name="price"
          label={t("dsFormLayoutDemos.sectionRow.priceLabel")}
        />
      </FormSection>
    </DemoForm>
  );
}
