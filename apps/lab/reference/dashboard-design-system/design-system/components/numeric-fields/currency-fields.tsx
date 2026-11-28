"use client";

/**
 * @file Design-system demo: CurrencyField on its own and as a pair in a two-column form row
 *
 */

import { CurrencyField, FormRow } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function CurrencyBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ price: 1850000 }}>
      <CurrencyField
        currency="SAR"
        name="price"
        label={t("dsNumericFieldsDemos.currency.priceLabel")}
        required
      />
    </DemoForm>
  );
}

export function CurrencyPairDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ annualRent: 85000, deposit: undefined }}>
      <FormRow columns={2}>
        <CurrencyField
          currency="SAR"
          name="annualRent"
          label={t("dsNumericFieldsDemos.currency.annualRentLabel")}
          required
        />
        <CurrencyField
          currency="SAR"
          name="deposit"
          label={t("dsNumericFieldsDemos.currency.depositLabel")}
          description={t("dsNumericFieldsDemos.currency.depositDescription")}
        />
      </FormRow>
    </DemoForm>
  );
}
