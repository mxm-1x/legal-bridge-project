/**
 * PageBreaks Component
 * 
 * Renders visual page separators between pages.
 * 
 * IMPORTANT: These are VISUAL ONLY overlays. They:
 * - Do NOT modify the document model
 * - Do NOT affect text flow
 * - Are absolutely positioned over the content
 * 
 * This mimics how Google Docs shows page breaks:
 * A gray gap with subtle shadows indicating where one page
 * ends and the next begins.
 */

import { CONTENT_HEIGHT_PX, PAGE_GAP_PX } from '../constants';

interface PageBreaksProps {
  /** Number of pages in the document */
  pageCount: number;
}

export function PageBreaks({ pageCount }: PageBreaksProps) {
  // No breaks needed for a single page
  if (pageCount <= 1) return null;

  // Generate positions for each page break
  // For N pages, we need N-1 breaks
  const breakPositions: number[] = [];
  for (let i = 1; i < pageCount; i++) {
    breakPositions.push(i * CONTENT_HEIGHT_PX);
  }

  return (
    <>
      {breakPositions.map((position, _index) => (
        <div
          style={{
            top: `${position}px`,
            height: `${PAGE_GAP_PX}px`,
            // Simulating a gap between pages
            background: '#f3f4f6', // Match app background
            borderTop: '1px solid rgba(0,0,0,0.05)',
            borderBottom: '1px solid rgba(0,0,0,0.05)',
            // Transform to center the gap on the break point
            transform: 'translateY(-50%)',
            // Inner shadows to make the papers look 3D
            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02), inset 0 -1px 2px rgba(0,0,0,0.02)',
            width: '100%', // Ensure it spans width
            left: '0'
          }}
        >
          {/* Page number indicator - optional/subtle */}
          {/* <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full pr-2 text-xs text-gray-300 font-medium">
            p. {index + 2}
          </div> */}
        </div>
      ))}
    </>
  );
}
