"use client";

/**
 * @file Design-system category registry for identity fields: national ID, CR, VAT, IBAN and deed
 *
 */

import { Building2, FileText, IdCard, Landmark, ScrollText } from "lucide-react";
import type { DsCategory } from "../types";

import { IdentityComposite } from "./composite";
import { NationalIdDemo } from "./personal";
import { CrNumberDemo, VatNumberDemo } from "./business";
import { DeedNumberDemo, IbanDemo } from "./finance-realestate";

export const identityFieldsCategory: DsCategory = {
  slug: "identity-fields",
  navKey: "dsIdentityFields",
  description: "dsIdentityFields.description",
  icon: IdCard,
  Composite: IdentityComposite,
  compositeDescription: "dsIdentityFields.compositeDescription",
  components: [
    {
      slug: "national-id-field",
      name: "NationalIdField",
      title: "dsIdentityFields.components.nationalIdField.title",
      description: "dsIdentityFields.components.nationalIdField.description",
      icon: IdCard,
      variants: [
        {
          title: "dsIdentityFields.components.nationalIdField.variants.basic.title",
          description: "dsIdentityFields.components.nationalIdField.variants.basic.description",
          Demo: NationalIdDemo,
        },
      ],
    },
    {
      slug: "cr-number-field",
      name: "CrNumberField",
      title: "dsIdentityFields.components.crNumberField.title",
      description: "dsIdentityFields.components.crNumberField.description",
      icon: Building2,
      variants: [
        {
          title: "dsIdentityFields.components.crNumberField.variants.basic.title",
          description: "dsIdentityFields.components.crNumberField.variants.basic.description",
          Demo: CrNumberDemo,
        },
      ],
    },
    {
      slug: "vat-number-field",
      name: "VatNumberField",
      title: "dsIdentityFields.components.vatNumberField.title",
      description: "dsIdentityFields.components.vatNumberField.description",
      icon: FileText,
      variants: [
        {
          title: "dsIdentityFields.components.vatNumberField.variants.basic.title",
          description: "dsIdentityFields.components.vatNumberField.variants.basic.description",
          Demo: VatNumberDemo,
        },
      ],
    },
    {
      slug: "iban-field",
      name: "IbanField",
      title: "dsIdentityFields.components.ibanField.title",
      description: "dsIdentityFields.components.ibanField.description",
      icon: Landmark,
      variants: [
        {
          title: "dsIdentityFields.components.ibanField.variants.basic.title",
          description: "dsIdentityFields.components.ibanField.variants.basic.description",
          Demo: IbanDemo,
        },
      ],
    },
    {
      slug: "deed-number-field",
      name: "DeedNumberField",
      title: "dsIdentityFields.components.deedNumberField.title",
      description: "dsIdentityFields.components.deedNumberField.description",
      icon: ScrollText,
      variants: [
        {
          title: "dsIdentityFields.components.deedNumberField.variants.basic.title",
          description: "dsIdentityFields.components.deedNumberField.variants.basic.description",
          Demo: DeedNumberDemo,
        },
      ],
    },
  ],
};
