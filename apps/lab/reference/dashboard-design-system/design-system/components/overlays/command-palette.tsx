"use client";

/**
 * @file Design-system demo: Command palette with search, navigation and action groups
 *
 */

import { Building2, FileText, Layers, Search, Users } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useTranslation } from "@/lib/i18n/use-translation";

export function CommandDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-md rounded-xl border border-border/70 shadow-sm">
      <Command>
        <CommandInput placeholder={t("dsOverlaysDemos.searchPageOrAction")} />
        <CommandList>
          <CommandEmpty>{t("dsOverlaysDemos.noResults")}</CommandEmpty>
          <CommandGroup heading={t("dsOverlaysDemos.navigation")}>
            <CommandItem>
              <Building2 className="size-4" /> {t("dsOverlaysDemos.realEstate")}
            </CommandItem>
            <CommandItem>
              <Users className="size-4" /> {t("dsOverlaysDemos.clients")}
            </CommandItem>
            <CommandItem>
              <Layers className="size-4" /> {t("dsOverlaysDemos.projects")}
            </CommandItem>
          </CommandGroup>
          <CommandGroup heading={t("dsOverlaysDemos.actions")}>
            <CommandItem>
              <Search className="size-4" /> {t("dsOverlaysDemos.advancedSearch")}
            </CommandItem>
            <CommandItem>
              <FileText className="size-4" /> {t("dsOverlaysDemos.newContract")}
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  );
}
