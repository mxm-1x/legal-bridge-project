/**
 * Debounce Utility
 * 
 * Delays function execution until activity stops.
 * Essential for performance during rapid typing.
 */

export function debounce<T extends (...args: Parameters<T>) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, delay);
  };
}

/** Recommended debounce delay: 100ms feels instant, reduces calculations by 90%+ */
export const PAGINATION_DEBOUNCE_MS = 100;
