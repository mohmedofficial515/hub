/**
 * @file Barrel for contract table schemas, plus re-exported mock contract types and data
 * @description The public path @/features/design-system/tables/contracts stays stable; each
 * contract kind (contract, sale, rent, renewal, registry) lives in its own file.
 *
 */

// Re-exported for the registry list pages.
export { registryStatusOptions } from "@/lib/mock/contracts-registry";

// Convenience re-exports; pages normally import data from @/lib/mock.
export type { SaleContract, RentContract, RenewalContract } from "@/lib/mock/contracts";
export { saleContracts, rentContracts, renewalContracts } from "@/lib/mock/contracts";

export * from "./contract";
export * from "./sale";
export * from "./rent";
export * from "./renewal";
export * from "./registry";
