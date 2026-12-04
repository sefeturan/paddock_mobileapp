/** Last element of an array, or undefined when it is empty. */
export function last<T>(items: readonly T[] | undefined): T | undefined {
  return items && items.length > 0 ? items[items.length - 1] : undefined;
}
