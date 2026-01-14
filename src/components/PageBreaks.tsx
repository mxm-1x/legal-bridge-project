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

import { A4_HEIGHT_PX, PAGE_GAP_PX } from '../constants';

interface PageBreaksProps {
  /** Number of pages in the document */
  pageCount: number;
}

export function PageBreaks({ pageCount }: PageBreaksProps) {
  // No breaks needed for a single page
  if (pageCount <= 1) return null;

  // Generate positions for each page break
  // For N pages, we need N-1 breaks
  // 
  // The PageBreaks component sits inside the editor container which has 96px padding.
  // The EditorContent renders inside the padding area, so from our perspective:
  // - Content visually starts at the top of the padding area at 96px?
  // - Actually, the editor container is the "Paper". The top edge is 0.
  // - Page 1 ends at A4_HEIGHT_PX (1123px).
  // - So the first break should be at 1123px.
  // - The second break should be at 2 * 1123px, etc.
  const breakPositions: number[] = [];
  for (let i = 1; i < pageCount; i++) {
    breakPositions.push(i * A4_HEIGHT_PX);
  }

  return (
    <>
      {breakPositions.map((position, index) => (
        <div
          key={index}
          style={{
            position: 'absolute',
            // Extend wider than the content area + padding to cover the main shadow
            // Content (794) + Padding (192) = 986px.
            // Using slightly more than padding (-96px) to be safe.
            left: '-20px',
            right: '-20px',
            pointerEvents: 'auto',
            top: `${position}px`,
            height: `${PAGE_GAP_PX}px`,
            background: '#f3f4f6',
            // Very subtle borders
            borderTop: '1px solid rgba(0,0,0,0.04)',
            borderBottom: '1px solid rgba(0,0,0,0.04)',
            transform: 'translateY(-50%)',
            // Minimalist soft shadows
            boxShadow: 'inset 0 2px 4px -1px rgba(0,0,0,0.03), inset 0 -2px 4px -1px rgba(0,0,0,0.03)',
            zIndex: 50,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Minimal text-only page indicator */}
          <span className="text-[10px] font-medium text-gray-400 select-none tracking-wide">
            Page {index + 1}
          </span>
        </div>
      ))}
    </>
  );
}
