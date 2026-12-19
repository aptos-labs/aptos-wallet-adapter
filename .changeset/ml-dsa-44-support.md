---
"@aptos-labs/wallet-adapter-core": minor
"@aptos-labs/wallet-adapter-react": minor
"@aptos-labs/cross-chain-core": minor
---

Enable post-quantum ML-DSA-44 (FIPS 204) support by default by registering `@aptos-labs/ts-sdk/ml-dsa-44` from `@aptos-labs/wallet-adapter-core`'s main entrypoint (automatically inherited by `@aptos-labs/wallet-adapter-react` and `@aptos-labs/cross-chain-core`).

Updates `@aptos-labs/wallet-adapter-core` and `@aptos-labs/cross-chain-core`'s `@aptos-labs/ts-sdk` peer dependency to `^8.2.0` since `@aptos-labs/ts-sdk/ml-dsa-44` requires the ML-DSA-44 minor release of `ts-sdk`.
