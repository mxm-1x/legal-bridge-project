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
      {breakPositions.map((position, index) => (
        <div
          key={index}
          className="absolute left-0 right-0 pointer-events-none"
          style={{
            top: `${position}px`,
            height: `${PAGE_GAP_PX}px`,
            // Visual styling for the page break
            background: `linear-gradient(to bottom, 
              rgba(0,0,0,0.1) 0%, 
              rgba(229,231,235,1) 15%, 
              rgba(229,231,235,1) 85%, 
              rgba(0,0,0,0.1) 100%
            )`,
            // Transform to center the gap on the break point
            transform: 'translateY(-50%)',
            // Subtle shadow effect
            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1), inset 0 -2px 4px rgba(0,0,0,0.1)',
          }}
        >
          {/* Page number indicator */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium bg-gray-200 px-2 py-0.5 rounded">
            Page {index + 2}
          </div>
        </div>
      ))}
    </>
  );
}
