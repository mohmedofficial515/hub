"use client";

/**
 * @file Design-system demo: delete-confirmation Dialog and a bottom Drawer with result filters
 *
 */

import { PanelBottom } from "lucide-react";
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
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/lib/i18n/use-translation";

export function DialogDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex justify-center">
      <Dialog>
        <DialogTrigger asChild>
          <Button>{t("dsOverlaysDemos.openDialog")}</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("dsOverlaysDemos.deleteProperty")}</DialogTitle>
            <DialogDescription>{t("dsOverlaysDemos.cannotBeUndone")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{t("dsOverlaysDemos.cancel")}</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="destructive">{t("dsOverlaysDemos.permanentDelete")}</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function DrawerDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex justify-center">
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="outline">
            <PanelBottom className="size-4" /> {t("dsOverlaysDemos.openBottomPanel")}
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          <div className="mx-auto w-full max-w-md">
            <DrawerHeader>
              <DrawerTitle>{t("dsOverlaysDemos.filterResults")}</DrawerTitle>
              <DrawerDescription>{t("dsOverlaysDemos.slidingBottomPanel")}</DrawerDescription>
            </DrawerHeader>
            <div className="grid grid-cols-2 gap-2 px-4">
              <Badge variant="outline" className="justify-center py-1.5">
                {t("dsOverlaysDemos.residential")}
              </Badge>
              <Badge variant="outline" className="justify-center py-1.5">
                {t("dsOverlaysDemos.commercial")}
              </Badge>
              <Badge variant="outline" className="justify-center py-1.5">
                {t("dsOverlaysDemos.lands")}
              </Badge>
              <Badge variant="outline" className="justify-center py-1.5">
                {t("dsOverlaysDemos.industrial")}
              </Badge>
            </div>
            <DrawerFooter>
              <Button>{t("dsOverlaysDemos.apply")}</Button>
              <DrawerClose asChild>
                <Button variant="outline">{t("dsOverlaysDemos.close")}</Button>
              </DrawerClose>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
