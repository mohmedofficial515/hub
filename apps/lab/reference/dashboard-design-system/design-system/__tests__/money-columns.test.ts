/**
 * @file Tests for the design-system sample tables on the money display (GTV-397): every currency column states SAR
 *
 */

import { describe, expect, it } from "vitest";

import type { ColumnSchema } from "@/components/data-grid";
import { clientColumns } from "../tables/clients";
import { contractColumns } from "../tables/contracts/contract";
import { registryListColumns } from "../tables/contracts/registry";
import { renewalColumns } from "../tables/contracts/renewal";
import { rentContractColumns } from "../tables/contracts/rent";
import { saleContractColumns } from "../tables/contracts/sale";

const SCHEMAS: [string, ColumnSchema<never>[]][] = [
  ["clientColumns", clientColumns as ColumnSchema<never>[]],
  ["contractColumns", contractColumns as ColumnSchema<never>[]],
  ["registryListColumns", registryListColumns as ColumnSchema<never>[]],
  ["renewalColumns", renewalColumns as ColumnSchema<never>[]],
  ["rentContractColumns", rentContractColumns as ColumnSchema<never>[]],
  ["saleContractColumns", saleContractColumns as ColumnSchema<never>[]],
];

describe("design-system sample tables: money columns", () => {
  it.each(SCHEMAS)(
    "%s: every currency column carries cellProps.currency = SAR",
    (_name, columns) => {
      const money = columns.filter((c) => c.cellType === "currency");
      expect(money.length).toBeGreaterThan(0);
      for (const column of money) {
        expect(column.cellProps, String(column.id)).toMatchObject({ currency: "SAR" });
      }
    },
  );
});
