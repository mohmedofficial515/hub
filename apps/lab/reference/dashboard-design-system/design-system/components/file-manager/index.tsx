"use client";

/**
 * @file Design-system category registry for file manager: navigation, file actions and progress
 *
 */

import {
  FolderTree as FolderTreeIcon,
  Images,
  LayoutGrid,
  MousePointerClick,
  Route,
  Gauge,
} from "lucide-react";

import type { DsCategory } from "../types";

import { BreadcrumbDemo, ToggleGroupDemo, TreeDemo } from "./navigation";
import { ProgressDemo } from "./progress";
import { ContextMenuDemo, FileCardDemo } from "./file-actions";
import { StorageMeterComposite } from "./storage-meter-composite";

export const fileManagerCategory: DsCategory = {
  slug: "file-manager",
  navKey: "dsFileManager",
  description: "dsFileManager.description",
  icon: FolderTreeIcon,
  Composite: StorageMeterComposite,
  compositeDescription: "dsFileManager.compositeDescription",
  components: [
    {
      slug: "progress",
      name: "Progress",
      title: "dsFileManager.components.progress.title",
      description: "dsFileManager.components.progress.description",
      icon: Gauge,
      variants: [
        {
          title: "dsFileManager.components.progress.variants.differentStates.title",
          description: "dsFileManager.components.progress.variants.differentStates.description",
          Demo: ProgressDemo,
        },
      ],
    },
    {
      slug: "breadcrumb",
      name: "Breadcrumb",
      title: "dsFileManager.components.breadcrumb.title",
      description: "dsFileManager.components.breadcrumb.description",
      icon: Route,
      variants: [
        {
          title: "dsFileManager.components.breadcrumb.variants.folderPath.title",
          description: "dsFileManager.components.breadcrumb.variants.folderPath.description",
          Demo: BreadcrumbDemo,
        },
      ],
    },
    {
      slug: "toggle-group",
      name: "ToggleGroup",
      title: "dsFileManager.components.toggleGroup.title",
      description: "dsFileManager.components.toggleGroup.description",
      icon: LayoutGrid,
      variants: [
        {
          title: "dsFileManager.components.toggleGroup.variants.modes.title",
          description: "dsFileManager.components.toggleGroup.variants.modes.description",
          Demo: ToggleGroupDemo,
        },
      ],
    },
    {
      slug: "tree",
      name: "Tree",
      title: "dsFileManager.components.tree.title",
      description: "dsFileManager.components.tree.description",
      icon: FolderTreeIcon,
      variants: [
        {
          title: "dsFileManager.components.tree.variants.hierarchy.title",
          description: "dsFileManager.components.tree.variants.hierarchy.description",
          Demo: TreeDemo,
        },
      ],
    },
    {
      slug: "context-menu",
      name: "ContextMenu",
      title: "dsFileManager.components.contextMenu.title",
      description: "dsFileManager.components.contextMenu.description",
      icon: MousePointerClick,
      variants: [
        {
          title: "dsFileManager.components.contextMenu.variants.fileActions.title",
          description: "dsFileManager.components.contextMenu.variants.fileActions.description",
          Demo: ContextMenuDemo,
        },
      ],
    },
    {
      slug: "file-card",
      name: "FileCard",
      title: "dsFileManager.components.fileCard.title",
      description: "dsFileManager.components.fileCard.description",
      icon: Images,
      variants: [
        {
          title: "dsFileManager.components.fileCard.variants.grid.title",
          description: "dsFileManager.components.fileCard.variants.grid.description",
          Demo: FileCardDemo,
        },
      ],
    },
  ],
};
