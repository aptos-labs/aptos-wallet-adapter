import {
  type AnyRawTransaction,
  NetworkToChainId,
  type TransactionPayload,
  type TransactionPayloadEntryFunction,
} from "@aptos-labs/ts-sdk";
import type { StructuredMessage } from "./StructuredMessage";

/**
 * Attempt to convert the specified chainId into a human-readable identifier.
 */
export function getChainName(chainId: number) {
  // Obtain the network name if available
  for (const [network, otherChainId] of Object.entries(NetworkToChainId)) {
    if (otherChainId === chainId) {
      return network;
    }
  }
  // Otherwise return a chain id descriptor
  return `custom network: ${chainId}`;
}

/**
 * Extract the fully-qualified entry function name from the transaction payload, when applicable
 */
function isEntryFunctionPayload(
  payload: TransactionPayload,
): payload is TransactionPayloadEntryFunction {
  const { entryFunction } = payload as Partial<TransactionPayloadEntryFunction>;
  return typeof entryFunction === "object" && entryFunction !== null;
}

export function getEntryFunctionName(payload: TransactionPayload) {
  // Structural check rather than `instanceof TransactionPayloadEntryFunction`:
  // the payload may come from a different copy of `@aptos-labs/ts-sdk`.
  if (!isEntryFunctionPayload(payload)) {
    return undefined;
  }
  const moduleAddress = payload.entryFunction.module_name.address.toString();
  const moduleName = payload.entryFunction.module_name.name.identifier;
  const functionName = payload.entryFunction.function_name.identifier;
  return `${moduleAddress}::${moduleName}::${functionName}`;
}

/**
 * Create a human-readable statement for the specified Aptos message,
 * suitable to be included into a "Sign in with ..." envelope
 */
export function createStructuredMessageStatement({
  message,
  chainId,
}: StructuredMessage) {
  // `statement` does not allow newlines, so we escape them
  const escapedMessage = message.replaceAll("\n", "\\n");

  const onAptosChainSuffix = chainId ? ` (${getChainName(chainId)})` : "";
  const onAptosChain = ` on Aptos blockchain${onAptosChainSuffix}`;

  return `To sign the following message${onAptosChain}: ${escapedMessage}`;
}

/**
 * Create a human-readable statement for the specified Aptos transaction,
 * suitable to be included into a "Sign in with ..." envelope.
 */
export function createTransactionStatement(
  rawTransaction: AnyRawTransaction,
  domain?: string,
) {
  const entryFunctionName = getEntryFunctionName(
    rawTransaction.rawTransaction.payload,
  );
  const humanReadableEntryFunction = entryFunctionName
    ? ` ${entryFunctionName}`
    : "";

  const chainId = rawTransaction.rawTransaction.chain_id.chainId;
  const chainName = getChainName(chainId);
  const onAptosChain = ` on Aptos blockchain (${chainName})`;

  return `Please confirm you explicitly initiated this request from ${domain || window.location.host}. You are approving to execute transaction${humanReadableEntryFunction}${onAptosChain}.`;
}
