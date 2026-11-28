"use client";

/**
 * @file Design-system demo: FormSheet and CrudFormDialog forms with zod schemas and translated errors
 *
 */

import * as React from "react";
import { z } from "zod";
import { FileSignature } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CrudFormDialog,
  CurrencyField,
  DateField,
  FormRow,
  FormSection,
  FormSheet,
  NationalIdField,
  PercentField,
  PhoneField,
  TextField,
} from "@/components/shared/form";
import { useTranslation } from "@/lib/i18n/use-translation";

// FormSheet
function makeSheetSchema(t: (key: string) => string) {
  return z.object({
    tenantName: z.string().trim().min(1, t("dsFormLayoutDemos.validation.tenantNameRequired")),
    tenantId: z.string().regex(/^[12]\d{9}$/, t("dsFormLayoutDemos.validation.tenantIdInvalid")),
    annualRent: z
      .number({ error: t("dsFormLayoutDemos.validation.annualRentRequired") })
      .positive(t("dsFormLayoutDemos.validation.annualRentPositive")),
    commission: z.number().min(0).max(100).optional(),
    startDate: z.string().min(1, t("dsFormLayoutDemos.validation.startDateRequired")),
  });
}

type SheetValues = z.input<ReturnType<typeof makeSheetSchema>>;

export function FormSheetDemo() {
  const { t } = useTranslation();
  const sheetSchema = makeSheetSchema(t);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [viewOpen, setViewOpen] = React.useState(false);

  const SHEET_FIELDS = (
    <>
      <FormSection bare title={t("dsFormLayoutDemos.formSheet.tenantSectionTitle")}>
        <TextField
          name="tenantName"
          label={t("dsFormLayoutDemos.formSheet.tenantNameLabel")}
          required
        />
        <NationalIdField
          name="tenantId"
          label={t("dsFormLayoutDemos.formSheet.tenantIdLabel")}
          required
        />
      </FormSection>
      <FormSection bare title={t("dsFormLayoutDemos.formSheet.valueDurationSectionTitle")}>
        <FormRow columns={2}>
          <CurrencyField
            name="annualRent"
            currency="SAR"
            label={t("dsFormLayoutDemos.formSheet.annualRentLabel")}
            required
          />
          <PercentField
            name="commission"
            label={t("dsFormLayoutDemos.formSheet.commissionLabel")}
          />
        </FormRow>
        <DateField
          name="startDate"
          label={t("dsFormLayoutDemos.formSheet.startDateLabel")}
          calendar="hijri"
          required
        />
      </FormSection>
    </>
  );

  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button type="button" onClick={() => setCreateOpen(true)}>
        <FileSignature className="size-4" /> {t("dsFormLayoutDemos.formSheet.newContractButton")}
      </Button>
      <Button type="button" variant="ghost" onClick={() => setViewOpen(true)}>
        {t("dsFormLayoutDemos.formSheet.viewOnlyButton")}
      </Button>

      <FormSheet<SheetValues>
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        title={t("dsFormLayoutDemos.formSheet.createTitle")}
        description={t("dsFormLayoutDemos.formSheet.createDescription")}
        icon={<FileSignature className="size-5" />}
        badge={t("dsFormLayoutDemos.formSheet.createBadge")}
        schema={sheetSchema}
        defaultValues={{
          tenantName: "",
          tenantId: "",
          annualRent: undefined as never,
          commission: 2.5,
          startDate: "",
        }}
        onSubmit={() => {}}
      >
        {SHEET_FIELDS}
      </FormSheet>

      <FormSheet<SheetValues>
        open={viewOpen}
        onOpenChange={setViewOpen}
        mode="view"
        rawTitle
        title={t("dsFormLayoutDemos.formSheet.viewTitle")}
        icon={<FileSignature className="size-5" />}
        badge={t("dsFormLayoutDemos.formSheet.viewBadge")}
        defaultValues={{
          tenantName: "خالد المطيري",
          tenantId: "1012345678",
          annualRent: 85000,
          commission: 2.5,
          startDate: "2026-08-01",
        }}
        onSubmit={() => {}}
      >
        {SHEET_FIELDS}
      </FormSheet>
    </div>
  );
}

// CrudFormDialog
function makeClientSchema(t: (key: string) => string) {
  return z.object({
    name: z.string().trim().min(1, t("dsFormLayoutDemos.validation.clientNameRequired")),
    phone: z.string().regex(/^05\d{8}$/, t("dsFormLayoutDemos.validation.phoneInvalid")),
    budget: z
      .number({ error: t("dsFormLayoutDemos.validation.budgetRequired") })
      .positive(t("dsFormLayoutDemos.validation.budgetPositive")),
  });
}

type ClientValues = z.input<ReturnType<typeof makeClientSchema>>;

export function CrudDialogDemo() {
  const { t } = useTranslation();
  const clientSchema = makeClientSchema(t);
  const [addOpen, setAddOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button type="button" onClick={() => setAddOpen(true)}>
        {t("dsFormLayoutDemos.crudDialog.addClientButton")}
      </Button>
      <Button type="button" variant="outline" onClick={() => setEditOpen(true)}>
        {t("dsFormLayoutDemos.crudDialog.editClientButton")}
      </Button>

      <CrudFormDialog<ClientValues>
        open={addOpen}
        onOpenChange={setAddOpen}
        mode="create"
        title={t("dsFormLayoutDemos.crudDialog.createTitle")}
        description={t("dsFormLayoutDemos.crudDialog.createDescription")}
        schema={clientSchema}
        defaultValues={{ name: "", phone: "", budget: undefined as never }}
        onSubmit={() => {}}
        columns={2}
      >
        <TextField name="name" label={t("dsFormLayoutDemos.crudDialog.clientNameLabel")} required />
        <PhoneField
          name="phone"
          label={t("dsFormLayoutDemos.crudDialog.clientPhoneLabel")}
          required
        />
        <CurrencyField
          currency="SAR"
          name="budget"
          label={t("dsFormLayoutDemos.crudDialog.budgetLabel")}
          required
        />
      </CrudFormDialog>

      <CrudFormDialog<ClientValues>
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        title={t("dsFormLayoutDemos.crudDialog.createTitle")}
        schema={clientSchema}
        defaultValues={{ name: "خالد المطيري", phone: "0551234567", budget: 2400000 }}
        onSubmit={() => {}}
        columns={2}
      >
        <TextField name="name" label={t("dsFormLayoutDemos.crudDialog.clientNameLabel")} required />
        <PhoneField
          name="phone"
          label={t("dsFormLayoutDemos.crudDialog.clientPhoneLabel")}
          required
        />
        <CurrencyField
          currency="SAR"
          name="budget"
          label={t("dsFormLayoutDemos.crudDialog.budgetLabel")}
          required
        />
      </CrudFormDialog>
    </div>
  );
}
