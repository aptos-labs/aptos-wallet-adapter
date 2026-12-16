import http from "node:http";
import { type ClientRequest, Network } from "@aptos-labs/ts-sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getSDKWallets } from "../src/sdkWallets";
import { WalletCore } from "../src/WalletCore";

describe("getSDKWallets", () => {
  const originalWindow = globalThis.window;
  let nowOffset = 0;

  beforeEach(() => {
    // Advance Date.now beyond ts-sdk's 10s ledger-info memoization TTL between tests
    nowOffset += 20_000;
    const baseNow = Date.now();
    vi.spyOn(Date, "now").mockImplementation(() => baseNow + nowOffset);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: originalWindow,
      writable: true,
    });
  });

  it("does not make network requests on mainnet or testnet", async () => {
    const provider = vi.fn();

    const mainnetWallets = getSDKWallets({
      network: Network.MAINNET,
      petraWeb: { aptosClientConfig: { client: { provider } } },
    });
    const testnetWallets = getSDKWallets({
      network: Network.TESTNET,
      petraWeb: { aptosClientConfig: { client: { provider } } },
    });

    expect(mainnetWallets).toHaveLength(3);
    expect(testnetWallets).toHaveLength(3);
    expect(provider).not.toHaveBeenCalled();

    expect(
      await mainnetWallets[0].features["aptos:network"].network(),
    ).toMatchObject({ chainId: 1, name: Network.MAINNET });
    expect(
      await testnetWallets[0].features["aptos:network"].network(),
    ).toMatchObject({ chainId: 2, name: Network.TESTNET });
    expect(provider).not.toHaveBeenCalled();
  });

  it("deduplicates chain ID prefetch requests across Petra Web wallets on devnet", async () => {
    const provider = vi.fn().mockResolvedValue({
      status: 200,
      statusText: "OK",
      data: { chain_id: 148 },
      headers: {},
    });

    const wallets = getSDKWallets({
      network: Network.DEVNET,
      petraWeb: { aptosClientConfig: { client: { provider } } },
    });

    expect(wallets).toHaveLength(3);
    expect(provider).toHaveBeenCalledTimes(1);

    const networks = await Promise.all(
      wallets.map((wallet) => wallet.features["aptos:network"].network()),
    );
    expect(networks).toEqual([
      expect.objectContaining({ chainId: 148, name: Network.DEVNET }),
      expect.objectContaining({ chainId: 148, name: Network.DEVNET }),
      expect.objectContaining({ chainId: 148, name: Network.DEVNET }),
    ]);
    expect(provider).toHaveBeenCalledTimes(1);
  });

  it("deduplicates default client HTTP requests on non-mainnet/testnet networks", async () => {
    let requestCount = 0;
    const server = http.createServer((_req, res) => {
      requestCount += 1;
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ chain_id: 4 }));
    });
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Expected numeric server port");
    }

    try {
      const wallets = getSDKWallets({
        network: Network.LOCAL,
        petraWeb: {
          aptosClientConfig: {
            fullnode: `http://127.0.0.1:${address.port}/v1`,
          },
        },
      });

      expect(wallets).toHaveLength(3);

      const networks = await Promise.all(
        wallets.map((wallet) => wallet.features["aptos:network"].network()),
      );
      expect(networks).toEqual([
        expect.objectContaining({ chainId: 4, name: Network.LOCAL }),
        expect.objectContaining({ chainId: 4, name: Network.LOCAL }),
        expect.objectContaining({ chainId: 4, name: Network.LOCAL }),
      ]);
      expect(requestCount).toBe(1);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it("allows retries after a failed constructor-time chain ID prefetch", async () => {
    const provider = vi
      .fn()
      .mockRejectedValueOnce(new Error("network down"))
      .mockResolvedValueOnce({
        status: 200,
        statusText: "OK",
        data: { chain_id: 59 },
        headers: {},
      });

    const wallets = getSDKWallets({
      network: Network.SHELBYNET,
      petraWeb: { aptosClientConfig: { client: { provider } } },
    });

    expect(provider).toHaveBeenCalledTimes(1);
    // Wait for the constructor's rejected prefetch microtask chain to settle before retrying
    await new Promise((resolve) => setTimeout(resolve, 0));

    const networks = await Promise.all(
      wallets.map((wallet) => wallet.features["aptos:network"].network()),
    );
    expect(networks).toEqual([
      expect.objectContaining({ chainId: 59, name: Network.CUSTOM }),
      expect.objectContaining({ chainId: 59, name: Network.CUSTOM }),
      expect.objectContaining({ chainId: 59, name: Network.CUSTOM }),
    ]);
    expect(provider).toHaveBeenCalledTimes(2);
  });

  it("deduplicates chain ID prefetch requests during WalletCore initialization", async () => {
    const provider = vi.fn().mockResolvedValue({
      status: 200,
      statusText: "OK",
      data: { chain_id: 148 },
      headers: {},
    });

    const core = new WalletCore(
      undefined,
      {
        network: Network.DEVNET,
        petraWeb: { aptosClientConfig: { client: { provider } } },
      },
      true,
    );

    expect([...core.wallets, ...core.hiddenWallets]).toHaveLength(3);
    expect(provider).toHaveBeenCalledTimes(1);
  });

  it("preserves custom client `this` binding and forwards non-getLedgerInfo calls", async () => {
    class CustomClient {
      calls: ClientRequest<unknown>[] = [];

      async provider<Req, Res>(requestOptions: ClientRequest<Req>) {
        this.calls.push(requestOptions);
        return {
          status: 200,
          statusText: "OK",
          data: { chain_id: 148 } as Res,
          headers: {},
        };
      }
    }

    const customClient = new CustomClient();
    const wallets = getSDKWallets({
      network: Network.DEVNET,
      petraWeb: { aptosClientConfig: { client: customClient } },
    });

    await Promise.all(
      wallets.map((wallet) => wallet.features["aptos:network"].network()),
    );
    expect(customClient.calls).toHaveLength(1);
  });

  it("skips SDK wallet creation outside the browser", () => {
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: undefined,
      writable: true,
    });

    const provider = vi.fn();
    const wallets = getSDKWallets({
      network: Network.DEVNET,
      petraWeb: { aptosClientConfig: { client: { provider } } },
    });

    expect(wallets).toEqual([]);
    expect(provider).not.toHaveBeenCalled();
  });
});
