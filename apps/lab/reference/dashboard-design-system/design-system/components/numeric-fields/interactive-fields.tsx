"use client";

/**
 * @file Design-system demo: CounterField, SliderField, RangeField and PercentField interactions
 *
 */

import {
  CounterField,
  FormRow,
  PercentField,
  RangeField,
  SliderField,
} from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function CounterBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ rooms: 5, baths: 3 }}>
      <FormRow columns={2}>
        <CounterField
          name="rooms"
          label={t("dsNumericFieldsDemos.counter.roomsLabel")}
          min={0}
          max={12}
        />
        <CounterField
          name="baths"
          label={t("dsNumericFieldsDemos.counter.bathsLabel")}
          min={0}
          max={8}
        />
      </FormRow>
    </DemoForm>
  );
}

export function SliderBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ commission: 2.5 }}>
      <SliderField
        name="commission"
        label={t("dsNumericFieldsDemos.slider.commissionLabel")}
        min={0}
        max={10}
        step={0.5}
        valueSuffix="%"
        showBounds
      />
    </DemoForm>
  );
}

export function SliderPriceDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ maxPrice: 3000000 }}>
      <SliderField
        name="maxPrice"
        label={t("dsNumericFieldsDemos.slider.maxPriceLabel")}
        min={100000}
        max={10000000}
        step={50000}
        showBounds
      />
    </DemoForm>
  );
}

export function RangeCurrencyDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ budgetMin: 1500000, budgetMax: 2500000 }}>
      <RangeField
        fromName="budgetMin"
        toName="budgetMax"
        label={t("dsNumericFieldsDemos.range.budgetRangeLabel")}
        variant="currency"
      />
    </DemoForm>
  );
}

export function RangeNumberDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ areaMin: 200, areaMax: 600 }}>
      <RangeField
        fromName="areaMin"
        toName="areaMax"
        label={t("dsNumericFieldsDemos.range.areaRangeLabel")}
      />
    </DemoForm>
  );
}

export function PercentBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ commission: 2.5, discount: undefined }}>
      <FormRow columns={2}>
        <PercentField name="commission" label={t("dsNumericFieldsDemos.percent.commissionLabel")} />
        <PercentField
          name="discount"
          label={t("dsNumericFieldsDemos.percent.discountLabel")}
          description={t("dsNumericFieldsDemos.percent.discountDescription")}
        />
      </FormRow>
    </DemoForm>
  );
}
