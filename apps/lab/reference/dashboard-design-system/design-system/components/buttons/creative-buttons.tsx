"use client";

/**
 * @file Design-system demo: creative Button styles with gradients, glow and motion via className
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { ArrowUpRight, Rocket, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CreativeGradientDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button className="border-0 bg-gradient-to-l from-primary via-accent-emerald to-accent-teal text-white shadow-lg shadow-primary/25 transition-all duration-300 hover:shadow-xl hover:shadow-primary/40 hover:brightness-110">
        <Sparkles className="size-4" /> {t("dsButtonsDemos.creative.brandGradient")}
      </Button>
      <Button className="border-0 bg-gradient-to-l from-accent-violet-deep to-accent-violet text-white shadow-lg shadow-accent-violet/25 transition-all duration-300 hover:shadow-xl hover:shadow-accent-violet/40 hover:brightness-110">
        <Wand2 className="size-4" /> {t("dsButtonsDemos.creative.purpleGradient")}
      </Button>
      <Button className="border-0 bg-gradient-to-l from-accent-amber to-accent-amber-deep text-white shadow-lg shadow-accent-amber/25 transition-all duration-300 hover:shadow-xl hover:shadow-accent-amber/40 hover:brightness-110">
        <Rocket className="size-4" /> {t("dsButtonsDemos.creative.orangeGradient")}
      </Button>
    </div>
  );
}

export function CreativeGlowDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 py-2">
      <Button className="shadow-[0_0_24px_-4px_var(--primary)] transition-shadow duration-300 hover:shadow-[0_0_36px_-2px_var(--primary)]">
        {t("dsButtonsDemos.creative.greenGlow")}
      </Button>
      <Button className="bg-primary/10 text-primary shadow-none ring-1 ring-inset ring-primary/30 hover:bg-primary/15 hover:ring-primary/50">
        {t("dsButtonsDemos.creative.softTransparent")}
      </Button>
      <Button
        variant="outline"
        className="border-primary/40 text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground"
      >
        {t("dsButtonsDemos.creative.fillOnHover")}
      </Button>
    </div>
  );
}

export function CreativeMotionDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button className="group gap-2">
        {t("dsButtonsDemos.creative.openReport")}
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
      </Button>
      <Button variant="outline" className="group gap-2">
        <Rocket className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-12" />
        {t("dsButtonsDemos.creative.launchCampaign")}
      </Button>
      <Button className="rounded-full px-6 shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0">
        {t("dsButtonsDemos.creative.elevatedPill")}
      </Button>
      <Button className="relative overflow-hidden shadow-md before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-l before:from-transparent before:via-white/25 before:to-transparent before:transition-transform before:duration-700 hover:before:translate-x-full">
        {t("dsButtonsDemos.creative.movingShine")}
      </Button>
    </div>
  );
}
