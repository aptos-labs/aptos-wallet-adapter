# @aptos-labs/derived-wallet-solana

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

## 0.12.2

### Patch Changes

- 4efd34e: Unregister old derived wallets before re-registering on provider re-announcement, preventing stale wallets from remaining in the registry.

## 0.12.1

### Patch Changes

- 9a671bf: Improved Solana transaction signing fallback behavior by trying SIWS (`signIn`) first and automatically falling back to `signMessage` when wallets expose `signIn` but throw at runtime (for example, "not implemented"). The fallback only triggers for non-`WalletError` exceptions, so user rejections signaled via `WalletError` (even with non-standard messages) propagate correctly instead of silently double-prompting via `signMessage`.

## 0.12.0

### Minor Changes

- 127ce88: Add SolanaDerivedAccount for programmatic signing with Solana keypairs

## 0.11.0

### Minor Changes

- 39def14: Add Sui cross-chain CCTP transfers

### Patch Changes

- Updated dependencies [494adef]
  - @aptos-labs/derived-wallet-base@0.11.0

## 0.10.0

### Minor Changes

- f70e69b: Revert cross-chain wallet initialization in AptosWalletAdapterProvider

## 0.9.2

### Patch Changes

- 7f28e7b: [Fix] Build packages for release
- Updated dependencies [7f28e7b]
  - @aptos-labs/derived-wallet-base@0.10.1

## 0.9.1

### Patch Changes

- 1817e27: Support domain when creating transaction statement, export functions
- Updated dependencies [1817e27]
  - @aptos-labs/derived-wallet-base@0.10.0

## 0.9.0

### Minor Changes

- 518b72d: Export functions, support custom domain in create txn statement

### Patch Changes

- Updated dependencies [518b72d]
  - @aptos-labs/derived-wallet-base@0.9.0

## 0.8.2

### Patch Changes

- 511427e: Add isInstance function to derived public keys
- 511427e: Remove unused @aptos-labs/siwa

## 0.8.1

### Patch Changes

- 7407a71: Upgrade aptos ts-sdk package
- Updated dependencies [7407a71]
  - @aptos-labs/derived-wallet-base@0.8.1

## 0.8.0

### Minor Changes

- e554d03: Upgrade underlying dependencies for the wallet adapter

### Patch Changes

- Updated dependencies [e554d03]
  - @aptos-labs/derived-wallet-base@0.8.0

## 0.7.0

### Minor Changes

- c066004: Bump wallet-standard and siwa packages

### Patch Changes

- Updated dependencies [c066004]
  - @aptos-labs/derived-wallet-base@0.7.0

## 0.6.0

### Minor Changes

- b6b9fc8: Fix DAA signing message and bump aptos ts-sdk version to 5.0.0

### Patch Changes

- Updated dependencies [b6b9fc8]
  - @aptos-labs/derived-wallet-base@0.6.0

## 0.5.1

### Patch Changes

- fd7f880: Bump aptos ts-sdk version
- Updated dependencies [fd7f880]
  - @aptos-labs/derived-wallet-base@0.5.1

## 0.5.0

### Minor Changes

- b80eff6: Add support for transactionSubmitter, bump minimum TS SDK version to 3.x.x

### Patch Changes

- Updated dependencies [b80eff6]
  - @aptos-labs/derived-wallet-base@0.5.0

## 0.4.0

### Minor Changes

- fae2bf0: Bump @aptos-labs/wallet-standard to 0.5.0 which removes the `message` and `signingMessage` fields from the `AptosSignInInput` of the `signIn` request.

### Patch Changes

- Updated dependencies [fae2bf0]
  - @aptos-labs/derived-wallet-base@0.4.0

## 0.3.0

### Minor Changes

- 4e3fe69: Use the default cross-chain wallet's signMessage API for when signing a regular message

### Patch Changes

- Updated dependencies [4e3fe69]
  - @aptos-labs/derived-wallet-base@0.3.0

## 0.2.5

### Patch Changes

- 33d0055: Use aptos ts-sdk version 2.0.0 as a peer dependency
- Updated dependencies [33d0055]
  - @aptos-labs/derived-wallet-base@0.2.1

## 0.2.4

### Patch Changes

- 476003f: Add the accountIdentity when creating the AccountAuthenticatorAbstraction in the derived wallet"
- 1b67719: Add Solana sign message fallback support
- Updated dependencies [1b67719]
- Updated dependencies [476003f]
  - @aptos-labs/derived-wallet-base@0.2.0

## 0.2.3

### Patch Changes

- 3effbab: Only allowing Phantom as whitelisted wallet for now
- Updated dependencies [c62ccb7]
  - @aptos-labs/derived-wallet-base@0.1.2

## 0.2.2

### Patch Changes

- 255400a: Add the accountIdentity when creating the AccountAuthenticatorAbstraction in the derived wallet"

## 0.2.1

### Patch Changes

- 1779749: Updated DAA SIWS authentication function identifier

## 0.2.0

### Minor Changes

- ad3b6bb: Introduce x chain wallets logic in the react adapter provider

### Patch Changes

- 8a2b3b6: Fetch the devnet chain id when x-chain wallet is configured to use the devnet
- Updated dependencies [8a2b3b6]
  - @aptos-labs/derived-wallet-base@0.1.1

## 0.1.1

### Patch Changes

- 6bfd2fb: Upgrade the ts-sdk version

## 0.1.0

### Minor Changes

- 5da289f: Finalized "Sign in with ..." envelope format

### Patch Changes

- 5ba8ae3: Extracted `signAptosTransactionWithSolana` and `signAptosStructuredMessageWithSolana`
- Updated dependencies [5da289f]
  - @aptos-labs/derived-wallet-base@0.1.0
