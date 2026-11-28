/**
 * @file Component metadata builder: turns a registry entry into a Markdown card ready to paste
 * @description Pure string builder (no JSX, no state). Labels arrive already translated from the
 * caller, so no UI text is hardcoded here.
 *
 */

import type { DsCategory, DsComponent, DsVariant } from "../components/types";
import { DS_IMPORT_PATHS } from "../components/import-paths";

/** Card row labels, already translated. */
export interface ComponentMetaLabels {
  component: string;
  category: string;
  slug: string;
  variant: string;
  variantsCount: string;
  importPath: string;
  route: string;
  description: string;
  variantsList: string;
}

export interface ComponentMetaInput {
  category: DsCategory;
  component: DsComponent;
  /** The variant, when copying from a specific demo. */
  variant?: DsVariant;
  /** Display name of the category (translated from `nav.items`). */
  categoryTitle: string;
  locale: string;
  labels: ComponentMetaLabels;
}

/** One Markdown table row; rows without a value are dropped. */
function row(label: string, value: string | undefined): string | null {
  return value ? `| ${label} | ${value} |` : null;
}

/**
 * Primary identifier inside `component.name`.
 *
 * Some registry entries use compound names (`Button size="icon"`,
 * `FormSection + FormRow + FormActions`), so the first component is used to look up the
 * import path. Names that do not start with a PascalCase identifier (`toast (sonner)`)
 * get no import line rather than a guessed one.
 */
function primaryIdentifier(name: string): string | undefined {
  return /^[A-Z][A-Za-z0-9]*/.exec(name)?.[0];
}

/**
 * Builds the full Markdown card for a component.
 *
 * The card describes the component itself: code name, category, catalogue route, real import
 * line and variants. It deliberately omits demo code; it is for reference, not copy-paste.
 */
export function buildComponentMeta({
  category,
  component,
  variant,
  categoryTitle,
  locale,
  labels,
}: ComponentMetaInput): string {
  const identifier = primaryIdentifier(component.name);
  const importPath = identifier ? DS_IMPORT_PATHS[identifier] : undefined;
  const route = `/${locale}/design-system/${category.slug}/${component.slug}`;

  const rows = [
    row(labels.component, `\`${component.name}\``),
    row(labels.category, `${categoryTitle} (\`${category.slug}\`)`),
    row(labels.slug, `\`${component.slug}\``),
    variant ? row(labels.variant, variant.title) : null,
    row(labels.variantsCount, String(component.variants.length)),
    importPath ? row(labels.importPath, `\`import { ${identifier} } from "${importPath}"\``) : null,
    row(labels.route, `\`${route}\``),
  ].filter((r): r is string => r !== null);

  const lines = [
    `## ${component.title} — \`${component.name}\``,
    "",
    `| — | — |`,
    `| --- | --- |`,
    ...rows,
  ];

  const description = variant?.description ?? component.description;
  if (description) lines.push("", `**${labels.description}:** ${description}`);

  if (!variant && component.variants.length > 1) {
    lines.push("", `**${labels.variantsList}:**`, ...component.variants.map((v) => `- ${v.title}`));
  }

  return lines.join("\n");
}
