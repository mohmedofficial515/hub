"use client";

/**
 * @file Design-system demo: ColorField with brand presets and a basic RatingField
 *
 */

import { ColorField, RatingField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";
import { BRAND_PRESETS, DEFAULT_BRAND_COLOR } from "../../data/demo-swatches";

export function ColorPresetsDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ brandColor: DEFAULT_BRAND_COLOR }}>
      <ColorField
        name="brandColor"
        label={t("dsDateMediaDemos.color.brandColorLabel")}
        presets={BRAND_PRESETS.map((p) => ({
          value: p.value,
          label: t(`dsDateMediaDemos.options.brandPresets.${p.key}`),
        }))}
        description={t("dsDateMediaDemos.color.brandColorDescription")}
      />
    </DemoForm>
  );
}

export function RatingBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ brokerRating: 4, serviceRating: 0 }} className="space-y-4">
      <RatingField name="brokerRating" label={t("dsDateMediaDemos.rating.brokerRatingLabel")} />
      <RatingField
        name="serviceRating"
        label={t("dsDateMediaDemos.rating.serviceRatingLabel")}
        description={t("dsDateMediaDemos.rating.serviceRatingDescription")}
      />
    </DemoForm>
  );
}
