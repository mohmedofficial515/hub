"use client";

/**
 * @file Design-system category registry for tables: full-featured, quick-filter and embedded grids
 *
 */

import { LayoutList, Table2 } from "lucide-react";
import type { DsCategory } from "../types";

import { TablesComposite } from "./composite";
import { FullGridDemo, LeadsGridDemo } from "./data-grid-demos";
import { EmbeddedGridDemo } from "./embedded-grid-demo";

export const tablesCategory: DsCategory = {
  slug: "tables",
  navKey: "dsTables",
  description: "dsTables.description",
  icon: Table2,
  Composite: TablesComposite,
  compositeDescription: "dsTables.compositeDescription",
  components: [
    {
      slug: "data-grid",
      name: "DataGrid",
      title: "dsTables.components.dataGrid.title",
      description: "dsTables.components.dataGrid.description",
      icon: Table2,
      variants: [
        {
          title: "dsTables.components.dataGrid.variants.clientsGrid.title",
          description: "dsTables.components.dataGrid.variants.clientsGrid.description",
          Demo: FullGridDemo,
          full: true,
        },
        {
          title: "dsTables.components.dataGrid.variants.leadsGrid.title",
          description: "dsTables.components.dataGrid.variants.leadsGrid.description",
          Demo: LeadsGridDemo,
          full: true,
        },
      ],
    },
    {
      slug: "embedded-grid",
      name: 'DataGrid frame="none"',
      title: "dsTables.components.embeddedGrid.title",
      description: "dsTables.components.embeddedGrid.description",
      icon: LayoutList,
      variants: [
        {
          title: "dsTables.components.embeddedGrid.variants.embeddedList.title",
          description: "dsTables.components.embeddedGrid.variants.embeddedList.description",
          Demo: EmbeddedGridDemo,
          full: true,
        },
      ],
    },
  ],
};
