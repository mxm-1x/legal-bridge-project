/**
 * Pagination Utilities
 * 
 * Functions for calculating page counts and boundaries
 * based on DOM-measured content height.
 */

import { CONTENT_HEIGHT_PX } from '../constants';

/**
 * Calculate the number of pages needed for a given content height.
 * 
 * @param contentHeight - The measured DOM height in pixels
 * @returns Number of pages (minimum 1)
 * 
 * WHY Math.ceil?
 * Even a single pixel of overflow requires an additional page.
 * Example: 1000px content / 931px per page = 1.07 → 2 pages
 */
export function calculatePageCount(contentHeight: number): number {
  if (contentHeight <= 0) return 1;
  return Math.ceil(contentHeight / CONTENT_HEIGHT_PX);
}

/**
 * Get the Y positions where page breaks should appear.
 * 
 * @param pageCount - Total number of pages
 * @returns Array of Y positions (in pixels) for page separators
 * 
 * For 3 pages, returns positions after page 1 and page 2:
 * [931, 1862] (positions at 931px and 1862px from top)
 */
export function getPageBreakPositions(pageCount: number): number[] {
  const positions: number[] = [];
  
  // We need (pageCount - 1) separators
  // (3 pages means 2 separators: after page 1, after page 2)
  for (let i = 1; i < pageCount; i++) {
    positions.push(i * CONTENT_HEIGHT_PX);
  }
  
  return positions;
}
