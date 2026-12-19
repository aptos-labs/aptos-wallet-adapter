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

const ML_DSA_44_PUBLIC_KEY_LENGTH = 1312;
const ML_DSA_44_SIGNATURE_LENGTH = 2420;

function buildRawMlDsa44AccountInfoBytes(
  address: AccountAddress,
  publicKeyBytes: Uint8Array,
): Uint8Array {
  const serializer = new Serializer();
  address.serialize(serializer);
  serializer.serializeU32AsUleb128(SigningScheme.SingleKey);
  serializer.serializeU32AsUleb128(AnyPublicKeyVariant.MlDsa44);
  serializer.serializeBytes(publicKeyBytes);
  serializer.serializeStr("");
  return serializer.toUint8Array();
}

function buildRawMlDsa44AuthenticatorBytes(
  publicKeyBytes: Uint8Array,
  signatureBytes: Uint8Array,
): Uint8Array {
  const serializer = new Serializer();
  serializer.serializeU32AsUleb128(AccountAuthenticatorVariant.SingleKey);
  serializer.serializeU32AsUleb128(AnyPublicKeyVariant.MlDsa44);
  serializer.serializeBytes(publicKeyBytes);
  serializer.serializeU32AsUleb128(AnySignatureVariant.MlDsa44);
  serializer.serializeBytes(signatureBytes);
  return serializer.toUint8Array();
}

describe("ML-DSA-44 default entrypoint registration", () => {
  it("automatically registers ML-DSA-44 variants when importing wallet-adapter-core", async () => {
    const publicKeyBytes = new Uint8Array(ML_DSA_44_PUBLIC_KEY_LENGTH).fill(
      0xab,
    );
    const signatureBytes = new Uint8Array(ML_DSA_44_SIGNATURE_LENGTH).fill(
      0xcd,
    );
    const address = AccountAddress.from("0x1");

    const accountInfoBytes = buildRawMlDsa44AccountInfoBytes(
      address,
      publicKeyBytes,
    );
    const authenticatorBytes = buildRawMlDsa44AuthenticatorBytes(
      publicKeyBytes,
      signatureBytes,
    );

    expect(() =>
      AccountInfo.deserialize(new Deserializer(accountInfoBytes)),
    ).toThrow(/@aptos-labs\/ts-sdk\/ml-dsa-44/);

    expect(() =>
      AccountAuthenticator.deserialize(new Deserializer(authenticatorBytes)),
    ).toThrow(/@aptos-labs\/ts-sdk\/ml-dsa-44/);

    await import("../src/index");

    const decodedAccountInfo = AccountInfo.deserialize(
      new Deserializer(accountInfoBytes),
    );
    expect(decodedAccountInfo.address.equals(address)).toBe(true);
    expect(decodedAccountInfo.publicKey).toBeInstanceOf(AnyPublicKey);
    const decodedAnyPk = decodedAccountInfo.publicKey as AnyPublicKey;
    expect(decodedAnyPk.variant).toBe(AnyPublicKeyVariant.MlDsa44);
    expect(decodedAnyPk.publicKey.toUint8Array()).toEqual(publicKeyBytes);

    const decodedAuth = AccountAuthenticator.deserialize(
      new Deserializer(authenticatorBytes),
    );
    expect(decodedAuth).toBeInstanceOf(AccountAuthenticatorSingleKey);
    const singleKeyAuth = decodedAuth as AccountAuthenticatorSingleKey;
    expect(singleKeyAuth.public_key.variant).toBe(AnyPublicKeyVariant.MlDsa44);
    expect(singleKeyAuth.public_key.publicKey.toUint8Array()).toEqual(
      publicKeyBytes,
    );
    expect(singleKeyAuth.signature).toBeInstanceOf(AnySignature);
    expect(singleKeyAuth.signature.signature.toUint8Array()).toEqual(
      signatureBytes,
    );
  });
});
