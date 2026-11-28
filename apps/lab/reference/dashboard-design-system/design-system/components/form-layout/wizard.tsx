"use client";

/**
 * @file Design-system demo: property publishing FormWizard with per-step validation and a review step
 *
 */

import { z } from "zod";
import { Home, Landmark, MapPinned } from "lucide-react";
import {
  CurrencyField,
  FormRow,
  FormWizard,
  SelectField,
  TextField,
  useAppForm,
  useWatch,
  type FormWizardStep,
} from "@/components/shared/form";
import { useTranslation } from "@/lib/i18n/use-translation";

function makeWizardSchema(t: (key: string) => string) {
  return z.object({
    propertyType: z.string().min(1, t("dsFormLayoutDemos.validation.propertyTypeRequired")),
    title: z.string().trim().min(1, t("dsFormLayoutDemos.validation.titleRequired")),
    price: z
      .number({ error: t("dsFormLayoutDemos.validation.wizardPriceRequired") })
      .positive(t("dsFormLayoutDemos.validation.wizardPricePositive")),
    city: z.string().min(1, t("dsFormLayoutDemos.validation.cityRequired")),
  });
}

type WizardValues = z.input<ReturnType<typeof makeWizardSchema>>;

function getWizardSteps(t: (key: string) => string): FormWizardStep<WizardValues>[] {
  return [
    {
      key: "type",
      title: t("dsFormLayoutDemos.wizard.typeTitle"),
      description: t("dsFormLayoutDemos.wizard.typeDescription"),
      icon: Home,
      fields: ["propertyType", "title"],
      render: () => (
        <>
          <SelectField
            name="propertyType"
            label={t("dsFormLayoutDemos.wizard.propertyTypeLabel")}
            required
            options={[
              { value: "villa", label: t("dsFormLayoutDemos.options.propertyTypes.villa") },
              { value: "apartment", label: t("dsFormLayoutDemos.options.propertyTypes.apartment") },
              { value: "land", label: t("dsFormLayoutDemos.options.propertyTypes.land") },
              { value: "shop", label: t("dsFormLayoutDemos.options.propertyTypes.shop") },
            ]}
          />
          <TextField name="title" label={t("dsFormLayoutDemos.wizard.titleLabel")} required />
        </>
      ),
    },
    {
      key: "price",
      title: t("dsFormLayoutDemos.wizard.priceTitle"),
      description: t("dsFormLayoutDemos.wizard.priceDescription"),
      icon: Landmark,
      fields: ["price", "city"],
      render: () => (
        <FormRow columns={2}>
          <CurrencyField
            currency="SAR"
            name="price"
            label={t("dsFormLayoutDemos.wizard.priceLabel")}
            required
          />
          <SelectField
            name="city"
            label={t("dsFormLayoutDemos.wizard.cityLabel")}
            required
            options={[
              { value: "riyadh", label: t("dsFormLayoutDemos.options.cities.riyadh") },
              { value: "jeddah", label: t("dsFormLayoutDemos.options.cities.jeddah") },
              { value: "dammam", label: t("dsFormLayoutDemos.options.cities.dammam") },
            ]}
          />
        </FormRow>
      ),
    },
    {
      key: "review",
      title: t("dsFormLayoutDemos.wizard.reviewTitle"),
      description: t("dsFormLayoutDemos.wizard.reviewDescription"),
      icon: MapPinned,
      render: () => <WizardReview />,
    },
  ];
}

function WizardReview() {
  const { t } = useTranslation();
  const values = useWatch() as WizardValues;
  return (
    <div className="rounded-xl border border-dashed border-primary/30 bg-primary/[0.03] p-4 text-13">
      <p className="mb-2 font-semibold text-primary">
        {t("dsFormLayoutDemos.wizard.reviewSummaryTitle")}
      </p>
      <dl className="grid grid-cols-2 gap-y-1.5 text-muted-foreground">
        <dt>{t("dsFormLayoutDemos.wizard.reviewType")}</dt>
        <dd className="font-medium text-foreground">{String(values.propertyType || "—")}</dd>
        <dt>{t("dsFormLayoutDemos.wizard.reviewTitle2")}</dt>
        <dd className="font-medium text-foreground">{values.title || "—"}</dd>
        <dt>{t("dsFormLayoutDemos.wizard.reviewPrice")}</dt>
        <dd className="font-medium text-foreground">
          {values.price ? Number(values.price).toLocaleString("en-US") : "—"}
        </dd>
        <dt>{t("dsFormLayoutDemos.wizard.reviewCity")}</dt>
        <dd className="font-medium text-foreground">{String(values.city || "—")}</dd>
      </dl>
    </div>
  );
}

export function FormWizardDemo() {
  const { t } = useTranslation();
  const wizardSchema = makeWizardSchema(t);
  const wizardSteps = getWizardSteps(t);
  const form = useAppForm<WizardValues>({
    schema: wizardSchema,
    defaultValues: { propertyType: "villa", title: "", price: undefined as never, city: "" },
  });
  return (
    <FormWizard
      form={form}
      steps={wizardSteps}
      onSubmit={() => {}}
      submitLabel={t("dsFormLayoutDemos.wizard.publishButton")}
    />
  );
}
