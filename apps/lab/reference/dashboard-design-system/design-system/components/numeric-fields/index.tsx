"use client";

/**
 * @file Design-system category registry for numeric fields: number, unit, currency, slider and more
 *
 */

import { Banknote, Calculator, Gauge, Hash, ListPlus, Percent, Ruler } from "lucide-react";
import type { DsCategory } from "../types";

import { NumericComposite } from "./composite";
import { CurrencyBasicDemo, CurrencyPairDemo } from "./currency-fields";
import { NumberBasicDemo, UnitVariantsDemo } from "./number-unit-fields";
import {
  CounterBasicDemo,
  PercentBasicDemo,
  RangeCurrencyDemo,
  RangeNumberDemo,
  SliderBasicDemo,
  SliderPriceDemo,
} from "./interactive-fields";

export const numericFieldsCategory: DsCategory = {
  slug: "numeric-fields",
  navKey: "dsNumericFields",
  description: "dsNumericFields.description",
  icon: Hash,
  Composite: NumericComposite,
  compositeDescription: "dsNumericFields.compositeDescription",
  components: [
    {
      slug: "currency-field",
      name: "CurrencyField",
      title: "dsNumericFields.components.currencyField.title",
      description: "dsNumericFields.components.currencyField.description",
      icon: Banknote,
      variants: [
        {
          title: "dsNumericFields.components.currencyField.variants.basic.title",
          description: "dsNumericFields.components.currencyField.variants.basic.description",
          Demo: CurrencyBasicDemo,
        },
        {
          title: "dsNumericFields.components.currencyField.variants.pair.title",
          description: "dsNumericFields.components.currencyField.variants.pair.description",
          Demo: CurrencyPairDemo,
        },
      ],
    },
    {
      slug: "number-field",
      name: "NumberField",
      title: "dsNumericFields.components.numberField.title",
      description: "dsNumericFields.components.numberField.description",
      icon: Calculator,
      variants: [
        {
          title: "dsNumericFields.components.numberField.variants.basic.title",
          description: "dsNumericFields.components.numberField.variants.basic.description",
          Demo: NumberBasicDemo,
        },
      ],
    },
    {
      slug: "unit-field",
      name: "UnitField",
      title: "dsNumericFields.components.unitField.title",
      description: "dsNumericFields.components.unitField.description",
      icon: Ruler,
      variants: [
        {
          title: "dsNumericFields.components.unitField.variants.variants.title",
          description: "dsNumericFields.components.unitField.variants.variants.description",
          Demo: UnitVariantsDemo,
        },
      ],
    },
    {
      slug: "counter-field",
      name: "CounterField",
      title: "dsNumericFields.components.counterField.title",
      description: "dsNumericFields.components.counterField.description",
      icon: ListPlus,
      variants: [
        {
          title: "dsNumericFields.components.counterField.variants.basic.title",
          description: "dsNumericFields.components.counterField.variants.basic.description",
          Demo: CounterBasicDemo,
        },
      ],
    },
    {
      slug: "slider-field",
      name: "SliderField",
      title: "dsNumericFields.components.sliderField.title",
      description: "dsNumericFields.components.sliderField.description",
      icon: Gauge,
      variants: [
        {
          title: "dsNumericFields.components.sliderField.variants.percent.title",
          description: "dsNumericFields.components.sliderField.variants.percent.description",
          Demo: SliderBasicDemo,
        },
        {
          title: "dsNumericFields.components.sliderField.variants.price.title",
          description: "dsNumericFields.components.sliderField.variants.price.description",
          Demo: SliderPriceDemo,
        },
      ],
    },
    {
      slug: "range-field",
      name: "RangeField",
      title: "dsNumericFields.components.rangeField.title",
      description: "dsNumericFields.components.rangeField.description",
      icon: Ruler,
      variants: [
        {
          title: "dsNumericFields.components.rangeField.variants.currency.title",
          description: "dsNumericFields.components.rangeField.variants.currency.description",
          Demo: RangeCurrencyDemo,
        },
        {
          title: "dsNumericFields.components.rangeField.variants.number.title",
          description: "dsNumericFields.components.rangeField.variants.number.description",
          Demo: RangeNumberDemo,
        },
      ],
    },
    {
      slug: "percent-field",
      name: "PercentField",
      title: "dsNumericFields.components.percentField.title",
      description: "dsNumericFields.components.percentField.description",
      icon: Percent,
      variants: [
        {
          title: "dsNumericFields.components.percentField.variants.basic.title",
          description: "dsNumericFields.components.percentField.variants.basic.description",
          Demo: PercentBasicDemo,
        },
      ],
    },
  ],
};
