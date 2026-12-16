---
"@aptos-labs/wallet-adapter-core": minor
---

Rebuild objects returned by wallets (account address and public key, sign-in / sign-message signatures, and transaction authenticators) with the adapter's own `@aptos-labs/ts-sdk` when the wallet created them with a different copy, so ts-sdk's `instanceof` checks (simulation, signed-transaction building, signature verification) keep working. Treat wallet feature versions at or above 1.1.0 (not only exactly "1.1.0") as supporting the 1.1 transaction input. Export the `normalize*` and `isFeatureVersionAtLeast` helpers.
