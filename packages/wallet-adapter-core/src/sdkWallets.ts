import {
  AptosConfig,
  type Client,
  type ClientRequest,
  type ClientResponse,
} from "@aptos-labs/ts-sdk";
import {
  PetraWebWallet,
  type PetraWebWalletConfig,
} from "@petra-app/wallet-adapter-plugin";
import type { AdapterWallet, DappConfig } from "./WalletCore";

/**
 * Deduplicates concurrent `getLedgerInfo` requests across the SDK wallets
 * constructed in `getSDKWallets` (e.g. when Petra Web prefetches the chain ID
 * on devnet, localnet, or shelbynet).
 */
function createSharedLedgerInfoClient(baseClient?: Client): Client {
  let resolvedClient = baseClient;
  const inFlight = new Map<string, Promise<ClientResponse<unknown>>>();

  return {
    provider: <Req, Res>(
      requestOptions: ClientRequest<Req>,
    ): Promise<ClientResponse<Res>> => {
      resolvedClient ??= new AptosConfig().client;
      const originMethod =
        requestOptions.originMethod ??
        requestOptions.headers?.["x-aptos-typescript-sdk-origin-method"];
      if (requestOptions.method === "GET" && originMethod === "getLedgerInfo") {
        const key = `${requestOptions.url}\0${requestOptions.headers?.Authorization ?? ""}`;
        let request = inFlight.get(key);
        if (!request) {
          request = resolvedClient
            .provider<Req, Res>(requestOptions)
            .finally(() => {
              inFlight.delete(key);
            });
          inFlight.set(key, request);
        }
        return request as Promise<ClientResponse<Res>>;
      }
      return resolvedClient.provider<Req, Res>(requestOptions);
    },
  };
}

export function getSDKWallets(dappConfig?: DappConfig): AdapterWallet[] {
  const sdkWallets: AdapterWallet[] = [];

  // Petra Web opens its prompt in a browser popup, so it needs a window
  if (typeof window !== "undefined") {
    const config: PetraWebWalletConfig = {
      ...dappConfig?.petraWeb,
      aptosClientConfig: {
        ...dappConfig?.petraWeb?.aptosClientConfig,
        client: createSharedLedgerInfoClient(
          dappConfig?.petraWeb?.aptosClientConfig?.client,
        ),
      },
      network: dappConfig?.network,
    };
    sdkWallets.push(
      new PetraWebWallet("google", config),
      new PetraWebWallet("apple", config),
      new PetraWebWallet("generic", config),
    );
  }

  // Add new SDK wallet plugins (ones that should be installed as packages) here:
  // Ex. sdkWallets.push(new YourSDKWallet(dappConfig))

  return sdkWallets;
}
