/**
 * @file Design-system composite for date and media fields: dates, colour, files and rating in one form
 *
 */

import {
  ColorField,
  DateField,
  DateRangeField,
  FileField,
  FormRow,
  RatingField,
} from "@/components/shared/form";
import { DemoForm } from "../demo-form";

import { useTranslation } from "@/lib/i18n/use-translation";
import { BRAND_PRESETS, DEFAULT_BRAND_COLOR } from "../../data/demo-swatches";
export function DateMediaComposite() {
  const { t } = useTranslation();
  return (
    <DemoForm
      className="mx-auto max-w-2xl space-y-4"
      defaultValues={{
        availableFrom: "",
        campaignFrom: "",
        campaignTo: "",
        media: [],
        brandColor: DEFAULT_BRAND_COLOR,
        rating: 4,
      }}
    >
      <FormRow columns={2}>
        <DateField
          name="availableFrom"
          label={t("dsDateMediaDemos.composite.availableFromLabel")}
          calendar="hijri"
        />
        <ColorField
          name="brandColor"
          label={t("dsDateMediaDemos.composite.brandColorLabel")}
          presets={BRAND_PRESETS.map((p) => ({
            value: p.value,
            label: t(`dsDateMediaDemos.options.brandPresets.${p.key}`),
          }))}
        />
      </FormRow>
      <DateRangeField
        fromName="campaignFrom"
        toName="campaignTo"
        fromLabel={t("dsDateMediaDemos.composite.campaignFromLabel")}
        toLabel={t("dsDateMediaDemos.composite.campaignToLabel")}
      />
      <FileField
        name="media"
        label={t("dsDateMediaDemos.composite.mediaLabel")}
        variant="gallery"
        maxFiles={6}
      />
      <RatingField name="rating" label={t("dsDateMediaDemos.composite.ratingLabel")} />
    </DemoForm>
  );
}
