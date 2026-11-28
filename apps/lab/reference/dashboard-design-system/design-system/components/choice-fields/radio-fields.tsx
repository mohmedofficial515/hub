"use client";

/**
 * @file Design-system demo: RadioField and RadioCardField as tiles, cards, tabs, pills and icon cards
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { RadioCardField, RadioField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import {
  AGE_OPTIONS,
  AGE_PILLS,
  FUNDING_OPTIONS,
  PAYMENT_OPTIONS,
  PROPERTY_TYPES,
  PROPERTY_TYPE_ICONS,
  REQUEST_TYPES,
} from "./shared";

export function RadioCardTileDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ propertyType: "villa" }}>
      <RadioCardField
        name="propertyType"
        label={t("dsChoiceFieldsDemos.radioCard.propertyTypeLabel")}
        variant="tile"
        columns={4}
        options={PROPERTY_TYPES.map((o) => ({
          ...o,
          label: t(`dsChoiceFieldsDemos.options.propertyTypes.${o.value}`),
        }))}
      />
    </DemoForm>
  );
}

export function RadioCardCardDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ payment: "installments" }}>
      <RadioCardField
        name="payment"
        label={t("dsChoiceFieldsDemos.radioCard.paymentLabel")}
        variant="card"
        columns={3}
        options={PAYMENT_OPTIONS.map((o) => ({
          ...o,
          label: t(`dsChoiceFieldsDemos.options.payments.${o.value}`),
          description: t(`dsChoiceFieldsDemos.options.payments.${o.value}Description`),
        }))}
      />
    </DemoForm>
  );
}

export function RadioCardTabsDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ age: "1-5" }}>
      <RadioCardField
        name="age"
        label={t("dsChoiceFieldsDemos.radioCard.ageLabel")}
        variant="tabs"
        options={AGE_OPTIONS.map((o) => ({
          ...o,
          label: t(`dsChoiceFieldsDemos.options.ages.${o.value}`),
        }))}
      />
    </DemoForm>
  );
}

export function RadioCardYesNoDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ furnished: "yes" }}>
      <RadioCardField
        name="furnished"
        label={t("dsChoiceFieldsDemos.radioCard.furnishedLabel")}
        variant="yes-no"
      />
    </DemoForm>
  );
}

export function RadioDefaultDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ requestType: "buy" }}>
      <RadioField
        name="requestType"
        label={t("dsChoiceFieldsDemos.radio.requestTypeLabel")}
        options={REQUEST_TYPES.map((o) => ({
          ...o,
          label: t(`dsChoiceFieldsDemos.options.requestTypes.${o.value}`),
          description: o.description
            ? t(`dsChoiceFieldsDemos.options.requestTypes.${o.value}Description`)
            : undefined,
        }))}
      />
    </DemoForm>
  );
}

export function RadioCardDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ funding: "bank" }}>
      <RadioField
        name="funding"
        label={t("dsChoiceFieldsDemos.radio.fundingLabel")}
        variant="card"
        columns={3}
        options={FUNDING_OPTIONS.map((o) => ({
          ...o,
          label: t(`dsChoiceFieldsDemos.options.funding.${o.value}`),
          description: t(`dsChoiceFieldsDemos.options.funding.${o.value}Description`),
        }))}
      />
    </DemoForm>
  );
}

export function RadioPillDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ age: "1-5" }}>
      <RadioField
        name="age"
        label={t("dsChoiceFieldsDemos.radio.ageLabel")}
        variant="pill"
        options={AGE_PILLS.map((o) => ({
          ...o,
          label: t(`dsChoiceFieldsDemos.options.ages.${o.value}`),
        }))}
      />
    </DemoForm>
  );
}

export function RadioIconCardDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ propertyKind: "villa" }}>
      <RadioField
        name="propertyKind"
        label={t("dsChoiceFieldsDemos.radio.propertyKindLabel")}
        variant="icon-card"
        columns={3}
        options={PROPERTY_TYPE_ICONS.map((o) => ({
          ...o,
          label: t(`dsChoiceFieldsDemos.options.propertyTypes.${o.value}`),
        }))}
      />
    </DemoForm>
  );
}
