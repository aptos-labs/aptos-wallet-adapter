# @aptos-labs/wallet-adapter-mui-design

## 7.0.3

### Patch Changes

- Updated dependencies [4049a01]
  - @aptos-labs/wallet-adapter-react@10.2.0

## 7.0.2

### Patch Changes

- Updated dependencies [692c55b]
  - @aptos-labs/wallet-adapter-react@10.1.0

## 7.0.1

### Patch Changes

- 25f61e4: Update dependencies to their latest versions, including Wormhole SDK 6, `@mysten/sui` 3, antd 6, and React 19 type compatibility.
- Updated dependencies [25f61e4]
  - @aptos-labs/wallet-adapter-react@10.0.1

## 7.0.0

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
  - @aptos-labs/wallet-adapter-react@10.0.0

## 6.0.0

### Major Changes

- f7f70a7: Support `@aptos-labs/ts-sdk` 7.x and `@aptos-labs/wallet-standard` 2.x, and ship packages as ESM-only.

  Consumers must upgrade to ts-sdk `^7.1.0` (Node 22+, ESM `import` only — CommonJS `require()` is no longer supported). See the [ts-sdk 7.0 upgrade guide](https://github.com/aptos-labs/aptos-ts-sdk/blob/main/upgrade-guides/UPGRADE_GUIDE_7.0.0.md).

  Package TypeScript configs use `moduleResolution: "bundler"`. Published packages type-check with TypeScript 7.0 (`tsc`). Next.js 15 demo apps keep the TypeScript 6 compiler API (`@typescript/typescript6`) so Next can load `tsconfig` paths, and `@typescript/native` for the TypeScript 7 `tsc` binary.

### Patch Changes

- 4442d3f: Raise same-major dependency floors (ethers 6.17, viem 2.57, Solana web3.js 1.99, antd 5.29, MUI 5.18, Radix slot 1.5, and related packages).
- Updated dependencies [4442d3f]
- Updated dependencies [f7f70a7]
  - @aptos-labs/wallet-adapter-react@9.0.0

## 5.5.6

### Patch Changes

- @aptos-labs/wallet-adapter-react@8.3.3

## 5.5.5

### Patch Changes

- Updated dependencies [b19c8c2]
  - @aptos-labs/wallet-adapter-react@8.3.2

## 5.5.4

### Patch Changes

- @aptos-labs/wallet-adapter-react@8.3.1

## 5.5.3

### Patch Changes

- Updated dependencies [f2e7a4e]
  - @aptos-labs/wallet-adapter-react@8.3.0

## 5.5.2

### Patch Changes

- @aptos-labs/wallet-adapter-react@8.2.2

## 5.5.1

### Patch Changes

- Updated dependencies [0379135]
  - @aptos-labs/wallet-adapter-react@8.2.1

## 5.5.0

### Minor Changes

- 39def14: Add Sui cross-chain CCTP transfers

### Patch Changes

- Updated dependencies [494adef]
  - @aptos-labs/wallet-adapter-react@8.2.0

## 5.4.0

### Minor Changes

- f70e69b: Revert cross-chain wallet initialization in AptosWalletAdapterProvider

### Patch Changes

- Updated dependencies [f70e69b]
  - @aptos-labs/wallet-adapter-react@8.1.0

## 5.3.11

### Patch Changes

- 7f28e7b: [Fix] Build packages for release
- Updated dependencies [7f28e7b]
  - @aptos-labs/wallet-adapter-react@8.0.2

## 5.3.10

### Patch Changes

- Updated dependencies [0e6ae15]
  - @aptos-labs/wallet-adapter-react@8.0.1

## 5.3.9

### Patch Changes

- Updated dependencies [378146b]
- Updated dependencies [69c5d26]
  - @aptos-labs/wallet-adapter-react@8.0.0

## 5.3.8

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.2.8

## 5.3.7

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.2.7

## 5.3.6

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.2.6

## 5.3.5

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.2.5

## 5.3.4

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.2.4

## 5.3.3

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.2.3

## 5.3.2

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.2.2

## 5.3.1

### Patch Changes

- 19e7e2a: Deprecate aptos connect functions and constants in favor of petra web
- Updated dependencies [19e7e2a]
  - @aptos-labs/wallet-adapter-react@7.2.1

## 5.3.0

### Minor Changes

- d2d308c: Bump @aptos-connect/wallet-adapter-plugin to 2.7.0
- b3474b3: Update AC dns to web.petra.app
- 499e03e: Rename aptos connect to petra web

### Patch Changes

- Updated dependencies [d2d308c]
- Updated dependencies [b3474b3]
- Updated dependencies [499e03e]
  - @aptos-labs/wallet-adapter-react@7.2.0

## 5.2.0

### Minor Changes

- 7cfd347: Add cross chain wallet support to MUI wallet selector

## 5.1.3

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.1.3

## 5.1.2

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.1.2

## 5.1.1

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.1.1

## 5.1.0

### Minor Changes

- e554d03: Upgrade underlying dependencies for the wallet adapter

### Patch Changes

- Updated dependencies [e554d03]
  - @aptos-labs/wallet-adapter-react@7.1.0

## 5.0.7

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.0.7

## 5.0.6

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.0.6

## 5.0.5

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.0.5

## 5.0.4

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.0.4

## 5.0.3

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.0.3

## 5.0.2

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.0.2

## 5.0.1

### Patch Changes

- @aptos-labs/wallet-adapter-react@7.0.1

## 5.0.0

### Major Changes

- b80eff6: Add support for transactionSubmitter, bump minimum TS SDK version to 3.x.x

### Patch Changes

- Updated dependencies [b80eff6]
  - @aptos-labs/wallet-adapter-react@7.0.0

## 4.1.1

### Patch Changes

- Updated dependencies [fae2bf0]
  - @aptos-labs/wallet-adapter-react@6.2.0

## 4.1.0

### Minor Changes

- 858d764: Add React version ^19 as a peer dependency

## 4.0.22

### Patch Changes

- @aptos-labs/wallet-adapter-react@6.1.2

## 4.0.21

### Patch Changes

- @aptos-labs/wallet-adapter-react@6.1.1

## 4.0.20

### Patch Changes

- Updated dependencies [8675c83]
  - @aptos-labs/wallet-adapter-react@6.1.0

## 4.0.19

### Patch Changes

- @aptos-labs/wallet-adapter-react@6.0.4

## 4.0.18

### Patch Changes

- @aptos-labs/wallet-adapter-react@6.0.3

## 4.0.17

### Patch Changes

- @aptos-labs/wallet-adapter-react@6.0.2

## 4.0.16

### Patch Changes

- @aptos-labs/wallet-adapter-react@6.0.1

## 4.0.15

### Patch Changes

- @aptos-labs/wallet-adapter-react@6.0.0

## 4.0.14

### Patch Changes

- @aptos-labs/wallet-adapter-react@5.0.5

## 4.0.13

### Patch Changes

- @aptos-labs/wallet-adapter-react@5.0.4

## 4.0.12

### Patch Changes

- @aptos-labs/wallet-adapter-react@5.0.3

## 4.0.11

### Patch Changes

- @aptos-labs/wallet-adapter-react@5.0.2

## 4.0.10

### Patch Changes

- @aptos-labs/wallet-adapter-react@5.0.1

## 4.0.9

### Patch Changes

- Updated dependencies [ad3b6bb]
  - @aptos-labs/wallet-adapter-react@5.0.0

## 4.0.8

### Patch Changes

- Updated dependencies [8fea651]
  - @aptos-labs/wallet-adapter-react@4.1.5

## 4.0.7

### Patch Changes

- 25ab2ef: Allow users to perform connections when the wallet is `_connected` but `_account` is `null`
- Updated dependencies [25ab2ef]
  - @aptos-labs/wallet-adapter-react@4.1.4

## 4.0.6

### Patch Changes

- @aptos-labs/wallet-adapter-react@4.1.3

## 4.0.5

### Patch Changes

- @aptos-labs/wallet-adapter-react@4.1.2

## 4.0.4

### Patch Changes

- Updated dependencies [6520e32]
  - @aptos-labs/wallet-adapter-react@4.1.1

## 4.0.3

### Patch Changes

- Updated dependencies [f11ea12]
- Updated dependencies [e0107ac]
  - @aptos-labs/wallet-adapter-react@4.1.0

## 4.0.2

### Patch Changes

- @aptos-labs/wallet-adapter-react@4.0.2

## 4.0.1

### Patch Changes

- @aptos-labs/wallet-adapter-react@4.0.1

## 4.0.0

### Major Changes

- ce53a2b: Major upgrade to only support AIP-62 standard compatible wallets

### Patch Changes

- Updated dependencies [ce53a2b]
  - @aptos-labs/wallet-adapter-react@4.0.0

## 3.1.0

### Minor Changes

- 99dc712: Bump package versions

### Patch Changes

- Updated dependencies [99dc712]
  - @aptos-labs/wallet-adapter-react@3.8.0

## 3.0.25

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.7.11

## 3.0.24

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.7.10

## 3.0.23

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.7.9

## 3.0.22

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.7.8

## 3.0.21

### Patch Changes

- ca1dc8e: Bump all packages version to fix broken previous version
- Updated dependencies [ca1dc8e]
  - @aptos-labs/wallet-adapter-react@3.7.7

## 3.0.20

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.7.6

## 3.0.19

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.7.5

## 3.0.18

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.7.4

## 3.0.17

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.7.3

## 3.0.16

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.7.2

## 3.0.15

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.7.1

## 3.0.14

### Patch Changes

- Updated dependencies [e252fce]
  - @aptos-labs/wallet-adapter-react@3.7.0

## 3.0.13

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.6.2

## 3.0.12

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.6.1

## 3.0.11

### Patch Changes

- Updated dependencies [a2391db]
  - @aptos-labs/wallet-adapter-react@3.6.0

## 3.0.10

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.5.10

## 3.0.9

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.5.9

## 3.0.8

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.5.8

## 3.0.7

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.5.7

## 3.0.6

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.5.6

## 3.0.5

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.5.5

## 3.0.4

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.5.4

## 3.0.3

### Patch Changes

- Updated dependencies [91fe52c]
  - @aptos-labs/wallet-adapter-react@3.5.3

## 3.0.2

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.5.2

## 3.0.1

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.5.1

## 3.0.0

### Major Changes

- 96df1f7: Renamed `sortDefaultWallets` prop to `sortAvailableWallets` and `sortMoreWallets` prop to `sortInstallableWallets`. Also added `sortAptosConnectWallets` prop.

### Minor Changes

- 96df1f7: Added Aptos Connect education screens to the wallet selector modal.

### Patch Changes

- Updated dependencies [96df1f7]
- Updated dependencies [f23cf43]
  - @aptos-labs/wallet-adapter-react@3.5.0

## 2.9.3

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.4.3

## 2.9.2

### Patch Changes

- Updated dependencies [cbbbe23]
  - @aptos-labs/wallet-adapter-react@3.4.2

## 2.9.1

### Patch Changes

- Updated dependencies [0bdbb0d]
  - @aptos-labs/wallet-adapter-react@3.4.1

## 2.9.0

### Minor Changes

- b31ed77: Added optional `modalMaxWidth` prop.

## 2.8.0

### Minor Changes

- 6bec234: Added privacy policy disclaimer below Aptos Connect login options.

### Patch Changes

- Updated dependencies [6bec234]
  - @aptos-labs/wallet-adapter-react@3.4.0

## 2.7.1

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.3.1

## 2.7.0

### Minor Changes

- 5bcae5e: Added `sortDefaultWallets` and `sortMoreWallets` props to `WalletConnector`.
- 5bcae5e: Exposed `WalletConnectorProps` interface.

### Patch Changes

- Updated dependencies [07ee265]
  - @aptos-labs/wallet-adapter-react@3.3.0

## 2.6.0

### Minor Changes

- 65e4d1c: Update `WalletConnector` to new UI layout for Aptos Connect

## 2.5.10

### Patch Changes

- Updated dependencies [2e9b7df]
  - @aptos-labs/wallet-adapter-react@3.2.0

## 2.5.9

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.1.1

## 2.5.8

### Patch Changes

- Updated dependencies [2e9c156]
- Updated dependencies [2e9c156]
- Updated dependencies [2e9c156]
  - @aptos-labs/wallet-adapter-react@3.1.0

## 2.5.7

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.0.7

## 2.5.6

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.0.6

## 2.5.5

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.0.5

## 2.5.4

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.0.4

## 2.5.3

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.0.3

## 2.5.2

### Patch Changes

- 6e152e4: Revert Support account prop to be of AIP-62 AccountInfo type
- Updated dependencies [6e152e4]
  - @aptos-labs/wallet-adapter-react@3.0.2

## 2.5.1

### Patch Changes

- @aptos-labs/wallet-adapter-react@3.0.1

## 2.5.0

### Minor Changes

- 2c826a4: Support account prop to be of AIP-62 AccountInfo type

### Patch Changes

- Updated dependencies [2c826a4]
  - @aptos-labs/wallet-adapter-react@3.0.0

## 2.4.2

### Patch Changes

- @aptos-labs/wallet-adapter-react@2.5.1

## 2.4.1

### Patch Changes

- Updated dependencies [4832532]
  - @aptos-labs/wallet-adapter-react@2.5.0

## 2.4.0

### Minor Changes

- ef53f38: AIP-62 standard compatible wallet registry list

### Patch Changes

- Updated dependencies [ef53f38]
  - @aptos-labs/wallet-adapter-react@2.4.0

## 2.3.6

### Patch Changes

- @aptos-labs/wallet-adapter-react@2.3.7

## 2.3.5

### Patch Changes

- Updated dependencies [92a1801]
- Updated dependencies [106d55c]
  - @aptos-labs/wallet-adapter-react@2.3.6

## 2.3.4

### Patch Changes

- @aptos-labs/wallet-adapter-react@2.3.5

## 2.3.3

### Patch Changes

- @aptos-labs/wallet-adapter-react@2.3.4

## 2.3.2

### Patch Changes

- @aptos-labs/wallet-adapter-react@2.3.3

## 2.3.1

### Patch Changes

- @aptos-labs/wallet-adapter-react@2.3.2

## 2.3.0

### Minor Changes

- 41f9485: Implement GA4

### Patch Changes

- @aptos-labs/wallet-adapter-react@2.3.1

## 2.2.0

### Minor Changes

- 4d6e2f6: Add AIP-62 wallet standard support

### Patch Changes

- Updated dependencies [4d6e2f6]
  - @aptos-labs/wallet-adapter-react@2.2.0

## 2.1.0

### Minor Changes

- 12163ca: Updated SDK dependencies

### Patch Changes

- @aptos-labs/wallet-adapter-react@2.1.3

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
  - @aptos-labs/wallet-adapter-react@2.0.0

## 1.0.7

### Patch Changes

- dd6e1ed: Moves dependencies to peer dependencies as needed
- Updated dependencies [7acfa69]
- Updated dependencies [dd6e1ed]
  - @aptos-labs/wallet-adapter-react@1.4.0

## 1.0.5

### Patch Changes

- 7e314e5: Update aptos dependency
- Updated dependencies [7e314e5]
  - @aptos-labs/wallet-adapter-react@1.3.2

## 1.0.4

### Patch Changes

- @aptos-labs/wallet-adapter-react@1.3.1

## 1.0.3

### Patch Changes

- Updated dependencies [3834890]
  - @aptos-labs/wallet-adapter-react@1.3.0

## 1.0.2

### Patch Changes

- Updated dependencies [dc98bf4]
  - @aptos-labs/wallet-adapter-react@1.2.3

## 1.0.1

### Patch Changes

- Updated dependencies [22ecf6a]
- Updated dependencies [e4b06de]
  - @aptos-labs/wallet-adapter-react@1.2.2

## 1.0.0

### Major Changes

- 06f334f: @aptos-labs/wallet-adapter-core:
  Fixes ssr issue with checking for mobile wallets

  @aptos-labs/wallet-adapter-mui-design:
  Breaking:
  When on a mobile phone on the native browser, we removed all wallets that are not able to be deep linked to.
  The previous functionally would take them to the extension, which would not help users on mobile phones.

### Patch Changes

- @aptos-labs/wallet-adapter-react@1.2.1

## 0.3.5

### Patch Changes

- Updated dependencies [1605d28]
  - @aptos-labs/wallet-adapter-react@1.2.0

## 0.3.4

### Patch Changes

- Updated dependencies [d8d5a8a]
  - @aptos-labs/wallet-adapter-react@1.1.0

## 0.3.3

### Patch Changes

- @aptos-labs/wallet-adapter-react@1.0.6

## 0.3.2

### Patch Changes

- Updated dependencies [56a3f9f]
  - @aptos-labs/wallet-adapter-react@1.0.5

## 0.3.1

### Patch Changes

- Updated dependencies [8dea640]
  - @aptos-labs/wallet-adapter-react@1.0.4

## 0.3.0

### Minor Changes

- 55727e0: Update mui package design layout

## 0.2.0

### Minor Changes

- be2e1ac: enable ans name display on mui package

## 0.1.2

### Patch Changes

- 03eb0f5: Define core package version to use
- Updated dependencies [03eb0f5]
  - @aptos-labs/wallet-adapter-react@1.0.3

## 0.1.1

### Patch Changes

- 2678efe: Fix Loadable wallet connection for mui design

## 0.1.0

### Minor Changes

- f62830b: Add MUI framework design package to the wallet adapter with updated nextjs example
