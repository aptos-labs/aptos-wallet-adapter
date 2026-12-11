/**
 * Opt-in SLH-DSA-SHA2-128s (AIP-137) post-quantum signature support for
 * `@aptos-labs/wallet-adapter-react`.
 *
 * Requires `@aptos-labs/ts-sdk@^8.0.0`. Importing this subpath registers
 * SLH-DSA-SHA2-128s public key and signature variants in `@aptos-labs/ts-sdk`
 * so wallet adapter operations (including built-in Petra Web wallets and
 * `submitTransaction`) work with SLH-DSA accounts without pulling
 * `@noble/post-quantum` into non-SLH bundles or breaking
 * `@aptos-labs/ts-sdk@7.x` consumers.
 */
import "@aptos-labs/wallet-adapter-core/slh-dsa-sha2-128s";

export {
  SlhDsaSha2128sPrivateKey,
  SlhDsaSha2128sPublicKey,
  SlhDsaSha2128sSignature,
} from "@aptos-labs/wallet-adapter-core/slh-dsa-sha2-128s";
