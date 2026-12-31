/*
 * Simulate an object built by a different copy of ts-sdk (e.g. one bundled in
 * a browser-extension wallet): same fields and methods, but a prototype chain
 * that doesn't include this copy's classes, so `instanceof` fails.
 */
const foreignProtos = new Map<object, object>();
function foreignProto(proto: object | null): object | null {
  if (proto === null || proto === Object.prototype) return proto;
  const cached = foreignProtos.get(proto);
  if (cached) return cached;
  const copy = Object.create(foreignProto(Object.getPrototypeOf(proto)));
  for (const key of Reflect.ownKeys(proto)) {
    if (key === "constructor") continue;
    Object.defineProperty(
      copy,
      key,
      Object.getOwnPropertyDescriptor(proto, key) as PropertyDescriptor,
    );
  }
  foreignProtos.set(proto, copy);
  return copy;
}
export function foreign<T>(value: T): T {
  if (typeof value !== "object" || value === null) return value;
  if (ArrayBuffer.isView(value)) return value;
  if (Array.isArray(value)) return value.map(foreign) as T;
  const copy = Object.create(foreignProto(Object.getPrototypeOf(value)));
  for (const key of Reflect.ownKeys(value)) {
    copy[key] = foreign((value as any)[key]);
  }
  return copy;
}
