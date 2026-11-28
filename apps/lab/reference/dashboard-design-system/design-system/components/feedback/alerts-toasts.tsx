"use client";

/**
 * @file Design-system demo: Alert variants and ToastButton triggers for sonner toasts
 *
 */

import { BellRing, CheckCircle2, CircleX, Info, ShieldAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ToastButton } from "@/components/shared/toast-button";
import { useTranslation } from "@/lib/i18n/use-translation";

export function AlertVariantsDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg space-y-3">
      <Alert>
        <Info />
        <AlertTitle>{t("dsFeedbackDemos.info")}</AlertTitle>
        <AlertDescription>{t("dsFeedbackDemos.canEditBeforeSending")}</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <ShieldAlert />
        <AlertTitle>{t("dsFeedbackDemos.warning")}</AlertTitle>
        <AlertDescription>{t("dsFeedbackDemos.cannotBeUndoneAfterSave")}</AlertDescription>
      </Alert>
    </div>
  );
}

export function ToastDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <ToastButton
        variant="outline"
        toastVariant="success"
        toastDescription={t("dsFeedbackDemos.changesSavedSuccessfully")}
      >
        <CheckCircle2 className="size-4" /> {t("dsFeedbackDemos.completed")}
      </ToastButton>

      <ToastButton
        variant="outline"
        toastVariant="error"
        toastDescription={t("dsFeedbackDemos.failedToSaveData")}
      >
        <CircleX className="size-4" /> {t("dsFeedbackDemos.destructive")}
      </ToastButton>

      <ToastButton
        variant="outline"
        toastVariant="info"
        toastDescription={t("dsFeedbackDemos.youHave3ContractsExpiring")}
      >
        <Info className="size-4" /> {t("dsFeedbackDemos.info")}
      </ToastButton>

      <ToastButton
        variant="outline"
        toastVariant="default"
        toastDescription={t("dsFeedbackDemos.clientWillReceiveNotification")}
        toastIcon={<BellRing className="size-5 text-warning-strong drop-shadow-sm shrink-0" />}
        toastClassName="!bg-warning/10 !border-warning/20 !text-warning-soft-foreground backdrop-blur-xl"
      >
        <BellRing className="size-4" /> {t("dsFeedbackDemos.withAction")}
      </ToastButton>
    </div>
  );
}
