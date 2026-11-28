"use client";

/**
 * @file Design-system demo: basic SwitchField, TagsField and YesNoField inside a demo form
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { SwitchField, TagsField, YesNoField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";

export function SwitchBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ published: true, featured: false }} className="space-y-3">
      <SwitchField
        name="published"
        label={t("dsChoiceFieldsDemos.switch.publishedLabel")}
        description={t("dsChoiceFieldsDemos.switch.publishedDescription")}
      />
      <SwitchField
        name="featured"
        label={t("dsChoiceFieldsDemos.switch.featuredLabel")}
        description={t("dsChoiceFieldsDemos.switch.featuredDescription")}
      />
    </DemoForm>
  );
}

export function TagsBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm
      defaultValues={{
        tags: [
          t("dsChoiceFieldsDemos.tagsTags.northFacade"),
          t("dsChoiceFieldsDemos.tagsTags.nearSchools"),
        ],
      }}
    >
      <TagsField
        name="tags"
        label={t("dsChoiceFieldsDemos.tags.tagsLabel")}
        maxTags={6}
        description={t("dsChoiceFieldsDemos.tags.tagsDescription")}
      />
    </DemoForm>
  );
}

export function YesNoBasicDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ hasMortgage: true, negotiable: false }} className="space-y-4">
      <YesNoField name="hasMortgage" label={t("dsChoiceFieldsDemos.yesNo.hasMortgageLabel")} />
      <YesNoField
        name="negotiable"
        label={t("dsChoiceFieldsDemos.yesNo.negotiableLabel")}
        yesLabel={t("dsChoiceFieldsDemos.yesNo.yesLabel")}
        noLabel={t("dsChoiceFieldsDemos.yesNo.noLabel")}
      />
    </DemoForm>
  );
}
