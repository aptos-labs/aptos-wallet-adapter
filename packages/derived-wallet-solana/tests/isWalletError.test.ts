import { UserResponseStatus } from "@aptos-labs/wallet-standard";
import {
  WalletError,
  WalletSignMessageError,
} from "@solana/wallet-adapter-base";
import { describe, expect, it } from "vitest";
import { isWalletError, wrapSolanaUserResponse } from "../src/shared";

/** Simulates a WalletError subclass from a different copy of the package. */
class ForeignWalletSignInError extends Error {
  constructor(message?: string) {
    super(message);
    this.name = "WalletSignInError";
  }
}

describe("isWalletError", () => {
  it("accepts WalletError instances", () => {
    expect(isWalletError(new WalletError("x"))).toBe(true);
    expect(isWalletError(new WalletSignMessageError("x"))).toBe(true);
  });

  it("accepts WalletError subclasses from another package copy", () => {
    const err = new ForeignWalletSignInError("x");
    expect(err).not.toBeInstanceOf(WalletError);
    expect(isWalletError(err)).toBe(true);
  });

  it("rejects other values", () => {
    expect(isWalletError(new Error("x"))).toBe(false);
    expect(isWalletError({ name: "TypeError" })).toBe(false);
    expect(isWalletError("WalletError")).toBe(false);
    expect(isWalletError(null)).toBe(false);
  });

  it("lets wrapSolanaUserResponse detect rejections from another package copy", async () => {
    const response = await wrapSolanaUserResponse(
      Promise.reject(
        new ForeignWalletSignInError("User rejected the request."),
      ),
    );
    expect(response.status).toBe(UserResponseStatus.REJECTED);
  });
});
