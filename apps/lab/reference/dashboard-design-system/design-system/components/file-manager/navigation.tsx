"use client";

/**
 * @file Design-system demo: file-manager Breadcrumb, a ToggleGroup and a folder Tree
 *
 */

import * as React from "react";
import { Folder, FolderOpen, LayoutGrid, List as ListIcon, Table2, Images } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tree, TreeItem } from "@/components/ui/tree";
import { useTranslation } from "@/lib/i18n/use-translation";

export function BreadcrumbDemo() {
  const { t } = useTranslation();
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink>{t("dsFileManagerDemos.root")}</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink>{t("dsFileManagerDemos.realEstateProjects")}</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink>{t("dsFileManagerDemos.narjesSuburb")}</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{t("dsFileManagerDemos.marketingImages")}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function ToggleGroupDemo() {
  const { t } = useTranslation();
  const [view, setView] = React.useState("grid");
  const items = [
    { v: "grid", icon: LayoutGrid },
    { v: "list", icon: ListIcon },
    { v: "table", icon: Table2 },
    { v: "gallery", icon: Images },
  ];
  return (
    <div className="flex flex-col items-center gap-3">
      <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v)}>
        {items.map((it) => (
          <ToggleGroupItem key={it.v} value={it.v}>
            <it.icon />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p className="text-12 text-muted-foreground">
        {t("dsFileManagerDemos.activeView")}{" "}
        <span className="font-semibold text-foreground">{view}</span>
      </p>
    </div>
  );
}

export function TreeDemo() {
  const { t } = useTranslation();
  const [openA, setOpenA] = React.useState(true);
  const [openB, setOpenB] = React.useState(false);
  return (
    <div className="w-full max-w-xs rounded-xl border border-border/60 bg-card p-2">
      <Tree>
        <TreeItem
          depth={0}
          hasChildren
          expanded={openA}
          icon={
            openA ? (
              <FolderOpen className="text-primary" />
            ) : (
              <Folder className="text-muted-foreground" />
            )
          }
          label={t("dsFileManagerDemos.realEstateProjects")}
          onToggle={() => setOpenA((o) => !o)}
        >
          <TreeItem
            depth={1}
            active
            icon={<FolderOpen className="text-primary" />}
            label={t("dsFileManagerDemos.narjesSuburb")}
          />
          <TreeItem
            depth={1}
            hasChildren
            expanded={openB}
            icon={
              openB ? (
                <FolderOpen className="text-primary" />
              ) : (
                <Folder className="text-muted-foreground" />
              )
            }
            label={t("dsFileManagerDemos.waterfront")}
            onToggle={() => setOpenB((o) => !o)}
          >
            <TreeItem
              depth={2}
              icon={<Folder className="text-muted-foreground" />}
              label={t("dsFileManagerDemos.blueprints")}
            />
          </TreeItem>
        </TreeItem>
        <TreeItem
          depth={0}
          icon={<Folder className="text-muted-foreground" />}
          label={t("dsFileManagerDemos.contractsAndDocs")}
        />
      </Tree>
    </div>
  );
}
