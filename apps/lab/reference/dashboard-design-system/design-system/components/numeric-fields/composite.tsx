"use client";

/**
 * @file Design-system composite for numeric fields: a property pricing panel combining numeric inputs
 *
 */

import {
  CounterField,
  CurrencyField,
  FormRow,
  PercentField,
  RangeField,
  SliderField,
  UnitField,
  UNIT_SQM,
} from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function NumericComposite() {
  const { t } = useTranslation();
  return (
    <DemoForm
      className="mx-auto max-w-2xl space-y-4"
      defaultValues={{
        price: 1850000,
        area: 420,
        commission: 2.5,
        rooms: 5,
        maxBudget: 3000000,
        budgetMin: 1500000,
        budgetMax: 2500000,
      }}
    >
      <FormRow columns={2}>
        <CurrencyField
          currency="SAR"
          name="price"
          label={t("dsNumericFieldsDemos.composite.priceLabel")}
          required
        />
        <UnitField
          name="area"
          label={t("dsNumericFieldsDemos.composite.areaLabel")}
          unit={UNIT_SQM}
          thousandSeparator
        />
      </FormRow>
      <FormRow columns={2}>
        <PercentField
          name="commission"
          label={t("dsNumericFieldsDemos.composite.commissionLabel")}
        />
        <CounterField
          name="rooms"
          label={t("dsNumericFieldsDemos.composite.roomsLabel")}
          min={0}
          max={12}
        />
      </FormRow>
      <RangeField
        fromName="budgetMin"
        toName="budgetMax"
        label={t("dsNumericFieldsDemos.composite.budgetRangeLabel")}
        variant="currency"
      />
      <SliderField
        name="maxBudget"
        label={t("dsNumericFieldsDemos.composite.maxBudgetLabel")}
        min={100000}
        max={10000000}
        step={50000}
        showBounds
      />
    </DemoForm>
  );
}
