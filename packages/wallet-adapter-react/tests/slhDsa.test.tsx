import { describe, expect, it } from "vitest";
import {
  SlhDsaSha2128sPrivateKey,
  SlhDsaSha2128sPublicKey,
  SlhDsaSha2128sSignature,
} from "../src/slh-dsa-sha2-128s";

describe("wallet-adapter-react SLH-DSA-SHA2-128s subpath", () => {
  it("re-exports SLH-DSA-SHA2-128s key and signature classes from wallet-adapter-core", () => {
    expect(SlhDsaSha2128sPrivateKey).toBeDefined();
    expect(SlhDsaSha2128sPublicKey).toBeDefined();
    expect(SlhDsaSha2128sSignature).toBeDefined();
    expect(SlhDsaSha2128sPublicKey.LENGTH).toBe(32);
    expect(SlhDsaSha2128sSignature.LENGTH).toBe(7856);
  });

  it("constructs public keys and signatures via the re-exported classes", () => {
    const pkBytes = new Uint8Array(SlhDsaSha2128sPublicKey.LENGTH).fill(0x42);
    const sigBytes = new Uint8Array(SlhDsaSha2128sSignature.LENGTH).fill(0x24);

    const pk = new SlhDsaSha2128sPublicKey(pkBytes);
    const sig = new SlhDsaSha2128sSignature(sigBytes);

    expect(pk.toUint8Array()).toEqual(pkBytes);
    expect(sig.toUint8Array()).toEqual(sigBytes);
  });
});
