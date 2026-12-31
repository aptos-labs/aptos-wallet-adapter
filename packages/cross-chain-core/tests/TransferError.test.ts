import { describe, expect, it } from "vitest";
import {
  isTransferError,
  isWithdrawError,
  TransferError,
  WithdrawError,
} from "../src/providers/wormhole/types";

describe("TransferError", () => {
  it("should create an error with message and originChainTxnId", () => {
    const error = new TransferError("Claim failed", "0xsource123");

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(TransferError);
    expect(error.message).toBe("Claim failed");
    expect(error.name).toBe("TransferError");
    expect(error.originChainTxnId).toBe("0xsource123");
    expect(error.cause).toBeUndefined();
  });

  it("should preserve the underlying cause", () => {
    const underlying = new Error("RPC timeout");
    const error = new TransferError(
      "Claim failed after source burn",
      "0xburntx456",
      underlying,
    );

    expect(error.cause).toBe(underlying);
    expect(error.originChainTxnId).toBe("0xburntx456");
  });

  it("should be distinguishable from WithdrawError", () => {
    const transferErr = new TransferError("t", "0x1");
    const withdrawErr = new WithdrawError("w", "0x2", "tracking");

    expect(transferErr).toBeInstanceOf(TransferError);
    expect(transferErr).not.toBeInstanceOf(WithdrawError);
    expect(withdrawErr).toBeInstanceOf(WithdrawError);
    expect(withdrawErr).not.toBeInstanceOf(TransferError);
  });

  it("should work with empty originChainTxnId", () => {
    const error = new TransferError("Claim failed", "");

    expect(error.originChainTxnId).toBe("");
  });
});

describe("isTransferError / isWithdrawError", () => {
  it("accept real instances", () => {
    expect(isTransferError(new TransferError("x", "0x1"))).toBe(true);
    expect(isWithdrawError(new WithdrawError("x", "0x1", "claiming"))).toBe(
      true,
    );
  });

  it("accept errors from another copy of the package", () => {
    const foreignTransfer = Object.assign(new Error("x"), {
      name: "TransferError",
      originChainTxnId: "0x1",
    });
    const foreignWithdraw = Object.assign(new Error("x"), {
      name: "WithdrawError",
      originChainTxnId: "0x1",
      phase: "claiming",
    });
    expect(foreignTransfer).not.toBeInstanceOf(TransferError);
    expect(isTransferError(foreignTransfer)).toBe(true);
    expect(isWithdrawError(foreignWithdraw)).toBe(true);
  });

  it("reject unrelated values", () => {
    expect(isTransferError(new Error("x"))).toBe(false);
    expect(isWithdrawError(new TransferError("x", "0x1"))).toBe(false);
    expect(isTransferError({ name: "TransferError" })).toBe(false);
    expect(isWithdrawError(undefined)).toBe(false);
  });
});
