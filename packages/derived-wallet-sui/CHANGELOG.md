# @aptos-labs/derived-wallet-sui

## 1.2.0

### Minor Changes

- 8a7effd: Require `@aptos-labs/ts-sdk` `^8.0.2` in `peerDependencies` across all packages.

### Patch Changes

- ea616ac: Bump upstream dependencies to their `@aptos-labs/ts-sdk` v8 releases: `@aptos-labs/wallet-standard` to `^3.0.0`, `@petra-app/wallet-adapter-plugin` to `^2.0.0`, `@aptos-labs/gas-station-client` to `^3.0.0`, and `@aptos-labs/siwa` to `^0.6.0`.
- Updated dependencies [ea616ac]
- Updated dependencies [8a7effd]
  - @aptos-labs/derived-wallet-base@1.2.0

## 1.1.0

### Minor Changes

- 64e9c50: Support `@aptos-labs/ts-sdk` `^8.0.0` alongside `7.x` in `peerDependencies`.
  
  See the [ts-sdk 8.0 upgrade guide](https://github.com/aptos-labs/aptos-ts-sdk/blob/main/upgrade-guides/UPGRADE_GUIDE_8.0.0.md) for details on `@aptos-labs/ts-sdk` v8.

### Patch Changes

- b3e2a30: Bump `@aptos-labs/wallet-standard` to `^2.0.1` (and `@petra-app/wallet-adapter-plugin` to `^1.1.0` in `@aptos-labs/wallet-adapter-core`) for `@aptos-labs/ts-sdk` v8 peer compatibility.
- 25f61e4: Update dependencies to their latest versions, including Wormhole SDK 6, `@mysten/sui` 3, antd 6, and React 19 type compatibility.
- Updated dependencies [b3e2a30]
- Updated dependencies [64e9c50]
  - @aptos-labs/derived-wallet-base@1.1.0

## 1.0.0

### Major Changes

- f7f70a7: Support `@aptos-labs/ts-sdk` 7.x and `@aptos-labs/wallet-standard` 2.x, and ship packages as ESM-only.

  Consumers must upgrade to ts-sdk `^7.1.0` (Node 22+, ESM `import` only — CommonJS `require()` is no longer supported). See the [ts-sdk 7.0 upgrade guide](https://github.com/aptos-labs/aptos-ts-sdk/blob/main/upgrade-guides/UPGRADE_GUIDE_7.0.0.md).

  Package TypeScript configs use `moduleResolution: "bundler"`. Published packages type-check with TypeScript 7.0 (`tsc`). Next.js 15 demo apps keep the TypeScript 6 compiler API (`@typescript/typescript6`) so Next can load `tsconfig` paths, and `@typescript/native` for the TypeScript 7 `tsc` binary.

### Patch Changes

- 4442d3f: Raise same-major dependency floors (ethers 6.17, viem 2.57, Solana web3.js 1.99, antd 5.29, MUI 5.18, Radix slot 1.5, and related packages).
- Updated dependencies [f7f70a7]
  - @aptos-labs/derived-wallet-base@1.0.0

## 0.2.1

### Patch Changes

- 4efd34e: Unregister old derived wallets before re-registering on provider re-announcement, preventing stale wallets from remaining in the registry.

## 0.2.0

### Minor Changes

- 39def14: Add Sui cross-chain CCTP transfers

### Patch Changes

- 494adef: Add Sui cross-chain wallet support
- Updated dependencies [494adef]
  - @aptos-labs/derived-wallet-base@0.11.0
