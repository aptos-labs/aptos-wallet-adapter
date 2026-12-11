---
"@aptos-labs/wallet-adapter-core": minor
"@aptos-labs/wallet-adapter-react": minor
---

Enable post-quantum SLH-DSA-SHA2-128s (AIP-137) support by default by registering `@aptos-labs/ts-sdk/slh-dsa-sha2-128s` from `@aptos-labs/wallet-adapter-core`'s main entrypoint (automatically inherited by `@aptos-labs/wallet-adapter-react`).

Updates `@aptos-labs/wallet-adapter-core`'s `@aptos-labs/ts-sdk` peer dependency to `^8.0.0` since `@aptos-labs/ts-sdk/slh-dsa-sha2-128s` requires `ts-sdk` v8.
