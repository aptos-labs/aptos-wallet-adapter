# @aptos-labs/wallet-adapter-react

## 10.2.0

### Minor Changes

- 4049a01: Enable post-quantum ML-DSA-44 (FIPS 204) support by default by registering `@aptos-labs/ts-sdk/ml-dsa-44` from `@aptos-labs/wallet-adapter-core`'s main entrypoint (automatically inherited by `@aptos-labs/wallet-adapter-react` and `@aptos-labs/cross-chain-core`).
  
  Updates `@aptos-labs/wallet-adapter-core` and `@aptos-labs/cross-chain-core`'s `@aptos-labs/ts-sdk` peer dependency to `^8.1.0` since `@aptos-labs/ts-sdk/ml-dsa-44` requires `@aptos-labs/ts-sdk` 8.1.0 or newer.

### Patch Changes

- Updated dependencies [4049a01]
  - @aptos-labs/wallet-adapter-core@10.3.0

## 10.1.0

### Minor Changes

- 692c55b: Enable post-quantum SLH-DSA-SHA2-128s (AIP-137) support by default by registering `@aptos-labs/ts-sdk/slh-dsa-sha2-128s` from `@aptos-labs/wallet-adapter-core`'s main entrypoint (automatically inherited by `@aptos-labs/wallet-adapter-react`).
  
  Updates `@aptos-labs/wallet-adapter-core`'s `@aptos-labs/ts-sdk` peer dependency to `^8.0.0` since `@aptos-labs/ts-sdk/slh-dsa-sha2-128s` requires `ts-sdk` v8.

### Patch Changes

- Updated dependencies [ea616ac]
- Updated dependencies [30f0e47]
- Updated dependencies [8a7effd]
- Updated dependencies [692c55b]
  - @aptos-labs/wallet-adapter-core@10.2.0

## 10.0.1

### Patch Changes

- 25f61e4: Update dependencies to their latest versions, including Wormhole SDK 6, `@mysten/sui` 3, antd 6, and React 19 type compatibility.
- Updated dependencies [b3e2a30]
- Updated dependencies [64e9c50]
  - @aptos-labs/wallet-adapter-core@10.1.0

## 10.0.0

### Major Changes

- 0e2b26b: Drop Aptos Connect and Identity Connect entirely. The built-in Petra Web wallets ("Continue with Google", "Continue with Apple" and "Petra Web") now come from `@petra-app/wallet-adapter-plugin`, replacing `@aptos-connect/wallet-adapter-plugin`. The adapter no longer installs any `@aptos-connect/*`, `@identity-connect/*` or `@telegram-apps/*` package. It still installs the wallets itself: dapps do not need to register the plugin.

  **Migration**

  - Rename `dappConfig.aptosConnect` to `dappConfig.petraWeb`. It accepts `claimSecretKey`, `dappName`, `dappImageURI`, `frontendBaseURL` and `aptosClientConfig`.
  - Remove `dappConfig.aptosConnectDappId` and the nested `dappId`, `preferredWalletName`, `backendBaseURL` and `tgWebAppURL` options. Paired accounts and the Telegram mini-app transport are no longer supported.
  - `@aptos-labs/ts-sdk` `^7.5.0` is now the minimum peer version.
  - Petra Web sessions created by earlier versions are not carried over. Each user reconnects once per dapp origin and browser profile. With `autoConnect` set to `true`, the React provider forgets the remembered Petra Web wallet instead of opening a popup, and the user reconnects with a click. A function-valued `autoConnect` still decides for itself.
  - A Petra Web wallet that a dapp registers with the Wallet Standard before creating the adapter takes precedence over the built-in wallet of the same name.
  - The deprecated `AptosConnect`-named exports are removed. Replace `isAptosConnectWallet` with `isPetraWebWallet`, `getAptosConnectWallets` with `getPetraWebWallets`, `AboutAptosConnect` (and its `AboutAptosConnectEducationScreen` and `AboutAptosConnectProps` types) with `AboutPetraWeb`, `APTOS_CONNECT_BASE_URL` with `PETRA_WEB_BASE_URL`, and `APTOS_CONNECT_ACCOUNT_URL` with `PETRA_WEB_ACCOUNT_URL`.
  - `groupAndSortWallets` no longer returns `aptosConnectWallets` or accepts `sortAptosConnectWallets`; use `petraWebWallets` and `sortPetraWebWallets`. This also applies to the sorting props of the Ant Design and MUI selectors.
  - `isPetraWebWallet` no longer matches wallets whose URL starts with `https://aptosconnect.app`.
  - Ant Design selector: the `aptos-connect-*` and `about-aptos-connect-*` CSS classes are renamed to `petra-web-*` and `about-petra-web-*`. Update any style overrides.

### Patch Changes

- Updated dependencies [0e2b26b]
  - @aptos-labs/wallet-adapter-core@10.0.0

## 9.0.0

### Major Changes

- f7f70a7: Support `@aptos-labs/ts-sdk` 7.x and `@aptos-labs/wallet-standard` 2.x, and ship packages as ESM-only.

  Consumers must upgrade to ts-sdk `^7.1.0` (Node 22+, ESM `import` only — CommonJS `require()` is no longer supported). See the [ts-sdk 7.0 upgrade guide](https://github.com/aptos-labs/aptos-ts-sdk/blob/main/upgrade-guides/UPGRADE_GUIDE_7.0.0.md).

  Package TypeScript configs use `moduleResolution: "bundler"`. Published packages type-check with TypeScript 7.0 (`tsc`). Next.js 15 demo apps keep the TypeScript 6 compiler API (`@typescript/typescript6`) so Next can load `tsconfig` paths, and `@typescript/native` for the TypeScript 7 `tsc` binary.

### Patch Changes

- 4442d3f: Raise same-major dependency floors (ethers 6.17, viem 2.57, Solana web3.js 1.99, antd 5.29, MUI 5.18, Radix slot 1.5, and related packages).
- Updated dependencies [4442d3f]
- Updated dependencies [f7f70a7]
  - @aptos-labs/wallet-adapter-core@9.0.0

## 8.3.3

### Patch Changes

- Updated dependencies [34244ae]
- Updated dependencies [8f1b638]
  - @aptos-labs/wallet-adapter-core@8.5.1

## 8.3.2

### Patch Changes

- b19c8c2: Fix React JSX intrinsic element typing by importing `JSX` and `ClassAttributes` types directly from React to avoid namespace resolution issues across TypeScript/React setups.

## 8.3.1

### Patch Changes

- Updated dependencies [67b3d73]
  - @aptos-labs/wallet-adapter-core@8.5.0

## 8.3.0

### Minor Changes

- f2e7a4e: Add cross chain wallets to wallet registry

### Patch Changes

- Updated dependencies [f2e7a4e]
  - @aptos-labs/wallet-adapter-core@8.4.0

## 8.2.2

### Patch Changes

- Updated dependencies [935eb4c]
  - @aptos-labs/wallet-adapter-core@8.3.0

## 8.2.1

### Patch Changes

- 0379135: fix: support async autoConnect and late wallet injection

  Previously, autoConnect had two issues:

  1. If `autoConnect` started as `false` and later became `true` (e.g., after fetching user preferences), auto-connect would never trigger
  2. If a wallet extension injected after the initial render, auto-connect would fail even though the wallet was eventually available

  Now, the auto-connect attempt is only marked as complete when we actually find and connect to the wallet, allowing:

  - dApps to set `autoConnect` asynchronously
  - Wallet extensions that register late to still trigger auto-connect

## 8.2.0

### Minor Changes

- 494adef: Add Sui cross-chain wallet support

### Patch Changes

- Updated dependencies [494adef]
  - @aptos-labs/wallet-adapter-core@8.2.0

## 8.1.0

### Minor Changes

- f70e69b: Revert cross-chain wallet initialization in AptosWalletAdapterProvider

### Patch Changes

- Updated dependencies [f70e69b]
  - @aptos-labs/wallet-adapter-core@8.1.0

## 8.0.2

### Patch Changes

- 7f28e7b: [Fix] Build packages for release
- Updated dependencies [7f28e7b]
  - @aptos-labs/derived-wallet-ethereum@0.8.5
  - @aptos-labs/derived-wallet-solana@0.9.2
  - @aptos-labs/wallet-adapter-core@8.0.1

## 8.0.1

### Patch Changes

- 0e6ae15: Cross chain initialization fix

## 8.0.0

### Major Changes

- 378146b: Moved cross-chain wallet initialization into the AptosWalletAdapterProvider

### Patch Changes

- 69c5d26: Add support for fallback wallets in `WalletItem`
- Updated dependencies [69c5d26]
- Updated dependencies [378146b]
  - @aptos-labs/wallet-adapter-core@8.0.0

## 7.2.8

### Patch Changes

- Updated dependencies [6b78103]
  - @aptos-labs/wallet-adapter-core@7.10.2

## 7.2.7

### Patch Changes

- Updated dependencies [0fdeec3]
  - @aptos-labs/wallet-adapter-core@7.10.1

## 7.2.6

### Patch Changes

- Updated dependencies [1817e27]
  - @aptos-labs/wallet-adapter-core@7.10.0

## 7.2.5

### Patch Changes

- Updated dependencies [c0220f0]
  - @aptos-labs/wallet-adapter-core@7.9.2

## 7.2.4

### Patch Changes

- Updated dependencies [962b02f]
  - @aptos-labs/wallet-adapter-core@7.9.1

## 7.2.3

### Patch Changes

- Updated dependencies [e6e3f2e]
  - @aptos-labs/wallet-adapter-core@7.9.0

## 7.2.2

### Patch Changes

- Updated dependencies [2695a5d]
  - @aptos-labs/wallet-adapter-core@7.8.0

## 7.2.1

### Patch Changes

- 19e7e2a: Deprecate aptos connect functions and constants in favor of petra web
- Updated dependencies [19e7e2a]
  - @aptos-labs/wallet-adapter-core@7.7.1

## 7.2.0

### Minor Changes

- d2d308c: Bump @aptos-connect/wallet-adapter-plugin to 2.7.0
- b3474b3: Update AC dns to web.petra.app
- 499e03e: Rename aptos connect to petra web

### Patch Changes

- Updated dependencies [d2d308c]
- Updated dependencies [b3474b3]
- Updated dependencies [499e03e]
  - @aptos-labs/wallet-adapter-core@7.7.0

## 7.1.3

### Patch Changes

- Updated dependencies [1c631ee]
- Updated dependencies [7407a71]
  - @aptos-labs/wallet-adapter-core@7.6.0

## 7.1.2

### Patch Changes

- Updated dependencies [8c935c8]
  - @aptos-labs/wallet-adapter-core@7.5.1

## 7.1.1

### Patch Changes

- Updated dependencies [3d5d42b]
  - @aptos-labs/wallet-adapter-core@7.5.0

## 7.1.0

### Minor Changes

- e554d03: Upgrade underlying dependencies for the wallet adapter

### Patch Changes

- Updated dependencies [02b3abc]
- Updated dependencies [911f353]
- Updated dependencies [e554d03]
- Updated dependencies [4ddaeaa]
  - @aptos-labs/wallet-adapter-core@7.4.0

## 7.0.7

### Patch Changes

- Updated dependencies [c066004]
  - @aptos-labs/wallet-adapter-core@7.3.0

## 7.0.6

### Patch Changes

- Updated dependencies [b6b9fc8]
  - @aptos-labs/wallet-adapter-core@7.2.0

## 7.0.5

### Patch Changes

- Updated dependencies [545b26d]
  - @aptos-labs/wallet-adapter-core@7.1.2

## 7.0.4

### Patch Changes

- Updated dependencies [8ca938e]
  - @aptos-labs/wallet-adapter-core@7.1.1

## 7.0.3

### Patch Changes

- Updated dependencies [dfa6eb3]
  - @aptos-labs/wallet-adapter-core@7.1.0

## 7.0.2

### Patch Changes

- Updated dependencies [6605dd6]
  - @aptos-labs/wallet-adapter-core@7.0.0

## 7.0.1

### Patch Changes

- Updated dependencies [fd7f880]
  - @aptos-labs/wallet-adapter-core@6.0.1

## 7.0.0

### Major Changes

- b80eff6: Add support for transactionSubmitter, bump minimum TS SDK version to 3.x.x

### Patch Changes

- Updated dependencies [b80eff6]
  - @aptos-labs/wallet-adapter-core@6.0.0

## 6.2.0

### Minor Changes

- fae2bf0: Bump @aptos-labs/wallet-standard to 0.5.0 which removes the `message` and `signingMessage` fields from the `AptosSignInInput` of the `signIn` request.

### Patch Changes

- Updated dependencies [fae2bf0]
  - @aptos-labs/wallet-adapter-core@5.8.0

## 6.1.2

### Patch Changes

- Updated dependencies [aad3b8d]
  - @aptos-labs/wallet-adapter-core@5.7.1

## 6.1.1

### Patch Changes

- Updated dependencies [1a4ed58]
  - @aptos-labs/wallet-adapter-core@5.7.0

## 6.1.0

### Minor Changes

- 8675c83: Remove derived wallet packages peer dependecies

### Patch Changes

- Updated dependencies [1a5571b]
- Updated dependencies [17d3f27]
- Updated dependencies [e097767]
  - @aptos-labs/wallet-adapter-core@5.6.0

## 6.0.4

### Patch Changes

- Updated dependencies [e2d66c4]
  - @aptos-labs/wallet-adapter-core@5.5.1

## 6.0.3

### Patch Changes

- Updated dependencies [63f5cf7]
  - @aptos-labs/derived-wallet-ethereum@0.2.2

## 6.0.2

### Patch Changes

- Updated dependencies [69f2846]
- Updated dependencies [69f2846]
  - @aptos-labs/wallet-adapter-core@5.5.0

## 6.0.1

### Patch Changes

- Updated dependencies [33d0055]
- Updated dependencies [a64a658]
  - @aptos-labs/derived-wallet-ethereum@0.2.1
  - @aptos-labs/derived-wallet-solana@0.2.5
  - @aptos-labs/wallet-adapter-core@5.4.2

## 6.0.0

### Patch Changes

- Updated dependencies [476003f]
- Updated dependencies [1b67719]
- Updated dependencies [476003f]
  - @aptos-labs/derived-wallet-solana@0.2.4
  - @aptos-labs/derived-wallet-ethereum@0.2.0

## 5.0.5

### Patch Changes

- Updated dependencies [cdcec83]
  - @aptos-labs/wallet-adapter-core@5.4.1

## 5.0.4

### Patch Changes

- Updated dependencies [c62ccb7]
- Updated dependencies [3effbab]
  - @aptos-labs/derived-wallet-ethereum@0.1.3
  - @aptos-labs/derived-wallet-solana@0.2.3

## 5.0.3

### Patch Changes

- Updated dependencies [255400a]
  - @aptos-labs/derived-wallet-solana@0.2.2

## 5.0.2

### Patch Changes

- Updated dependencies [613e592]
- Updated dependencies [1779749]
  - @aptos-labs/wallet-adapter-core@5.4.0
  - @aptos-labs/derived-wallet-solana@0.2.1

## 5.0.1

### Patch Changes

- Updated dependencies [2ab3a0c]
- Updated dependencies [f4a423b]
- Updated dependencies [6d7b28c]
  - @aptos-labs/wallet-adapter-core@5.3.0

## 5.0.0

### Minor Changes

- ad3b6bb: Introduce x chain wallets logic in the react adapter provider

### Patch Changes

- Updated dependencies [8a2b3b6]
- Updated dependencies [ad3b6bb]
  - @aptos-labs/derived-wallet-ethereum@0.1.2
  - @aptos-labs/derived-wallet-solana@0.2.0
  - @aptos-labs/wallet-adapter-core@5.2.0

## 4.1.5

### Patch Changes

- 8fea651: Add React version 19 to the wallet-adapter-react peer dependencies list
- Updated dependencies [6bfd2fb]
  - @aptos-labs/wallet-adapter-core@5.1.4

## 4.1.4

### Patch Changes

- 25ab2ef: Allow users to perform connections when the wallet is `_connected` but `_account` is `null`
- Updated dependencies [25ab2ef]
  - @aptos-labs/wallet-adapter-core@5.1.3

## 4.1.3

### Patch Changes

- Updated dependencies [6a5737a]
  - @aptos-labs/wallet-adapter-core@5.1.2

## 4.1.2

### Patch Changes

- Updated dependencies [3b5f4cf]
  - @aptos-labs/wallet-adapter-core@5.1.1

## 4.1.1

### Patch Changes

- 6520e32: Fix WalletProvider setting `isLoading` to `false` prematurely when `autoConnect` is enabled

## 4.1.0

### Minor Changes

- f11ea12: Add support for aptos:signIn feature

### Patch Changes

- e0107ac: Add support for async functions in `WalletProvider`'s `autoConnect` prop
- Updated dependencies [f11ea12]
  - @aptos-labs/wallet-adapter-core@5.1.0

## 4.0.2

### Patch Changes

- Updated dependencies [62d860d]
  - @aptos-labs/wallet-adapter-core@5.0.2

## 4.0.1

### Patch Changes

- Updated dependencies [792dadf]
  - @aptos-labs/wallet-adapter-core@5.0.1

## 4.0.0

### Major Changes

- ce53a2b: Major upgrade to only support AIP-62 standard compatible wallets

### Patch Changes

- Updated dependencies [ce53a2b]
  - @aptos-labs/wallet-adapter-core@5.0.0

## 3.8.0

### Minor Changes

- 99dc712: Bump package versions

### Patch Changes

- Updated dependencies [c2de332]
- Updated dependencies [99dc712]
  - @aptos-labs/wallet-adapter-core@4.25.0

## 3.7.11

### Patch Changes

- Updated dependencies [b8cae2d]
  - @aptos-labs/wallet-adapter-core@4.24.0

## 3.7.10

### Patch Changes

- Updated dependencies [31fe032]
  - @aptos-labs/wallet-adapter-core@4.23.1

## 3.7.9

### Patch Changes

- Updated dependencies [80a3c8a]
  - @aptos-labs/wallet-adapter-core@4.23.0

## 3.7.8

### Patch Changes

- Updated dependencies [af7c080]
  - @aptos-labs/wallet-adapter-core@4.22.2

## 3.7.7

### Patch Changes

- ca1dc8e: Bump all packages version to fix broken previous version
- Updated dependencies [ca1dc8e]
  - @aptos-labs/wallet-adapter-core@4.22.1

## 3.7.6

### Patch Changes

- Updated dependencies
  - @aptos-labs/wallet-adapter-core@4.22.0

## 3.7.5

### Patch Changes

- Updated dependencies [6915184]
- Updated dependencies
  - @aptos-labs/wallet-adapter-core@4.21.0

## 3.7.4

### Patch Changes

- Updated dependencies [f5ba2f2]
  - @aptos-labs/wallet-adapter-core@4.20.0

## 3.7.3

### Patch Changes

- Updated dependencies [66ad437]
  - @aptos-labs/wallet-adapter-core@4.19.0

## 3.7.2

### Patch Changes

- Updated dependencies [737bd2b]
- Updated dependencies [f9ecf18]
  - @aptos-labs/wallet-adapter-core@4.18.1

## 3.7.1

### Patch Changes

- Updated dependencies [67440bf]
- Updated dependencies [bde8112]
  - @aptos-labs/wallet-adapter-core@4.18.0

## 3.7.0

### Minor Changes

- e252fce: Add support for a dapp generated api key

### Patch Changes

- Updated dependencies [d348384]
- Updated dependencies [e252fce]
- Updated dependencies [bd54d77]
  - @aptos-labs/wallet-adapter-core@4.17.0

## 3.6.2

### Patch Changes

- Updated dependencies [3795c56]
  - @aptos-labs/wallet-adapter-core@4.16.0

## 3.6.1

### Patch Changes

- Updated dependencies [3419043]
- Updated dependencies [ee95b8b]
  - @aptos-labs/wallet-adapter-core@4.15.1

## 3.6.0

### Minor Changes

- a2391db: Support a boolean flag to disable the adapter telemetry tool

### Patch Changes

- Updated dependencies [a2391db]
- Updated dependencies [92f7187]
  - @aptos-labs/wallet-adapter-core@4.15.0

## 3.5.10

### Patch Changes

- Updated dependencies [0e37588]
- Updated dependencies [4240f8b]
  - @aptos-labs/wallet-adapter-core@4.14.0

## 3.5.9

### Patch Changes

- Updated dependencies [754f6e1]
- Updated dependencies [754f6e1]
  - @aptos-labs/wallet-adapter-core@4.13.2

## 3.5.8

### Patch Changes

- Updated dependencies [ae2351b]
  - @aptos-labs/wallet-adapter-core@4.13.1

## 3.5.7

### Patch Changes

- Updated dependencies [74f99d2]
- Updated dependencies [3d9ae51]
  - @aptos-labs/wallet-adapter-core@4.13.0

## 3.5.6

### Patch Changes

- Updated dependencies [4fd4527]
  - @aptos-labs/wallet-adapter-core@4.12.1

## 3.5.5

### Patch Changes

- Updated dependencies [d9ce63d]
  - @aptos-labs/wallet-adapter-core@4.12.0

## 3.5.4

### Patch Changes

- Updated dependencies [0b7d07f]
  - @aptos-labs/wallet-adapter-core@4.11.1

## 3.5.3

### Patch Changes

- 91fe52c: Corrected a typo in the last education screen of the `AboutAptosConnect` component.

## 3.5.2

### Patch Changes

- Updated dependencies [f1fb4a5]
  - @aptos-labs/wallet-adapter-core@4.11.0

## 3.5.1

### Patch Changes

- Updated dependencies [249331f]
- Updated dependencies [6bfeb14]
- Updated dependencies [ed4f483]
  - @aptos-labs/wallet-adapter-core@4.10.0

## 3.5.0

### Minor Changes

- 96df1f7: Added `AboutAptosConnect` headless component for building Aptos Connect education screens.
- f23cf43: Fix adapter event communication

### Patch Changes

- Updated dependencies [96df1f7]
- Updated dependencies [f23cf43]
  - @aptos-labs/wallet-adapter-core@4.9.0

## 3.4.3

### Patch Changes

- Updated dependencies [79a0212]
  - @aptos-labs/wallet-adapter-core@4.8.2

## 3.4.2

### Patch Changes

- cbbbe23: Added Dapp id to dappConfig
- Updated dependencies [1644cfc]
- Updated dependencies [cbbbe23]
  - @aptos-labs/wallet-adapter-core@4.8.1

## 3.4.1

### Patch Changes

- 0bdbb0d: Fixed the SVG attributes for the graphic of the Aptos logo.

## 3.4.0

### Minor Changes

- 6bec234: Added `AptosPrivacyPolicy` headless component for building the privacy policy disclaimer that should be displayed below Aptos Connect login options.

## 3.3.1

### Patch Changes

- Updated dependencies [e3df2db]
- Updated dependencies [1580df8]
  - @aptos-labs/wallet-adapter-core@4.8.0

## 3.3.0

### Minor Changes

- 07ee265: Support dappConfig user prop to set SDK wallets configuration

### Patch Changes

- Updated dependencies [07ee265]
  - @aptos-labs/wallet-adapter-core@4.7.0

## 3.2.0

### Minor Changes

- 2e9b7df: Added `getAptosConnectWallets` utility function

### Patch Changes

- Updated dependencies [0672ff4]
  - @aptos-labs/wallet-adapter-core@4.6.0

## 3.1.1

### Patch Changes

- Updated dependencies [c1a9f41]
  - @aptos-labs/wallet-adapter-core@4.5.0

## 3.1.0

### Minor Changes

- 2e9c156: Added `partitionWallets`, `isInstalledOrLoadable`, `isInstallRequired`, and `truncateAddress` utility functions to make it easier to implement custom wallet selectors.
- 2e9c156: Added `WalletItem` headless component for implementing custom wallet selectors.

### Patch Changes

- 2e9c156: Fixed a bug where `WalletProvider` would not automatically attempt to reconnect the wallet when the `autoConnect` is set to true after the initial render.
- Updated dependencies [2e9c156]
  - @aptos-labs/wallet-adapter-core@4.4.0

## 3.0.7

### Patch Changes

- Updated dependencies [79b1bf8]
- Updated dependencies [9566c50]
  - @aptos-labs/wallet-adapter-core@4.3.0

## 3.0.6

### Patch Changes

- Updated dependencies [4db7a8d]
  - @aptos-labs/wallet-adapter-core@4.2.1

## 3.0.5

### Patch Changes

- Updated dependencies [9f94e4d]
  - @aptos-labs/wallet-adapter-core@4.2.0

## 3.0.4

### Patch Changes

- Updated dependencies [cc4021b]
- Updated dependencies [ec6cb0c]
  - @aptos-labs/wallet-adapter-core@4.1.3

## 3.0.3

### Patch Changes

- Updated dependencies [1ff5230]
  - @aptos-labs/wallet-adapter-core@4.1.2

## 3.0.2

### Patch Changes

- 6e152e4: Revert Support account prop to be of AIP-62 AccountInfo type
- Updated dependencies [6e152e4]
  - @aptos-labs/wallet-adapter-core@4.1.1

## 3.0.1

### Patch Changes

- Updated dependencies [3ed84cd]
  - @aptos-labs/wallet-adapter-core@4.1.0

## 3.0.0

### Major Changes

- 2c826a4: Support account prop to be of AIP-62 AccountInfo type

### Patch Changes

- Updated dependencies [2c826a4]
  - @aptos-labs/wallet-adapter-core@4.0.0

## 2.5.1

### Patch Changes

- Updated dependencies [6a58c61]
  - @aptos-labs/wallet-adapter-core@3.16.0

## 2.5.0

### Minor Changes

- 4832532: Wallets opt-in support

### Patch Changes

- Updated dependencies [4832532]
  - @aptos-labs/wallet-adapter-core@3.15.0

## 2.4.0

### Minor Changes

- ef53f38: AIP-62 standard compatible wallet registry list

### Patch Changes

- Updated dependencies [69b6101]
- Updated dependencies [870ee0c]
- Updated dependencies [ef53f38]
  - @aptos-labs/wallet-adapter-core@3.14.0

## 2.3.7

### Patch Changes

- Updated dependencies [19f4fdd]
  - @aptos-labs/wallet-adapter-core@3.13.0

## 2.3.6

### Patch Changes

- 92a1801: Fixed the `useEffect` dependency array for auto-connecting to be `[wallets]` instead of `wallets`
- 106d55c: Export all Interfaces and types
- Updated dependencies [106d55c]
  - @aptos-labs/wallet-adapter-core@3.12.1

## 2.3.5

### Patch Changes

- Updated dependencies [740e909]
- Updated dependencies [2cc2eb5]
- Updated dependencies [e46b930]
  - @aptos-labs/wallet-adapter-core@3.12.0

## 2.3.4

### Patch Changes

- Updated dependencies [ec02b10]
  - @aptos-labs/wallet-adapter-core@3.11.2

## 2.3.3

### Patch Changes

- Updated dependencies [55f9970]
  - @aptos-labs/wallet-adapter-core@3.11.1

## 2.3.2

### Patch Changes

- Updated dependencies [245ce8d]
  - @aptos-labs/wallet-adapter-core@3.11.0

## 2.3.1

### Patch Changes

- Updated dependencies [41f9485]
  - @aptos-labs/wallet-adapter-core@3.10.0

## 2.3.0

### Minor Changes

- 444c708: Fix wallet detection

### Patch Changes

- Updated dependencies [6be2a06]
  - @aptos-labs/wallet-adapter-core@3.9.0

## 2.2.1

### Patch Changes

- Updated dependencies [4127cfb]
  - @aptos-labs/wallet-adapter-core@3.8.0

## 2.2.0

### Minor Changes

- 4d6e2f6: Add AIP-62 wallet standard support

### Patch Changes

- Updated dependencies [4d6e2f6]
  - @aptos-labs/wallet-adapter-core@3.7.0

## 2.1.8

### Patch Changes

- Updated dependencies [8ebd4c7]
  - @aptos-labs/wallet-adapter-core@3.6.0

## 2.1.7

### Patch Changes

- Updated dependencies [4ca4201]
  - @aptos-labs/wallet-adapter-core@3.5.0

## 2.1.6

### Patch Changes

- Updated dependencies [e1e9eb2]
  - @aptos-labs/wallet-adapter-core@3.4.0

## 2.1.5

### Patch Changes

- Updated dependencies [570cbda]
  - @aptos-labs/wallet-adapter-core@3.3.0

## 2.1.4

### Patch Changes

- Updated dependencies [3f38c51]
  - @aptos-labs/wallet-adapter-core@3.2.1

## 2.1.3

### Patch Changes

- Updated dependencies [12163ca]
- Updated dependencies [a6f0e46]
  - @aptos-labs/wallet-adapter-core@3.2.0

## 2.1.2

### Patch Changes

- a1c08cc: Export missing InputTransactionData type

## 2.1.1

### Patch Changes

- 6266a29: Consolidate options argument on signAndSubmitTransaction
- Updated dependencies [6266a29]
  - @aptos-labs/wallet-adapter-core@3.1.1

## 2.1.0

### Minor Changes

- aa3d15a: Make sender optional when sign and submit single signer transaction

### Patch Changes

- Updated dependencies [6257015]
- Updated dependencies [aa3d15a]
  - @aptos-labs/wallet-adapter-core@3.1.0

## 2.0.0

### Major Changes

- 31e0084: Support TypeScript SDK V2. Fully compatible with existing SDK V1 and Wallet Adapter V1
  but with a full SDK V2 support for the dapp.
  - Add support for SDK V2 input types
  - `signAndSubmitTransaction()` accept only SDK V2 transaction input type
  - Implement a `submitTransaction()` function for multi signers transactions
  - `signTransaction()` to support both SDK V1 and V2 versions
  - Convert wallet `SignedTransaction` response from `signTransaction()` to TS SDK V2 `AccountAuthenticator`
  - Demo app to demonstrate different trnsaction flows - single signer, sponsor and multi agent transactions
  - Reject promise on core and/or provider errors instead of just returning `false`
  - Use `@aptos-labs/ts-sdk@experimental` version `0.0.7`

### Patch Changes

- Updated dependencies [31e0084]
  - @aptos-labs/wallet-adapter-core@3.0.0

## 1.4.0

### Minor Changes

- 7acfa69: Adding support for the new Typescript SDK in the package `@aptos-labs/ts-sdk`. The wallet adapter now supports submitting a basic transaction with the new SDK types.

### Patch Changes

- dd6e1ed: Moves dependencies to peer dependencies as needed
- Updated dependencies [7acfa69]
- Updated dependencies [dd6e1ed]
  - @aptos-labs/wallet-adapter-core@2.6.0

## 1.3.2

### Patch Changes

- 7e314e5: Update aptos dependency
- Updated dependencies [7e314e5]
  - @aptos-labs/wallet-adapter-core@2.5.1

## 1.3.1

### Patch Changes

- Updated dependencies [c95933a]
  - @aptos-labs/wallet-adapter-core@2.5.0

## 1.3.0

### Minor Changes

- 3834890: Add an optional `onError` prop to error handle wallet callbacks

### Patch Changes

- Updated dependencies [d2a0bbd]
- Updated dependencies [b0586e8]
  - @aptos-labs/wallet-adapter-core@2.4.0

## 1.2.3

### Patch Changes

- dc98bf4: fix sendAndSubmitTransaction params
- Updated dependencies [dc98bf4]
  - @aptos-labs/wallet-adapter-core@2.3.3

## 1.2.2

### Patch Changes

- 22ecf6a: Throw `wallet already connected` error when trying to connect to an already connected wallet
- e4b06de: Await for wallet connect request before setting isLoading state
- Updated dependencies [22ecf6a]
  - @aptos-labs/wallet-adapter-core@2.3.2

## 1.2.1

### Patch Changes

- Updated dependencies [06f334f]
  - @aptos-labs/wallet-adapter-core@2.3.1

## 1.2.0

### Minor Changes

- 1605d28: Support ReadonlyArray of Wallets in AptosWalletAdapterProvider and WalletCore

### Patch Changes

- Updated dependencies [bb1595e]
- Updated dependencies [1605d28]
  - @aptos-labs/wallet-adapter-core@2.3.0

## 1.1.0

### Minor Changes

- d8d5a8a: Support deeplink on React Provider and Nextjs demo app

## 1.0.6

### Patch Changes

- Updated dependencies [814939c]
  - @aptos-labs/wallet-adapter-core@2.2.0

## 1.0.5

### Patch Changes

- 56a3f9f: BCS transaction support in react provider package

## 1.0.4

### Patch Changes

- 8dea640: Fix wallet adapter auto reconnect on page refresh
- Updated dependencies [50968c4]
- Updated dependencies [8dea640]
  - @aptos-labs/wallet-adapter-core@2.1.0

## 1.0.3

### Patch Changes

- 03eb0f5: Define core package version to use

## 0.2.4

### Patch Changes

- e03f79c: Update Blocto and Martian package version and fix a minor autoConnect bug

## 0.2.3

### Patch Changes

- 7498973: Support Loadable wallet for ant-design and export NetworkName

## 0.2.2

### Patch Changes

- 552d255: Add react package as a dependency

## 0.2.1

### Patch Changes

- c3eb031: Export WalletReadyState enum from react package

## 0.2.0

### Minor Changes

- 6e53116: Add support to verify a signed message

### Patch Changes

- Updated dependencies [18a0429]
- Updated dependencies [42e29f6]
- Updated dependencies [576bb57]
- Updated dependencies [6e53116]
  - @aptos-labs/wallet-adapter-core@0.2.0
