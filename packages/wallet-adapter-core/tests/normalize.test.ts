import {
  AccountAddress,
  AccountAuthenticator,
  AccountAuthenticatorEd25519,
  AnyPublicKey,
  AnySignature,
  Ed25519PrivateKey,
  Ed25519PublicKey,
  Ed25519Signature,
  MultiEd25519PublicKey,
  MultiEd25519Signature,
  MultiKey,
} from "@aptos-labs/ts-sdk";
import { AccountInfo } from "@aptos-labs/wallet-standard";
import { describe, expect, it } from "vitest";
import {
  isFeatureVersionAtLeast,
  normalizeAccountAuthenticator,
  normalizeAccountInfo,
  normalizePublicKey,
  normalizeSignature,
} from "../src/utils/normalize";
import { foreign } from "./mocks/foreign";

const privateKey = new Ed25519PrivateKey(new Uint8Array(32).fill(7));
const ed25519PublicKey = privateKey.publicKey();
const otherKey = new Ed25519PrivateKey(new Uint8Array(32).fill(9)).publicKey();
const message = new TextEncoder().encode("hello");

describe("normalizePublicKey", () => {
  const cases: [string, any, any][] = [
    ["Ed25519PublicKey", ed25519PublicKey, Ed25519PublicKey],
    ["AnyPublicKey", new AnyPublicKey(ed25519PublicKey), AnyPublicKey],
    [
      "MultiKey",
      new MultiKey({
        publicKeys: [ed25519PublicKey, otherKey],
        signaturesRequired: 1,
      }),
      MultiKey,
    ],
    [
      "MultiEd25519PublicKey",
      new MultiEd25519PublicKey({
        publicKeys: [ed25519PublicKey, otherKey],
        threshold: 1,
      }),
      MultiEd25519PublicKey,
    ],
  ];

  it.each(cases)("rebuilds a foreign %s", (_name, real, cls) => {
    const fromWallet = foreign(real);
    expect(fromWallet).not.toBeInstanceOf(cls);

    const normalized = normalizePublicKey(fromWallet);
    expect(normalized).toBeInstanceOf(cls);
    expect(normalized.bcsToBytes()).toEqual(real.bcsToBytes());
  });

  it.each(cases)("returns a local %s unchanged", (_name, real) => {
    expect(normalizePublicKey(real)).toBe(real);
  });

  it("leaves unrecognised public keys (e.g. derived-wallet keys) unchanged", () => {
    const custom = {
      domain: "example.com",
      authenticationFunction: "0x1::m::f",
      bcsToBytes: () => new Uint8Array([1, 2, 3]),
    } as any;
    expect(normalizePublicKey(custom)).toBe(custom);
  });
});

describe("normalizeSignature", () => {
  it("rebuilds a foreign AnySignature for a local AnyPublicKey", () => {
    const publicKey = new AnyPublicKey(ed25519PublicKey);
    const signature = foreign(new AnySignature(privateKey.sign(message)));

    const normalized = normalizeSignature(signature, publicKey);
    expect(normalized).toBeInstanceOf(AnySignature);
    expect(publicKey.verifySignature({ message, signature: normalized })).toBe(
      true,
    );
  });

  it("rebuilds a foreign Ed25519Signature", () => {
    const signature = foreign(privateKey.sign(message));
    const normalized = normalizeSignature(signature, ed25519PublicKey);
    expect(normalized).toBeInstanceOf(Ed25519Signature);
    expect(
      ed25519PublicKey.verifySignature({ message, signature: normalized }),
    ).toBe(true);
  });

  it("makes a foreign MultiEd25519Signature verifiable", () => {
    const publicKey = new MultiEd25519PublicKey({
      publicKeys: [ed25519PublicKey, otherKey],
      threshold: 1,
    });
    const signature = foreign(
      new MultiEd25519Signature({
        signatures: [privateKey.sign(message)],
        bitmap: MultiEd25519Signature.createBitmap({ bits: [0] }),
      }),
    );

    // The problem: ts-sdk rejects the foreign signature via `instanceof`.
    expect(publicKey.verifySignature({ message, signature })).toBe(false);

    const normalized = normalizeSignature(signature, publicKey);
    expect(normalized).toBeInstanceOf(MultiEd25519Signature);
    expect(publicKey.verifySignature({ message, signature: normalized })).toBe(
      true,
    );
  });

  it("leaves the signature unchanged when the key type is unknown", () => {
    const signature = foreign(privateKey.sign(message));
    expect(normalizeSignature(signature, undefined)).toBe(signature);
  });
});

describe("normalizeAccountAuthenticator", () => {
  it("rebuilds a foreign AccountAuthenticatorEd25519", () => {
    const real = new AccountAuthenticatorEd25519(
      ed25519PublicKey,
      privateKey.sign(message),
    );
    const fromWallet = foreign(real);
    expect(fromWallet).not.toBeInstanceOf(AccountAuthenticator);

    const normalized = normalizeAccountAuthenticator(fromWallet);
    expect(normalized).toBeInstanceOf(AccountAuthenticatorEd25519);
    expect(normalized.bcsToBytes()).toEqual(real.bcsToBytes());
  });

  it("returns a local authenticator unchanged", () => {
    const real = new AccountAuthenticatorEd25519(
      ed25519PublicKey,
      privateKey.sign(message),
    );
    expect(normalizeAccountAuthenticator(real)).toBe(real);
  });
});

describe("normalizeAccountInfo", () => {
  const address = AccountAddress.from(
    "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
  );

  it("rebuilds a foreign address and public key", () => {
    const account = new AccountInfo({
      address: foreign(address),
      publicKey: foreign(new AnyPublicKey(ed25519PublicKey)),
      ansName: "alice.apt",
    });

    const normalized = normalizeAccountInfo(account);
    expect(normalized.address).toBeInstanceOf(AccountAddress);
    expect(normalized.address.equals(address)).toBe(true);
    expect(normalized.publicKey).toBeInstanceOf(AnyPublicKey);
    expect(normalized.ansName).toBe("alice.apt");
    // AccountInfo.serialize uses instanceof on the public key
    expect(() => normalized.bcsToBytes()).not.toThrow();
  });

  it("returns a local AccountInfo unchanged", () => {
    const account = new AccountInfo({ address, publicKey: ed25519PublicKey });
    expect(normalizeAccountInfo(account)).toBe(account);
  });
});

describe("isFeatureVersionAtLeast", () => {
  it.each([
    ["1.1.0", true],
    ["1.1.1", true],
    ["1.2.0", true],
    ["1.10.0", true],
    ["2.0.0", true],
    ["1.0.0", false],
    ["1.0.9", false],
    ["0.9.0", false],
    ["garbage", false],
    [undefined, false],
  ])("%s >= 1.1.0 is %s", (version, expected) => {
    expect(isFeatureVersionAtLeast(version, "1.1.0")).toBe(expected);
  });
});
