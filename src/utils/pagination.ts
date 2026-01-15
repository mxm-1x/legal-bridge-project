/**
 * Pagination Utilities
 * Calculate page counts based on DOM-measured content height.
 */

import { CONTENT_HEIGHT_PX } from '../constants';

/** Calculate number of pages needed for given content height */
export function calculatePageCount(contentHeight: number): number {
  if (contentHeight <= 0) return 1;
  return Math.ceil(contentHeight / CONTENT_HEIGHT_PX);
}

/** Get Y positions where page breaks should appear */
export function getPageBreakPositions(pageCount: number): number[] {
  const positions: number[] = [];
  for (let i = 1; i < pageCount; i++) {
    positions.push(i * CONTENT_HEIGHT_PX);
  }
  return positions;
}
