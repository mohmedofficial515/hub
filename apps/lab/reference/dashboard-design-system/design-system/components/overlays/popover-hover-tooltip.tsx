"use client";

/**
 * @file Design-system demo: Popover quick actions, a broker HoverCard, and Tooltip on all four sides
 *
 */

import { CreditCard, FileText, SquareArrowOutUpRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTranslation } from "@/lib/i18n/use-translation";

export function PopoverDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex justify-center">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">
            <SquareArrowOutUpRight className="size-4" /> {t("dsOverlaysDemos.quickActions")}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-60">
          <p className="mb-2 text-13 font-semibold">{t("dsOverlaysDemos.propertyActions")}</p>
          <div className="grid gap-1">
            <Button variant="ghost" size="sm" className="justify-start gap-2">
              <FileText className="size-4" /> {t("dsOverlaysDemos.createContract")}
            </Button>
            <Button variant="ghost" size="sm" className="justify-start gap-2">
              <CreditCard className="size-4" /> {t("dsOverlaysDemos.issueInvoice")}
            </Button>
            <Button variant="ghost" size="sm" className="justify-start gap-2">
              <Users className="size-4" /> {t("dsOverlaysDemos.assignToBroker")}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function HoverCardDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex justify-center">
      <HoverCard>
        <HoverCardTrigger asChild>
          <Button variant="link">{t("dsOverlaysDemos.khalidAlmutairi")}</Button>
        </HoverCardTrigger>
        <HoverCardContent className="w-72">
          <div className="flex items-start gap-3">
            <Avatar size="lg">
              <AvatarFallback>خم</AvatarFallback>
            </Avatar>
            <div className="text-13">
              <p className="font-bold">{t("dsOverlaysDemos.khalidAlmutairi")}</p>
              <p className="text-muted-foreground">
                {t("dsOverlaysDemos.certifiedRealEstateBroker")}
              </p>
              <div className="mt-2 flex gap-3 text-12">
                <span>
                  <span className="font-bold text-foreground">48</span> {t("dsOverlaysDemos.deals")}
                </span>
                <span>
                  <span className="font-bold text-foreground">4.8</span>{" "}
                  {t("dsOverlaysDemos.rating")}
                </span>
              </div>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

export function TooltipDemo() {
  const { t } = useTranslation();
  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex items-center justify-center gap-3">
        {(
          [
            [t("dsOverlaysDemos.top"), "top"],
            [t("dsOverlaysDemos.right"), "right"],
            [t("dsOverlaysDemos.bottom"), "bottom"],
            [t("dsOverlaysDemos.left"), "left"],
          ] as const
        ).map(([label, side]) => (
          <Tooltip key={side}>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm">
                {label}
              </Button>
            </TooltipTrigger>
            <TooltipContent side={side}>
              {t("dsOverlaysDemos.tooltipFrom")} {label}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
