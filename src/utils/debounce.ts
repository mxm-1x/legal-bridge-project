/**
 * Debounce Utility
 * 
 * Delays function execution until activity stops.
 * Essential for performance-sensitive operations like
 * layout measurement during typing.
 * 
 * HOW IT WORKS:
 * 1. Function is called
 * 2. Timer starts (e.g., 100ms)
 * 3. If called again before timer expires, timer resets
 * 4. When timer finally expires, function executes once
 * 
 * RESULT:
 * Rapid calls: func() func() func() func() → executes once
 * Instead of: func() → exec, func() → exec, func() → exec
 */

/**
 * Creates a debounced version of a function.
 * 
 * @param fn - The function to debounce
 * @param delay - Milliseconds to wait after last call
 * @returns Debounced function
 */
export function debounce<T extends (...args: Parameters<T>) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    // Clear any existing timer
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    // Set new timer
    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, delay);
  };
}

/**
 * Recommended debounce delay for pagination measurement.
 * 
 * WHY 100ms?
 * - < 50ms: Barely helps, still measures too often
 * - > 300ms: Users notice the delay
 * - 100ms: Feels instant, reduces calculations by 90%+
 */
export const PAGINATION_DEBOUNCE_MS = 100;
