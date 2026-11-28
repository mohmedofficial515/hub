"use client";

/**
 * @file Design-system demo: RepeaterField for invoice lines and a PermissionMatrix for role permissions
 *
 */

import { Home, Landmark, ShieldCheck } from "lucide-react";
import {
  CurrencyField,
  NumberField,
  PermissionMatrix,
  RepeaterField,
  TextField,
} from "@/components/shared/form";
import { DemoForm } from "../demo-form";
import { useTranslation } from "@/lib/i18n/use-translation";

const PERM_GROUPS = [
  {
    id: "properties",
    icon: <Home className="size-4" />,
    items: [{ key: "properties.view" }, { key: "properties.edit" }, { key: "properties.delete" }],
  },
  {
    id: "finance",
    icon: <Landmark className="size-4" />,
    items: [{ key: "finance.view" }, { key: "finance.invoice" }, { key: "finance.approve" }],
  },
];

export function RepeaterDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm
      defaultValues={{
        lines: [
          {
            description: t("dsFormLayoutDemos.repeater.defaultDescription"),
            qty: 1,
            unitPrice: 5000,
          },
        ],
      }}
    >
      <RepeaterField
        name="lines"
        label={t("dsFormLayoutDemos.repeater.invoiceLinesLabel")}
        newItem={() => ({ description: "", qty: 1, unitPrice: 0 })}
        minItems={1}
        maxItems={5}
        addLabel={t("dsFormLayoutDemos.repeater.addLineLabel")}
        rowClassName="grid gap-2 sm:grid-cols-[1fr_90px_140px_36px]"
        row={(i) => (
          <>
            <TextField
              name={`lines.${i}.description`}
              srOnlyLabel
              label={t("dsFormLayoutDemos.repeater.descriptionLabel")}
              placeholder={t("dsFormLayoutDemos.repeater.descriptionPlaceholder")}
            />
            <NumberField
              name={`lines.${i}.qty`}
              srOnlyLabel
              label={t("dsFormLayoutDemos.repeater.qtyLabel")}
              placeholder="1"
            />
            <CurrencyField
              name={`lines.${i}.unitPrice`}
              currency="SAR"
              srOnlyLabel
              label={t("dsFormLayoutDemos.repeater.unitPriceLabel")}
            />
          </>
        )}
      />
    </DemoForm>
  );
}

export function PermissionMatrixDemo() {
  const { t } = useTranslation();
  return (
    <DemoForm defaultValues={{ permissions: ["properties.view", "finance.view"] }}>
      <PermissionMatrix
        name="permissions"
        label={
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="size-4 text-primary" />
            {t("dsFormLayoutDemos.permissionMatrix.rolePermissionsLabel")}
          </span>
        }
        groups={PERM_GROUPS.map((g) => ({
          ...g,
          label: t(`dsFormLayoutDemos.permGroups.${g.id}.label`),
          description: t(`dsFormLayoutDemos.permGroups.${g.id}.description`),
          items: g.items.map((i) => ({
            ...i,
            label: t(`dsFormLayoutDemos.permItems.${i.key.replace(".", "")}`),
          })),
        }))}
      />
    </DemoForm>
  );
}
