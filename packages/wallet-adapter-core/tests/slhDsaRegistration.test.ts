import {
  AccountAddress,
  AccountAuthenticator,
  AccountAuthenticatorSingleKey,
  AccountAuthenticatorVariant,
  AnyPublicKey,
  AnyPublicKeyVariant,
  AnySignature,
  AnySignatureVariant,
  Deserializer,
  Serializer,
  SigningScheme,
} from "@aptos-labs/ts-sdk";
import { AccountInfo } from "@aptos-labs/wallet-standard";
import { describe, expect, it } from "vitest";

function buildRawSlhDsaAccountInfoBytes(
  address: AccountAddress,
  publicKeyBytes: Uint8Array,
): Uint8Array {
  const serializer = new Serializer();
  address.serialize(serializer);
  serializer.serializeU32AsUleb128(SigningScheme.SingleKey);
  serializer.serializeU32AsUleb128(AnyPublicKeyVariant.SlhDsaSha2_128s);
  serializer.serializeBytes(publicKeyBytes);
  serializer.serializeStr("");
  return serializer.toUint8Array();
}

function buildRawSlhDsaAuthenticatorBytes(
  publicKeyBytes: Uint8Array,
  signatureBytes: Uint8Array,
): Uint8Array {
  const serializer = new Serializer();
  serializer.serializeU32AsUleb128(AccountAuthenticatorVariant.SingleKey);
  serializer.serializeU32AsUleb128(AnyPublicKeyVariant.SlhDsaSha2_128s);
  serializer.serializeBytes(publicKeyBytes);
  serializer.serializeU32AsUleb128(AnySignatureVariant.SlhDsaSha2_128s);
  serializer.serializeBytes(signatureBytes);
  return serializer.toUint8Array();
}

describe("SLH-DSA-SHA2-128s opt-in subpath registration", () => {
  it("fails BCS deserialization before opt-in and succeeds after importing the subpath", async () => {
    const publicKeyBytes = new Uint8Array(32).fill(0xab);
    const signatureBytes = new Uint8Array(7856).fill(0xcd);
    const address = AccountAddress.from("0x1");

    const accountInfoBytes = buildRawSlhDsaAccountInfoBytes(
      address,
      publicKeyBytes,
    );
    const authenticatorBytes = buildRawSlhDsaAuthenticatorBytes(
      publicKeyBytes,
      signatureBytes,
    );

    expect(() =>
      AccountInfo.deserialize(new Deserializer(accountInfoBytes)),
    ).toThrow(/@aptos-labs\/ts-sdk\/slh-dsa-sha2-128s/);

    expect(() =>
      AccountAuthenticator.deserialize(new Deserializer(authenticatorBytes)),
    ).toThrow(/@aptos-labs\/ts-sdk\/slh-dsa-sha2-128s/);

    const slhDsaModule = await import("../src/slh-dsa-sha2-128s");
    expect(slhDsaModule.SlhDsaSha2128sPrivateKey).toBeDefined();
    expect(slhDsaModule.SlhDsaSha2128sPublicKey).toBeDefined();
    expect(slhDsaModule.SlhDsaSha2128sSignature).toBeDefined();

    const decodedAccountInfo = AccountInfo.deserialize(
      new Deserializer(accountInfoBytes),
    );
    expect(decodedAccountInfo.address.equals(address)).toBe(true);
    expect(decodedAccountInfo.publicKey).toBeInstanceOf(AnyPublicKey);
    const decodedAnyPk = decodedAccountInfo.publicKey as AnyPublicKey;
    expect(decodedAnyPk.variant).toBe(AnyPublicKeyVariant.SlhDsaSha2_128s);
    expect(decodedAnyPk.publicKey).toBeInstanceOf(
      slhDsaModule.SlhDsaSha2128sPublicKey,
    );
    expect(
      (
        decodedAnyPk.publicKey as InstanceType<
          typeof slhDsaModule.SlhDsaSha2128sPublicKey
        >
      ).toUint8Array(),
    ).toEqual(publicKeyBytes);

    const decodedAuth = AccountAuthenticator.deserialize(
      new Deserializer(authenticatorBytes),
    );
    expect(decodedAuth).toBeInstanceOf(AccountAuthenticatorSingleKey);
    const singleKeyAuth = decodedAuth as AccountAuthenticatorSingleKey;
    expect(singleKeyAuth.public_key.variant).toBe(
      AnyPublicKeyVariant.SlhDsaSha2_128s,
    );
    expect(singleKeyAuth.public_key.publicKey).toBeInstanceOf(
      slhDsaModule.SlhDsaSha2128sPublicKey,
    );
    expect(singleKeyAuth.signature).toBeInstanceOf(AnySignature);
    expect(singleKeyAuth.signature.signature).toBeInstanceOf(
      slhDsaModule.SlhDsaSha2128sSignature,
    );
    expect(singleKeyAuth.signature.signature.toUint8Array()).toEqual(
      signatureBytes,
    );
  });
});
