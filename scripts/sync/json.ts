/** Stable serialization of object keys while preserving source array order. */
export function json(value: unknown, pretty = true) {
  const sorted = (_: string, object: unknown) => {
    if (!object || typeof object !== "object" || Array.isArray(object))
      return object;
    return Object.fromEntries(
      Object.keys(object)
        .sort()
        .map((key) => [key, (object as Record<string, unknown>)[key]]),
    );
  };
  return (
    JSON.stringify(value, sorted, pretty ? 2 : undefined) + (pretty ? "\n" : "")
  );
}
