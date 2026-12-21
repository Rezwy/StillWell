import type { Address, DeploymentAddresses } from "@0xbow/privacy-pools-v2-sdk";

export const BNB_MAINNET_CHAIN_ID = 56;

/**
 * Official deterministic Privacy Pools v2 contract addresses on BNB Chain (56).
 * Source: https://docs.privacypools.com/deployments/bnb
 *
 * NOTE: `@0xbow/privacy-pools-v2-sdk` v1.1.0 only ships Sepolia in its default
 * `DEPLOYMENTS` table, so BNB Chain deployment addresses must be passed explicitly
 * to `PoolSessionBuilder` via `config.deployment`.
 */
export const BNB_DEPLOYMENT: DeploymentAddresses = {
  poolAddress: "0x0Eb42804BF897662aF851370eaeAdcDBEC1b97ed" as Address,
  entrypointAddress: "0xca1e072236D231130059eeA6Bfceb7F4e9a1F0C3" as Address,
  keystoreAddress: "0x6E463391c79b7e1A88eF26E0B023f9A6C9938a71" as Address,
  aspRegistryAddress: "0x259C0BEa1d783c202509BD3b2688d23b8AEf58B0" as Address,
  relaySwapsAddress: "0xd0395c08DD8eA7671a7A65bDca8E473e8E8260a8" as Address,
};

export const BNB_EXTRA_CONTRACTS = {
  accessRouter: "0x40a6bC296D87f71Ab31Ca3Bfb50513441fBD5160" as Address,
  privacyPoolRelay: "0x01a8Fa4dbb60187aD8d3c3d08E7Fb8C14198A461" as Address,
} as const;

export const NATIVE_TOKEN_ID =
  "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE" as Address;

export const CIRCUIT_ARTIFACTS_URL =
  process.env.NEXT_PUBLIC_CIRCUIT_ARTIFACTS_URL ?? "/circuits";
