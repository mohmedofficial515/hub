"use client";

/**
 * @file Design-system demo: FormStepper in full and compact layouts with step navigation
 *
 */

import * as React from "react";
import { FormStepper, FormStepperNav, type FormStep } from "@/components/shared/form";
import { useTranslation } from "@/lib/i18n/use-translation";

function getSteps(t: (key: string) => string): FormStep[] {
  return [
    {
      key: "basic",
      label: t("dsFormLayoutDemos.steps.basic.label"),
      description: t("dsFormLayoutDemos.steps.basic.description"),
    },
    {
      key: "price",
      label: t("dsFormLayoutDemos.steps.price.label"),
      description: t("dsFormLayoutDemos.steps.price.description"),
    },
    {
      key: "location",
      label: t("dsFormLayoutDemos.steps.location.label"),
      description: t("dsFormLayoutDemos.steps.location.description"),
    },
    {
      key: "media",
      label: t("dsFormLayoutDemos.steps.media.label"),
      description: t("dsFormLayoutDemos.steps.media.description"),
    },
    {
      key: "review",
      label: t("dsFormLayoutDemos.steps.review.label"),
      description: t("dsFormLayoutDemos.steps.review.description"),
    },
  ];
}

export function StepperFullDemo() {
  const { t } = useTranslation();
  const steps = getSteps(t);
  const [current, setCurrent] = React.useState(1);
  const [furthest, setFurthest] = React.useState(1);
  return (
    <div className="space-y-6">
      <FormStepper steps={steps} current={current} furthest={furthest} onStepChange={setCurrent} />
      <FormStepperNav
        current={current}
        total={steps.length}
        onBack={() => setCurrent((s) => Math.max(0, s - 1))}
        onNext={() => {
          const next = Math.min(current + 1, steps.length - 1);
          setCurrent(next);
          setFurthest((f) => Math.max(f, next));
        }}
        submitLabel={t("dsFormLayoutDemos.stepper.publishButton")}
      />
    </div>
  );
}

export function StepperCompactDemo() {
  const { t } = useTranslation();
  const steps = getSteps(t);
  const [current, setCurrent] = React.useState(2);
  return (
    <div className="space-y-4">
      <FormStepper steps={steps} current={current} variant="compact" />
      <FormStepperNav
        current={current}
        total={steps.length}
        onBack={() => setCurrent((s) => Math.max(0, s - 1))}
        onNext={() => setCurrent((s) => Math.min(s + 1, steps.length - 1))}
        submitLabel={t("dsFormLayoutDemos.stepper.finishButton")}
      />
    </div>
  );
}
