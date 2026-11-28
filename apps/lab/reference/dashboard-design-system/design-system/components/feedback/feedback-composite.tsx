/**
 * @file Design-system composite for feedback: a success alert with status badges and an avatar group
 *
 */

import { CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/analytics";
import { useTranslation } from "@/lib/i18n/use-translation";

export function FeedbackComposite() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Alert>
        <CheckCircle2 />
        <AlertTitle>{t("dsFeedbackDemos.contractSavedSuccessfully")}</AlertTitle>
        <AlertDescription>{t("dsFeedbackDemos.copySentForSignature")}</AlertDescription>
      </Alert>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge label={t("dsFeedbackDemos.active")} tone="success" />
        <StatusBadge label={t("dsFeedbackDemos.underReview")} tone="warning" />
        <StatusBadge label={t("dsFeedbackDemos.expired")} tone="destructive" />
        <Badge variant="info">{t("dsFeedbackDemos.new")}</Badge>
        <Badge variant="outline">{t("dsFeedbackDemos.draft")}</Badge>
      </div>
      <div className="flex items-center gap-3">
        <AvatarGroup>
          <Avatar>
            <AvatarFallback>خم</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>سع</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>فه</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>+٥</AvatarGroupCount>
        </AvatarGroup>
        <span className="text-12 text-muted-foreground">{t("dsFeedbackDemos.salesTeam")}</span>
      </div>
    </div>
  );
}
