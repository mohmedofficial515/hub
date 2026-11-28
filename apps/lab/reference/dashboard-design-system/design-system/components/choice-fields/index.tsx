"use client";

/**
 * @file Design-system category registry for choice fields: select, combobox, radio, checkbox and more
 *
 */

import {
  CheckSquare,
  ChevronsUpDown,
  CircleDot,
  FolderTree,
  LayoutGrid,
  ListChecks,
  Tags,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

import type { DsCategory } from "../types";
import { ComboboxMultipleDemo, ComboboxSingleDemo, SelectBasicDemo } from "./select-combobox";
import {
  RadioCardCardDemo,
  RadioCardDemo,
  RadioCardTabsDemo,
  RadioCardTileDemo,
  RadioCardYesNoDemo,
  RadioDefaultDemo,
  RadioIconCardDemo,
  RadioPillDemo,
} from "./radio-fields";
import {
  CheckboxBasicDemo,
  CheckboxGroupColumnsDemo,
  CheckboxGroupPillsDemo,
  CheckboxGroupSearchableDemo,
} from "./checkbox-fields";
import {
  HierarchicalAccordionDemo,
  HierarchicalColumnsDemo,
  HierarchicalDemo,
  HierarchicalLoadingDemo,
  HierarchicalSearchableDemo,
} from "./hierarchical-fields";
import { SwitchBasicDemo, TagsBasicDemo, YesNoBasicDemo } from "./misc-choice-fields";
import { ChoiceComposite } from "./choice-composite";

export const choiceFieldsCategory: DsCategory = {
  slug: "choice-fields",
  navKey: "dsChoiceFields",
  description: "dsChoiceFields.description",
  icon: ListChecks,
  Composite: ChoiceComposite,
  compositeDescription: "dsChoiceFields.compositeDescription",
  components: [
    {
      slug: "select-field",
      name: "SelectField",
      title: "dsChoiceFields.components.selectField.title",
      description: "dsChoiceFields.components.selectField.description",
      icon: ChevronsUpDown,
      variants: [
        {
          title: "dsChoiceFields.components.selectField.variants.basic.title",
          description: "dsChoiceFields.components.selectField.variants.basic.description",
          Demo: SelectBasicDemo,
        },
      ],
    },
    {
      slug: "combobox-field",
      name: "ComboboxField",
      title: "dsChoiceFields.components.comboboxField.title",
      description: "dsChoiceFields.components.comboboxField.description",
      icon: ListChecks,
      variants: [
        {
          title: "dsChoiceFields.components.comboboxField.variants.single.title",
          description: "dsChoiceFields.components.comboboxField.variants.single.description",
          Demo: ComboboxSingleDemo,
        },
        {
          title: "dsChoiceFields.components.comboboxField.variants.multiple.title",
          description: "dsChoiceFields.components.comboboxField.variants.multiple.description",
          Demo: ComboboxMultipleDemo,
        },
      ],
    },
    {
      slug: "radio-card-field",
      name: "RadioCardField",
      title: "dsChoiceFields.components.radioCardField.title",
      description: "dsChoiceFields.components.radioCardField.description",
      icon: LayoutGrid,
      variants: [
        {
          title: "dsChoiceFields.components.radioCardField.variants.tile.title",
          description: "dsChoiceFields.components.radioCardField.variants.tile.description",
          Demo: RadioCardTileDemo,
        },
        {
          title: "dsChoiceFields.components.radioCardField.variants.card.title",
          description: "dsChoiceFields.components.radioCardField.variants.card.description",
          Demo: RadioCardCardDemo,
        },
        {
          title: "dsChoiceFields.components.radioCardField.variants.tabs.title",
          description: "dsChoiceFields.components.radioCardField.variants.tabs.description",
          Demo: RadioCardTabsDemo,
        },
        {
          title: "dsChoiceFields.components.radioCardField.variants.yesNo.title",
          description: "dsChoiceFields.components.radioCardField.variants.yesNo.description",
          Demo: RadioCardYesNoDemo,
        },
      ],
    },
    {
      slug: "radio-field",
      name: "RadioField",
      title: "dsChoiceFields.components.radioField.title",
      description: "dsChoiceFields.components.radioField.description",
      icon: CircleDot,
      variants: [
        {
          title: "dsChoiceFields.components.radioField.variants.default.title",
          description: "dsChoiceFields.components.radioField.variants.default.description",
          Demo: RadioDefaultDemo,
        },
        {
          title: "dsChoiceFields.components.radioField.variants.card.title",
          description: "dsChoiceFields.components.radioField.variants.card.description",
          Demo: RadioCardDemo,
        },
        {
          title: "dsChoiceFields.components.radioField.variants.pill.title",
          description: "dsChoiceFields.components.radioField.variants.pill.description",
          Demo: RadioPillDemo,
        },
        {
          title: "dsChoiceFields.components.radioField.variants.iconCard.title",
          description: "dsChoiceFields.components.radioField.variants.iconCard.description",
          Demo: RadioIconCardDemo,
        },
      ],
    },
    {
      slug: "checkbox-field",
      name: "CheckboxField + CheckboxGroupField",
      title: "dsChoiceFields.components.checkboxField.title",
      description: "dsChoiceFields.components.checkboxField.description",
      icon: CheckSquare,
      variants: [
        {
          title: "dsChoiceFields.components.checkboxField.variants.basic.title",
          description: "dsChoiceFields.components.checkboxField.variants.basic.description",
          Demo: CheckboxBasicDemo,
        },
        {
          title: "dsChoiceFields.components.checkboxField.variants.columns.title",
          description: "dsChoiceFields.components.checkboxField.variants.columns.description",
          Demo: CheckboxGroupColumnsDemo,
        },
        {
          title: "dsChoiceFields.components.checkboxField.variants.pills.title",
          description: "dsChoiceFields.components.checkboxField.variants.pills.description",
          Demo: CheckboxGroupPillsDemo,
        },
        {
          title: "dsChoiceFields.components.checkboxField.variants.searchable.title",
          description: "dsChoiceFields.components.checkboxField.variants.searchable.description",
          Demo: CheckboxGroupSearchableDemo,
        },
      ],
    },
    {
      slug: "switch-field",
      name: "SwitchField",
      title: "dsChoiceFields.components.switchField.title",
      description: "dsChoiceFields.components.switchField.description",
      icon: ToggleLeft,
      variants: [
        {
          title: "dsChoiceFields.components.switchField.variants.basic.title",
          description: "dsChoiceFields.components.switchField.variants.basic.description",
          Demo: SwitchBasicDemo,
        },
      ],
    },
    {
      slug: "yes-no-field",
      name: "YesNoField",
      title: "dsChoiceFields.components.yesNoField.title",
      description: "dsChoiceFields.components.yesNoField.description",
      icon: ToggleRight,
      variants: [
        {
          title: "dsChoiceFields.components.yesNoField.variants.basic.title",
          description: "dsChoiceFields.components.yesNoField.variants.basic.description",
          Demo: YesNoBasicDemo,
        },
      ],
    },
    {
      slug: "hierarchical-select-field",
      name: "HierarchicalSelectField",
      title: "dsChoiceFields.components.hierarchicalSelectField.title",
      description: "dsChoiceFields.components.hierarchicalSelectField.description",
      icon: FolderTree,
      variants: [
        {
          title: "dsChoiceFields.components.hierarchicalSelectField.variants.tabs.title",
          description:
            "dsChoiceFields.components.hierarchicalSelectField.variants.tabs.description",
          Demo: HierarchicalDemo,
        },
        {
          title: "dsChoiceFields.components.hierarchicalSelectField.variants.columns.title",
          description:
            "dsChoiceFields.components.hierarchicalSelectField.variants.columns.description",
          Demo: HierarchicalColumnsDemo,
        },
        {
          title: "dsChoiceFields.components.hierarchicalSelectField.variants.accordion.title",
          description:
            "dsChoiceFields.components.hierarchicalSelectField.variants.accordion.description",
          Demo: HierarchicalAccordionDemo,
        },
        {
          title: "dsChoiceFields.components.hierarchicalSelectField.variants.searchable.title",
          description:
            "dsChoiceFields.components.hierarchicalSelectField.variants.searchable.description",
          Demo: HierarchicalSearchableDemo,
        },
        {
          title: "dsChoiceFields.components.hierarchicalSelectField.variants.loading.title",
          description:
            "dsChoiceFields.components.hierarchicalSelectField.variants.loading.description",
          Demo: HierarchicalLoadingDemo,
        },
      ],
    },
    {
      slug: "tags-field",
      name: "TagsField",
      title: "dsChoiceFields.components.tagsField.title",
      description: "dsChoiceFields.components.tagsField.description",
      icon: Tags,
      variants: [
        {
          title: "dsChoiceFields.components.tagsField.variants.basic.title",
          description: "dsChoiceFields.components.tagsField.variants.basic.description",
          Demo: TagsBasicDemo,
        },
      ],
    },
  ],
};
