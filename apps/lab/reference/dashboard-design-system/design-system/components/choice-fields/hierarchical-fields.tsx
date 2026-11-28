"use client";

/**
 * @file Design-system demo: HierarchicalSelectField in columns, accordion, searchable and loading modes
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { HierarchicalSelectField } from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { DEPARTMENT_GROUPS, HIERARCHY_GROUPS } from "./shared";

export function HierarchicalDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ propertyKind: "villa" }}>
      <HierarchicalSelectField
        name="propertyKind"
        label={t("dsChoiceFieldsDemos.hierarchical.propertyKindLabel")}
        groups={HIERARCHY_GROUPS.map((g) => ({
          ...g,
          label: t(`dsChoiceFieldsDemos.options.hierarchyGroups.${g.id}`),
          options: g.options.map((o) => ({
            ...o,
            label:
              o.value in ["villa", "apartment", "shop", "warehouse", "office"]
                ? t(`dsChoiceFieldsDemos.options.propertyTypes.${o.value}`)
                : t(`dsChoiceFieldsDemos.options.hierarchyItems.${o.value}`) || o.label,
          })),
        }))}
      />
    </DemoForm>
  );
}

export function HierarchicalColumnsDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ assignee: "u3" }}>
      <HierarchicalSelectField
        name="assignee"
        label={t("dsChoiceFieldsDemos.hierarchical.assigneeLabel")}
        variant="columns"
        groups={DEPARTMENT_GROUPS.map((g) => ({
          ...g,
          label: t(`dsChoiceFieldsDemos.options.departmentGroups.${g.id}`),
          options: g.options.map((o) => ({
            ...o,
            label: t(`dsChoiceFieldsDemos.options.employees.${o.value}`),
          })),
        }))}
      />
    </DemoForm>
  );
}

export function HierarchicalAccordionDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ assignee: "u11" }}>
      <HierarchicalSelectField
        name="assignee"
        label={t("dsChoiceFieldsDemos.hierarchical.assigneeLabel")}
        variant="accordion"
        groups={DEPARTMENT_GROUPS.map((g) => ({
          ...g,
          label: t(`dsChoiceFieldsDemos.options.departmentGroups.${g.id}`),
          options: g.options.map((o) => ({
            ...o,
            label: t(`dsChoiceFieldsDemos.options.employees.${o.value}`),
          })),
        }))}
      />
    </DemoForm>
  );
}

export function HierarchicalSearchableDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ assignee: "" }}>
      <HierarchicalSelectField
        name="assignee"
        label={t("dsChoiceFieldsDemos.hierarchical.assigneeLabel")}
        variant="columns"
        searchable
        groups={DEPARTMENT_GROUPS.map((g) => ({
          ...g,
          label: t(`dsChoiceFieldsDemos.options.departmentGroups.${g.id}`),
          options: g.options.map((o) => ({
            ...o,
            label: t(`dsChoiceFieldsDemos.options.employees.${o.value}`),
          })),
        }))}
        description={t("dsChoiceFieldsDemos.hierarchical.assigneeSearchableDescription")}
      />
    </DemoForm>
  );
}

export function HierarchicalLoadingDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ propertyKind: "" }}>
      <HierarchicalSelectField
        name="propertyKind"
        label={t("dsChoiceFieldsDemos.hierarchical.propertyKindLabel")}
        loading
        groups={HIERARCHY_GROUPS.map((g) => ({
          ...g,
          label: t(`dsChoiceFieldsDemos.options.hierarchyGroups.${g.id}`),
          options: g.options.map((o) => ({
            ...o,
            label:
              o.value in ["villa", "apartment", "shop", "warehouse", "office"]
                ? t(`dsChoiceFieldsDemos.options.propertyTypes.${o.value}`)
                : t(`dsChoiceFieldsDemos.options.hierarchyItems.${o.value}`) || o.label,
          })),
        }))}
        description={t("dsChoiceFieldsDemos.hierarchical.propertyKindLoadingDescription")}
      />
    </DemoForm>
  );
}
