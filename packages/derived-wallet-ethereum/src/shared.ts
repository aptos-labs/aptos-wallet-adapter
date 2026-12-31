import {
  makeUserApproval,
  makeUserRejection,
} from "@aptos-labs/derived-wallet-base";
import type { MoveFunctionId } from "@aptos-labs/ts-sdk";
import type { UserResponse } from "@aptos-labs/wallet-standard";
import {
  BrowserProvider,
  type Eip1193Provider,
  isError as isEthersError,
} from "ethers";

export type EthereumAddress = `0x${string}`;

export const defaultEthereumAuthenticationFunction: MoveFunctionId =
  "0x1::ethereum_derivable_account::authenticate";

/**
 * Adapt EIP1193 response into a UserResponse.
 * `UserRejectedRequestError` will be converted into a rejection.
 */
export async function wrapEthersUserResponse<TResponse>(
  promise: Promise<TResponse>,
): Promise<UserResponse<TResponse>> {
  try {
    const response = await promise;
    return makeUserApproval(response);
  } catch (err) {
    if (isEthersError(err, "ACTION_REJECTED")) {
      return makeUserRejection();
    }
    throw err;
  }
}

/**
 * Normalize an EIP-1193 provider or an ethers `BrowserProvider` into a `BrowserProvider`.
 *
 * Avoids `instanceof BrowserProvider`: a dapp may pass a `BrowserProvider` from a
 * different copy of ethers, which would fail the check and then be rejected by
 * `new BrowserProvider()` (it has no public `request` method).
 * Anything exposing an EIP-1193 `request` function is wrapped; anything else is
 * assumed to already be a `BrowserProvider`.
 */
export function toBrowserProvider(
  provider: Eip1193Provider | BrowserProvider,
): BrowserProvider {
  if (typeof (provider as Partial<Eip1193Provider>).request === "function") {
    return new BrowserProvider(provider as Eip1193Provider);
  }
  return provider as BrowserProvider;
}
