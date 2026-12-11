import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

describe("wallet-adapter-react default SLH-DSA-SHA2-128s registration", () => {
  it("automatically registers SLH-DSA variants when importing wallet-adapter-react", async () => {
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

    const publicKeyBytes = new Uint8Array(32).fill(0x42);
    const signatureBytes = new Uint8Array(7856).fill(0x24);

    const anyPkSerializer = new Serializer();
    anyPkSerializer.serializeU32AsUleb128(AnyPublicKeyVariant.SlhDsaSha2_128s);
    anyPkSerializer.serializeBytes(publicKeyBytes);
    const anyPkBytes = anyPkSerializer.toUint8Array();

    const authSerializer = new Serializer();
    authSerializer.serializeU32AsUleb128(AccountAuthenticatorVariant.SingleKey);
    authSerializer.serializeU32AsUleb128(AnyPublicKeyVariant.SlhDsaSha2_128s);
    authSerializer.serializeBytes(publicKeyBytes);
    authSerializer.serializeU32AsUleb128(AnySignatureVariant.SlhDsaSha2_128s);
    authSerializer.serializeBytes(signatureBytes);
    const authenticatorBytes = authSerializer.toUint8Array();

    expect(() =>
      AnyPublicKey.deserialize(new Deserializer(anyPkBytes)),
    ).toThrow(/@aptos-labs\/ts-sdk\/slh-dsa-sha2-128s/);
    expect(() =>
      AccountAuthenticator.deserialize(new Deserializer(authenticatorBytes)),
    ).toThrow(/@aptos-labs\/ts-sdk\/slh-dsa-sha2-128s/);

    await import("../src/index");

    const decodedPk = AnyPublicKey.deserialize(new Deserializer(anyPkBytes));
    expect(decodedPk).toBeInstanceOf(AnyPublicKey);
    expect(decodedPk.variant).toBe(AnyPublicKeyVariant.SlhDsaSha2_128s);
    expect(decodedPk.publicKey.toUint8Array()).toEqual(publicKeyBytes);

    const decodedAuth = AccountAuthenticator.deserialize(
      new Deserializer(authenticatorBytes),
    );
    expect(decodedAuth).toBeInstanceOf(AccountAuthenticatorSingleKey);
    expect(decodedAuth.public_key.variant).toBe(
      AnyPublicKeyVariant.SlhDsaSha2_128s,
    );
    expect(decodedAuth.signature).toBeInstanceOf(AnySignature);
    expect(decodedAuth.signature.signature.toUint8Array()).toEqual(
      signatureBytes,
    );
  });
});
