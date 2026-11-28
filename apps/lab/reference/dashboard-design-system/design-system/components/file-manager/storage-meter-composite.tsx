/**
 * @file Design-system composite for file manager: a storage meter with segmented and total usage bars
 *
 */

import { Progress } from "@/components/ui/progress";
import { SegmentBar } from "@/components/analytics";
import { useTranslation } from "@/lib/i18n/use-translation";
import { HardDrive } from "lucide-react";
export function StorageMeterComposite() {
  const { t } = useTranslation();
  return (
    <div className="w-full max-w-md space-y-4">
      <div className="rounded-xl border border-border/60 bg-card p-3">
        <div className="mb-2 flex items-center gap-2">
          <span className="grid size-7 place-content-center rounded-lg bg-primary/10 text-primary">
            <HardDrive className="size-4" />
          </span>
          <div className="flex-1">
            <p className="text-12 font-semibold text-foreground">
              {t("dsFileManagerDemos.storageSpace")}
            </p>
            <p className="text-10 tabular-nums text-muted-foreground">
              {t("dsFileManagerDemos.usedOf")}
            </p>
          </div>
          <span className="text-sm font-bold tabular-nums text-primary">54%</span>
        </div>
        <SegmentBar
          size="sm"
          showLegend={false}
          data={[
            { label: t("dsFileManagerDemos.images"), value: 22, color: "var(--accent-violet)" },
            { label: t("dsFileManagerDemos.video"), value: 18, color: "var(--accent-rose)" },
            { label: t("dsFileManagerDemos.documents"), value: 9, color: "var(--accent-blue)" },
            { label: t("dsFileManagerDemos.other"), value: 5, color: "var(--muted-foreground)" },
          ]}
        />
      </div>
      <Progress value={54} />
    </div>
  );
}
