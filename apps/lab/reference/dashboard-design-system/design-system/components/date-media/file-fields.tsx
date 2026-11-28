"use client";

/**
 * @file Design-system demo: FileField in gallery, single-file and avatar variants
 *
 */

import { FileField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

export function FileGalleryDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ media: [] }}>
      <FileField
        name="media"
        label={t("dsDateMediaDemos.file.mediaLabel")}
        variant="gallery"
        maxFiles={8}
        description={t("dsDateMediaDemos.file.mediaDescription")}
      />
    </DemoForm>
  );
}

export function FileSingleDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ attachment: [] }}>
      <FileField
        name="attachment"
        label={t("dsDateMediaDemos.file.attachmentLabel")}
        variant="file"
        maxSizeMB={10}
      />
    </DemoForm>
  );
}

export function FileAvatarDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex justify-center">
      <FileField variant="avatar" label={t("dsDateMediaDemos.file.avatarLabel")} />
    </div>
  );
}
