import {
  AccountAddress,
  AccountAuthenticator,
  AnyPublicKey,
  AnySignature,
  Deserializer,
  Ed25519PublicKey,
  Ed25519Signature,
  MultiEd25519PublicKey,
  MultiEd25519Signature,
  MultiKey,
  MultiKeySignature,
  type PublicKey,
  type Signature,
} from "@aptos-labs/ts-sdk";
import { AccountInfo } from "@aptos-labs/wallet-standard";

/*
 * Wallets (browser extensions in particular) build the objects they return with
 * their own bundled copy of `@aptos-labs/ts-sdk`. Those objects fail `instanceof`
 * checks against the dapp's copy, and ts-sdk relies on `instanceof` when
 * simulating, building signed transactions and verifying signatures.
 *
 * The helpers below rebuild such objects with this package's ts-sdk by
 * round-tripping them through BCS. Objects that already belong to this copy,
 * that we can't identify (e.g. derived-wallet public keys), or that fail to
 * deserialize (e.g. a variant newer than our ts-sdk knows) are returned as-is.
 */

interface BcsSerializable {
  bcsToBytes(): Uint8Array;
}

function hasBcsToBytes(value: unknown): value is BcsSerializable {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Partial<BcsSerializable>).bcsToBytes === "function"
  );
}

function reparse<T>(
  value: BcsSerializable,
  deserialize: (deserializer: Deserializer) => T,
): T | undefined {
  try {
    return deserialize(new Deserializer(value.bcsToBytes()));
  } catch {
    return undefined;
  }
}

type PublicKeyKind = "ed25519" | "multiEd25519" | "singleKey" | "multiKey";

function publicKeyKind(publicKey: unknown): PublicKeyKind | undefined {
  if (publicKey instanceof Ed25519PublicKey) return "ed25519";
  if (publicKey instanceof MultiEd25519PublicKey) return "multiEd25519";
  if (publicKey instanceof AnyPublicKey) return "singleKey";
  if (publicKey instanceof MultiKey) return "multiKey";
  if (typeof publicKey !== "object" || publicKey === null) return undefined;

  const pk = publicKey as PublicKey;
  // Order matters: check the multi-key shapes before the single-key ones.
  if (MultiKey.isInstance(pk)) return "multiKey";
  if ("publicKeys" in pk && "threshold" in pk) return "multiEd25519";
  if (AnyPublicKey.isInstance(pk)) return "singleKey";
  if (Ed25519PublicKey.isInstance(pk)) return "ed25519";
  return undefined;
}

/**
 * Rebuild a wallet-provided public key with this package's ts-sdk.
 */
export function normalizePublicKey<T extends PublicKey>(publicKey: T): T {
  if (!hasBcsToBytes(publicKey)) return publicKey;
  switch (publicKeyKind(publicKey)) {
    case "ed25519":
      if (publicKey instanceof Ed25519PublicKey) return publicKey;
      return (reparse(publicKey, (d) => Ed25519PublicKey.deserialize(d)) ??
        publicKey) as T;
    case "multiEd25519":
      if (publicKey instanceof MultiEd25519PublicKey) return publicKey;
      return (reparse(publicKey, (d) => MultiEd25519PublicKey.deserialize(d)) ??
        publicKey) as T;
    case "singleKey":
      if (publicKey instanceof AnyPublicKey) return publicKey;
      return (reparse(publicKey, (d) => AnyPublicKey.deserialize(d)) ??
        publicKey) as T;
    case "multiKey":
      if (publicKey instanceof MultiKey) return publicKey;
      return (reparse(publicKey, (d) => MultiKey.deserialize(d)) ??
        publicKey) as T;
    default:
      return publicKey;
  }
}

/**
 * Rebuild a wallet-provided signature with this package's ts-sdk, using the
 * (normalized) public key it was produced for to pick the signature type.
 */
export function normalizeSignature<T extends Signature>(
  signature: T,
  publicKey: PublicKey | undefined,
): T {
  if (!hasBcsToBytes(signature)) return signature;
  switch (publicKeyKind(publicKey)) {
    case "ed25519":
      if (signature instanceof Ed25519Signature) return signature;
      return (reparse(signature, (d) => Ed25519Signature.deserialize(d)) ??
        signature) as T;
    case "multiEd25519":
      if (signature instanceof MultiEd25519Signature) return signature;
      return (reparse(signature, (d) => MultiEd25519Signature.deserialize(d)) ??
        signature) as T;
    case "singleKey":
      if (signature instanceof AnySignature) return signature;
      return (reparse(signature, (d) => AnySignature.deserialize(d)) ??
        signature) as T;
    case "multiKey":
      if (signature instanceof MultiKeySignature) return signature;
      return (reparse(signature, (d) => MultiKeySignature.deserialize(d)) ??
        signature) as T;
    default:
      return signature;
  }
}

/**
 * Rebuild a wallet-provided transaction authenticator with this package's ts-sdk.
 */
export function normalizeAccountAuthenticator<T extends AccountAuthenticator>(
  authenticator: T,
): T {
  if (
    authenticator instanceof AccountAuthenticator ||
    !hasBcsToBytes(authenticator)
  ) {
    return authenticator;
  }
  return (reparse(authenticator, (d) => AccountAuthenticator.deserialize(d)) ??
    authenticator) as T;
}

function normalizeAccountAddress(address: AccountAddress): AccountAddress {
  if (address instanceof AccountAddress) return address;
  const { toUint8Array } = address as Partial<AccountAddress>;
  if (typeof toUint8Array === "function") {
    try {
      return new AccountAddress(toUint8Array.call(address));
    } catch {
      // fall through
    }
  }
  return address;
}

/**
 * Rebuild a wallet-provided `AccountInfo` so its address and public key belong
 * to this package's ts-sdk. Returns the input unchanged when nothing needed
 * rebuilding.
 */
export function normalizeAccountInfo(account: AccountInfo): AccountInfo {
  const address = normalizeAccountAddress(account.address);
  const publicKey = normalizePublicKey(account.publicKey);
  if (address === account.address && publicKey === account.publicKey) {
    return account;
  }
  return new AccountInfo({ address, publicKey, ansName: account.ansName });
}

/**
 * Whether a wallet-standard feature `version` is at least `minimum`
 * (numeric comparison of dot-separated parts, e.g. "1.10.0" >= "1.2.0").
 */
export function isFeatureVersionAtLeast(
  version: string | undefined,
  minimum: string,
): boolean {
  if (typeof version !== "string") return false;
  const parse = (v: string) =>
    v.split(".").map((part) => Number.parseInt(part, 10));
  const actual = parse(version);
  const expected = parse(minimum);
  if (actual.some(Number.isNaN)) return false;
  for (let i = 0; i < expected.length; i++) {
    const a = actual[i] ?? 0;
    const e = expected[i] ?? 0;
    if (a !== e) return a > e;
  }
  return true;
}
