---
"@aptos-labs/wallet-adapter-core": patch
---

Deduplicate concurrent `getLedgerInfo` chain ID prefetch requests across the built-in Petra Web wallets during `getSDKWallets` initialization on non-mainnet/testnet networks.
