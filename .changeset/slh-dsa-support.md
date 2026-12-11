---
"@aptos-labs/wallet-adapter-core": minor
"@aptos-labs/wallet-adapter-react": minor
---

Add opt-in SLH-DSA-SHA2-128s (AIP-137) subpath exports (`@aptos-labs/wallet-adapter-core/slh-dsa-sha2-128s` and `@aptos-labs/wallet-adapter-react/slh-dsa-sha2-128s`) for `@aptos-labs/ts-sdk@^8.0.0` consumers.

Importing either subpath registers SLH-DSA key, signature, and authenticator BCS deserialization variants in `@aptos-labs/ts-sdk` and re-exports `SlhDsaSha2128sPrivateKey`, `SlhDsaSha2128sPublicKey`, and `SlhDsaSha2128sSignature`, without pulling `@noble/post-quantum` into non-SLH bundles or breaking `@aptos-labs/ts-sdk@7.x` consumers.
