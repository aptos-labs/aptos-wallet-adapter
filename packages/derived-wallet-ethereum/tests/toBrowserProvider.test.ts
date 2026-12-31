import { BrowserProvider } from "ethers";
import { describe, expect, it, vi } from "vitest";
import { toBrowserProvider } from "../src/shared";

describe("toBrowserProvider", () => {
  it("wraps an EIP-1193 provider", () => {
    const eip1193 = { request: vi.fn() };
    expect(toBrowserProvider(eip1193)).toBeInstanceOf(BrowserProvider);
  });

  it("returns an existing BrowserProvider unchanged", () => {
    const provider = new BrowserProvider({ request: vi.fn() });
    expect(toBrowserProvider(provider)).toBe(provider);
  });

  it("returns a BrowserProvider-like object from another ethers copy unchanged", () => {
    // Simulates a BrowserProvider from a different ethers instance:
    // it fails `instanceof` and has no public `request` method.
    const foreign = { listAccounts: vi.fn(), getSigner: vi.fn() };
    expect(toBrowserProvider(foreign as unknown as BrowserProvider)).toBe(
      foreign,
    );
  });
});
