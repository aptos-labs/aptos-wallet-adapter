import {
  makeUserApproval,
  makeUserRejection,
} from "@aptos-labs/derived-wallet-base";
import type { MoveFunctionId } from "@aptos-labs/ts-sdk";
import type { UserResponse } from "@aptos-labs/wallet-standard";
import { WalletError } from "@solana/wallet-adapter-base";

export const defaultSolanaAuthenticationFunction: MoveFunctionId =
  "0x1::solana_derivable_account::authenticate";

/**
 * Adapt SolanaWalletAdapter response into a UserResponse.
 * `WalletError` will be converted into a rejection.
 */
export async function wrapSolanaUserResponse<TResponse>(
  promise: Promise<TResponse>,
): Promise<UserResponse<TResponse>> {
  try {
    const response = await promise;
    return makeUserApproval(response);
  } catch (err) {
    if (isWalletError(err) && err.message === "User rejected the request.") {
      return makeUserRejection();
    }
    throw err;
  }
}

/**
 * Whether `err` is a `WalletError` from `@solana/wallet-adapter-base`.
 *
 * Wallet adapters throw errors from their own copy of `@solana/wallet-adapter-base`,
 * so `instanceof` alone is unreliable. Every concrete subclass sets a
 * `name` of the form `Wallet*Error` (e.g. `WalletSignMessageError`).
 */
export function isWalletError(err: unknown): err is WalletError {
  if (err instanceof WalletError) return true;
  if (typeof err !== "object" || err === null) return false;
  const { name } = err as { name?: unknown };
  return (
    typeof name === "string" &&
    name.startsWith("Wallet") &&
    name.endsWith("Error")
  );
}
