import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

const ML_DSA_44_PUBLIC_KEY_LENGTH = 1312;
const ML_DSA_44_SIGNATURE_LENGTH = 2420;

describe("wallet-adapter-react default ML-DSA-44 registration", () => {
  it("automatically registers ML-DSA-44 variants when importing wallet-adapter-react", async () => {
    const reactRequire = createRequire(import.meta.url);
    const coreRequire = createRequire(
      reactRequire.resolve("@aptos-labs/wallet-adapter-core"),
    );
    const tsSdkUrl = pathToFileURL(
      coreRequire.resolve("@aptos-labs/ts-sdk"),
    ).href;

    const {
      AccountAuthenticator,
      AccountAuthenticatorSingleKey,
      AccountAuthenticatorVariant,
      AnyPublicKey,
      AnyPublicKeyVariant,
      AnySignature,
      AnySignatureVariant,
      Deserializer,
      Serializer,
    } = await import(tsSdkUrl);

    const publicKeyBytes = new Uint8Array(ML_DSA_44_PUBLIC_KEY_LENGTH).fill(
      0x42,
    );
    const signatureBytes = new Uint8Array(ML_DSA_44_SIGNATURE_LENGTH).fill(
      0x24,
    );

    const anyPkSerializer = new Serializer();
    anyPkSerializer.serializeU32AsUleb128(AnyPublicKeyVariant.MlDsa44);
    anyPkSerializer.serializeBytes(publicKeyBytes);
    const anyPkBytes = anyPkSerializer.toUint8Array();

    const authSerializer = new Serializer();
    authSerializer.serializeU32AsUleb128(AccountAuthenticatorVariant.SingleKey);
    authSerializer.serializeU32AsUleb128(AnyPublicKeyVariant.MlDsa44);
    authSerializer.serializeBytes(publicKeyBytes);
    authSerializer.serializeU32AsUleb128(AnySignatureVariant.MlDsa44);
    authSerializer.serializeBytes(signatureBytes);
    const authenticatorBytes = authSerializer.toUint8Array();

    expect(() =>
      AnyPublicKey.deserialize(new Deserializer(anyPkBytes)),
    ).toThrow(/@aptos-labs\/ts-sdk\/ml-dsa-44/);
    expect(() =>
      AccountAuthenticator.deserialize(new Deserializer(authenticatorBytes)),
    ).toThrow(/@aptos-labs\/ts-sdk\/ml-dsa-44/);

    await import("../src/index");

    const decodedPk = AnyPublicKey.deserialize(new Deserializer(anyPkBytes));
    expect(decodedPk).toBeInstanceOf(AnyPublicKey);
    expect(decodedPk.variant).toBe(AnyPublicKeyVariant.MlDsa44);
    expect(decodedPk.publicKey.toUint8Array()).toEqual(publicKeyBytes);

    const decodedAuth = AccountAuthenticator.deserialize(
      new Deserializer(authenticatorBytes),
    );
    expect(decodedAuth).toBeInstanceOf(AccountAuthenticatorSingleKey);
    expect(decodedAuth.public_key.variant).toBe(AnyPublicKeyVariant.MlDsa44);
    expect(decodedAuth.signature).toBeInstanceOf(AnySignature);
    expect(decodedAuth.signature.signature.toUint8Array()).toEqual(
      signatureBytes,
    );
  });
});
