"use client";

/**
 * @file Design-system composite for overlays: a row of triggers for dialog, popover and hover card
 *
 */

import { CalendarDays, MousePointerClick, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTranslation } from "@/lib/i18n/use-translation";

export function OverlaysComposite() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Dialog>
        <DialogTrigger asChild>
          <Button>
            <MousePointerClick className="size-4" /> {t("dsOverlaysDemos.openDialog")}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("dsOverlaysDemos.confirmPublish")}</DialogTitle>
            <DialogDescription>{t("dsOverlaysDemos.publishDescription")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{t("dsOverlaysDemos.cancel")}</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button>{t("dsOverlaysDemos.confirmPublishButton")}</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">
            <CalendarDays className="size-4" /> {t("dsOverlaysDemos.popover")}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-56 text-13">
          <p className="font-semibold">{t("dsOverlaysDemos.quickShortcut")}</p>
          <p className="mt-1 text-muted-foreground">
            {t("dsOverlaysDemos.miniContentNextToTrigger")}
          </p>
        </PopoverContent>
      </Popover>

      <HoverCard>
        <HoverCardTrigger asChild>
          <Button variant="ghost">
            <User className="size-4" /> {t("dsOverlaysDemos.hoverCard")}
          </Button>
        </HoverCardTrigger>
        <HoverCardContent className="w-64">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>خم</AvatarFallback>
            </Avatar>
            <div className="text-13">
              <p className="font-semibold">{t("dsOverlaysDemos.khalidAlmutairi")}</p>
              <p className="text-muted-foreground">{t("dsOverlaysDemos.certifiedBrokerRiyadh")}</p>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}
