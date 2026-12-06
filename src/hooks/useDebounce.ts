import { useState, useEffect } from "react";

/**
 * Debounces a fast-changing value (e.g. search barcode or product name typing).
 *
 * @param value - The input value to debounce
 * @param delayMs - Delay in milliseconds (default 250ms for responsive pharmacy search)
 * @returns Debounced value
 */
export function useDebounce<T>(value: T, delayMs: number = 250): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
