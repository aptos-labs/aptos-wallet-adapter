---
"@aptos-labs/derived-wallet-base": patch
"@aptos-labs/derived-wallet-ethereum": patch
"@aptos-labs/derived-wallet-solana": patch
"@aptos-labs/cross-chain-core": minor
---

Replace `instanceof` checks on values that can cross package boundaries (ethers `BrowserProvider`, Solana `WalletError` / `Transaction`, `SolanaDerivedWallet`, ts-sdk payloads and signatures, Wormhole `UniversalAddress`) with structural checks, so they keep working when a dapp ends up with a different copy of a dependency. Add `isTransferError` and `isWithdrawError` type guards to `@aptos-labs/cross-chain-core`.
