"use client";

/**
 * @file Design-system category registry for text fields: text, textarea, password and phone
 *
 */

import { AlignRight, KeyRound, Phone, Type } from "lucide-react";
import type { DsCategory } from "../types";

import { TextFieldsComposite } from "./composite";
import { TextFieldBasicDemo, TextFieldPrefixDemo, TextFieldStatesDemo } from "./text-field-demos";
import { TextareaBasicDemo, TextareaCounterDemo } from "./textarea-demos";
import { PasswordBasicDemo, PasswordStrengthDemo } from "./password-demos";
import { PhoneBasicDemo, PhoneFilledDemo } from "./phone-demos";

export const textFieldsCategory: DsCategory = {
  slug: "text-fields",
  navKey: "dsTextFields",
  description: "dsTextFields.description",
  icon: Type,
  Composite: TextFieldsComposite,
  compositeDescription: "dsTextFields.compositeDescription",
  components: [
    {
      slug: "text-field",
      name: "TextField",
      title: "dsTextFields.components.textField.title",
      description: "dsTextFields.components.textField.description",
      icon: Type,
      variants: [
        {
          title: "dsTextFields.components.textField.variants.basic.title",
          description: "dsTextFields.components.textField.variants.basic.description",
          Demo: TextFieldBasicDemo,
        },
        {
          title: "dsTextFields.components.textField.variants.prefix.title",
          description: "dsTextFields.components.textField.variants.prefix.description",
          Demo: TextFieldPrefixDemo,
        },
        {
          title: "dsTextFields.components.textField.variants.states.title",
          description: "dsTextFields.components.textField.variants.states.description",
          Demo: TextFieldStatesDemo,
        },
      ],
    },
    {
      slug: "textarea-field",
      name: "TextareaField",
      title: "dsTextFields.components.textareaField.title",
      description: "dsTextFields.components.textareaField.description",
      icon: AlignRight,
      variants: [
        {
          title: "dsTextFields.components.textareaField.variants.basic.title",
          description: "dsTextFields.components.textareaField.variants.basic.description",
          Demo: TextareaBasicDemo,
        },
        {
          title: "dsTextFields.components.textareaField.variants.counter.title",
          description: "dsTextFields.components.textareaField.variants.counter.description",
          Demo: TextareaCounterDemo,
        },
      ],
    },
    {
      slug: "password-field",
      name: "PasswordField",
      title: "dsTextFields.components.passwordField.title",
      description: "dsTextFields.components.passwordField.description",
      icon: KeyRound,
      variants: [
        {
          title: "dsTextFields.components.passwordField.variants.basic.title",
          description: "dsTextFields.components.passwordField.variants.basic.description",
          Demo: PasswordBasicDemo,
        },
        {
          title: "dsTextFields.components.passwordField.variants.strength.title",
          description: "dsTextFields.components.passwordField.variants.strength.description",
          Demo: PasswordStrengthDemo,
        },
      ],
    },
    {
      slug: "phone-field",
      name: "PhoneField",
      title: "dsTextFields.components.phoneField.title",
      description: "dsTextFields.components.phoneField.description",
      icon: Phone,
      variants: [
        {
          title: "dsTextFields.components.phoneField.variants.basic.title",
          description: "dsTextFields.components.phoneField.variants.basic.description",
          Demo: PhoneBasicDemo,
        },
        {
          title: "dsTextFields.components.phoneField.variants.filled.title",
          description: "dsTextFields.components.phoneField.variants.filled.description",
          Demo: PhoneFilledDemo,
        },
      ],
    },
  ],
};
