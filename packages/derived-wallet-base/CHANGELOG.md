# @aptos-labs/derived-wallet-base

## 1.2.0

### Minor Changes

- 8a7effd: Require `@aptos-labs/ts-sdk` `^8.0.2` in `peerDependencies` across all packages.

### Patch Changes

- ea616ac: Bump upstream dependencies to their `@aptos-labs/ts-sdk` v8 releases: `@aptos-labs/wallet-standard` to `^3.0.0`, `@petra-app/wallet-adapter-plugin` to `^2.0.0`, `@aptos-labs/gas-station-client` to `^3.0.0`, and `@aptos-labs/siwa` to `^0.6.0`.

## 1.1.0

### Minor Changes

- 64e9c50: Support `@aptos-labs/ts-sdk` `^8.0.0` alongside `7.x` in `peerDependencies`.
  
  See the [ts-sdk 8.0 upgrade guide](https://github.com/aptos-labs/aptos-ts-sdk/blob/main/upgrade-guides/UPGRADE_GUIDE_8.0.0.md) for details on `@aptos-labs/ts-sdk` v8.

### Patch Changes

- b3e2a30: Bump `@aptos-labs/wallet-standard` to `^2.0.1` (and `@petra-app/wallet-adapter-plugin` to `^1.1.0` in `@aptos-labs/wallet-adapter-core`) for `@aptos-labs/ts-sdk` v8 peer compatibility.

## 1.0.0

### Major Changes

- f7f70a7: Support `@aptos-labs/ts-sdk` 7.x and `@aptos-labs/wallet-standard` 2.x, and ship packages as ESM-only.

  Consumers must upgrade to ts-sdk `^7.1.0` (Node 22+, ESM `import` only — CommonJS `require()` is no longer supported). See the [ts-sdk 7.0 upgrade guide](https://github.com/aptos-labs/aptos-ts-sdk/blob/main/upgrade-guides/UPGRADE_GUIDE_7.0.0.md).

  Package TypeScript configs use `moduleResolution: "bundler"`. Published packages type-check with TypeScript 7.0 (`tsc`). Next.js 15 demo apps keep the TypeScript 6 compiler API (`@typescript/typescript6`) so Next can load `tsconfig` paths, and `@typescript/native` for the TypeScript 7 `tsc` binary.

## 0.11.0

### Minor Changes

- 494adef: Add Sui cross-chain wallet support

## 0.10.1

### Patch Changes

- 7f28e7b: [Fix] Build packages for release

## 0.10.0

### Minor Changes

- 1817e27: Support domain when creating transaction statement, export functions

## 0.9.0

### Minor Changes

- 518b72d: Export functions, support custom domain in create txn statement

## 0.8.2

### Patch Changes

- e6e3f2e: Export getChainName() method

## 0.8.1

### Patch Changes

- 7407a71: Upgrade aptos ts-sdk package

## 0.8.0

### Minor Changes

- e554d03: Upgrade underlying dependencies for the wallet adapter

## 0.7.0

### Minor Changes

- c066004: Bump wallet-standard and siwa packages

## 0.6.0

### Minor Changes

- b6b9fc8: Fix DAA signing message and bump aptos ts-sdk version to 5.0.0

## 0.5.1

### Patch Changes

- fd7f880: Bump aptos ts-sdk version

## 0.5.0

### Minor Changes

- b80eff6: Add support for transactionSubmitter, bump minimum TS SDK version to 3.x.x

## 0.4.0

### Minor Changes

- fae2bf0: Bump @aptos-labs/wallet-standard to 0.5.0 which removes the `message` and `signingMessage` fields from the `AptosSignInInput` of the `signIn` request.

## 0.3.0

### Minor Changes

- 4e3fe69: Use the default cross-chain wallet's signMessage API for when signing a regular message

## 0.2.1

### Patch Changes

- 33d0055: Use aptos ts-sdk version 2.0.0 as a peer dependency

## 0.2.0

### Minor Changes

- 476003f: Add a warning to the message to sign in the wallet

### Patch Changes

- 1b67719: Add Solana sign message fallback support

## 0.1.2

### Patch Changes

- c62ccb7: Add the accountIdentity when creating the AccountAuthenticatorAbstraction in the derived wallet

## 0.1.1

### Patch Changes

- 8a2b3b6: Fetch the devnet chain id when x-chain wallet is configured to use the devnet

## 0.1.0

### Minor Changes

- 5da289f: Finalized "Sign in with ..." envelope format
