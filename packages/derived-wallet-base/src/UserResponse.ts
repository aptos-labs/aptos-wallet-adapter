import {
  type UserApproval,
  type UserRejection,
  type UserResponse,
  UserResponseStatus,
} from "@aptos-labs/wallet-standard";

export function makeUserApproval<T>(args: T): UserApproval<T> {
  return {
    status: UserResponseStatus.APPROVED,
    args,
  };
}

export function makeUserRejection(): UserRejection {
  return { status: UserResponseStatus.REJECTED };
}

export type MaybeAsync<T> = T | Promise<T>;

export function mapUserResponse<Src, Dst>(
  response: UserResponse<Src>,
  mapFn: (src: Src) => Dst,
): UserResponse<Dst>;
export function mapUserResponse<Src, Dst>(
  response: UserResponse<Src>,
  mapFn: (src: Src) => Promise<Dst>,
): Promise<UserResponse<Dst>>;
export function mapUserResponse<Src, Dst>(
  response: UserResponse<Src>,
  mapFn: (src: Src) => MaybeAsync<Dst>,
): MaybeAsync<UserResponse<Dst>> {
  if (response.status === UserResponseStatus.REJECTED) {
    return makeUserRejection();
  }
  const mappedResponse = mapFn(response.args);
  // Check for a thenable rather than `instanceof Promise`, which misses
  // promises from other realms and non-native promise implementations.
  return isPromiseLike(mappedResponse)
    ? Promise.resolve(mappedResponse).then((args) => makeUserApproval(args))
    : makeUserApproval(mappedResponse);
}

function isPromiseLike<T>(value: unknown): value is PromiseLike<T> {
  return (
    (typeof value === "object" || typeof value === "function") &&
    value !== null &&
    typeof (value as { then?: unknown }).then === "function"
  );
}
