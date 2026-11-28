"use client";

/**
 * @file Design-system category layout: header and component tab nav wrapped around page content
 *
 */

import { CategoryHeader } from "./category-header";
import { CategoryNav } from "./category-nav";
import type { DsCategory } from "../types";

export function CategoryLayout({
  children,
  category,
  basePath,
  currentPath,
}: {
  children: React.ReactNode;
  category: DsCategory;
  basePath: string;
  currentPath: string;
}) {
  return (
    <div className="space-y-6 items-center gap-2 block">
      <CategoryHeader category={category} />
      <CategoryNav category={category} basePath={basePath} currentPath={currentPath} />
      {children}
    </div>
  );
}
