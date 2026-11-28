"use client";

/**
 * @file Design-system category registry for form layout: sections, steppers, wizard, dialogs, sheets
 *
 */

import {
  LayoutList,
  ListPlus,
  PanelLeft,
  Rows3,
  ShieldCheck,
  SquareStack,
  Wand2,
} from "lucide-react";
import type { DsCategory } from "../types";

import { FormLayoutComposite } from "./composite";
import { SectionRowDemo } from "./sections";
import { StepperCompactDemo, StepperFullDemo } from "./steppers";
import { PermissionMatrixDemo, RepeaterDemo } from "./advanced-fields";
import { CrudDialogDemo, FormSheetDemo } from "./dialogs-sheets";
import { FormWizardDemo } from "./wizard";

export const formLayoutCategory: DsCategory = {
  slug: "form-layout",
  navKey: "dsFormLayout",
  description: "dsFormLayout.description",
  icon: LayoutList,
  Composite: FormLayoutComposite,
  compositeDescription: "dsFormLayout.compositeDescription",
  components: [
    {
      slug: "form-section",
      name: "FormSection + FormRow + FormActions",
      title: "dsFormLayout.components.formSection.title",
      description: "dsFormLayout.components.formSection.description",
      icon: LayoutList,
      variants: [
        {
          title: "dsFormLayout.components.formSection.variants.basic.title",
          description: "dsFormLayout.components.formSection.variants.basic.description",
          Demo: SectionRowDemo,
        },
      ],
    },
    {
      slug: "form-stepper",
      name: "FormStepper + FormStepperNav",
      title: "dsFormLayout.components.formStepper.title",
      description: "dsFormLayout.components.formStepper.description",
      icon: Rows3,
      variants: [
        {
          title: "dsFormLayout.components.formStepper.variants.full.title",
          description: "dsFormLayout.components.formStepper.variants.full.description",
          Demo: StepperFullDemo,
          full: true,
        },
        {
          title: "dsFormLayout.components.formStepper.variants.compact.title",
          description: "dsFormLayout.components.formStepper.variants.compact.description",
          Demo: StepperCompactDemo,
        },
      ],
    },
    {
      slug: "form-wizard",
      name: "FormWizard",
      title: "dsFormLayout.components.formWizard.title",
      description: "dsFormLayout.components.formWizard.description",
      icon: Wand2,
      variants: [
        {
          title: "dsFormLayout.components.formWizard.variants.basic.title",
          description: "dsFormLayout.components.formWizard.variants.basic.description",
          Demo: FormWizardDemo,
          full: true,
        },
      ],
    },
    {
      slug: "repeater-field",
      name: "RepeaterField",
      title: "dsFormLayout.components.repeaterField.title",
      description: "dsFormLayout.components.repeaterField.description",
      icon: ListPlus,
      variants: [
        {
          title: "dsFormLayout.components.repeaterField.variants.basic.title",
          description: "dsFormLayout.components.repeaterField.variants.basic.description",
          Demo: RepeaterDemo,
        },
      ],
    },
    {
      slug: "permission-matrix",
      name: "PermissionMatrix",
      title: "dsFormLayout.components.permissionMatrix.title",
      description: "dsFormLayout.components.permissionMatrix.description",
      icon: ShieldCheck,
      variants: [
        {
          title: "dsFormLayout.components.permissionMatrix.variants.basic.title",
          description: "dsFormLayout.components.permissionMatrix.variants.basic.description",
          Demo: PermissionMatrixDemo,
        },
      ],
    },
    {
      slug: "form-sheet",
      name: "FormSheet",
      title: "dsFormLayout.components.formSheet.title",
      description: "dsFormLayout.components.formSheet.description",
      icon: PanelLeft,
      variants: [
        {
          title: "dsFormLayout.components.formSheet.variants.basic.title",
          description: "dsFormLayout.components.formSheet.variants.basic.description",
          Demo: FormSheetDemo,
        },
      ],
    },
    {
      slug: "crud-form-dialog",
      name: "CrudFormDialog",
      title: "dsFormLayout.components.crudFormDialog.title",
      description: "dsFormLayout.components.crudFormDialog.description",
      icon: SquareStack,
      variants: [
        {
          title: "dsFormLayout.components.crudFormDialog.variants.basic.title",
          description: "dsFormLayout.components.crudFormDialog.variants.basic.description",
          Demo: CrudDialogDemo,
        },
      ],
    },
  ],
};
