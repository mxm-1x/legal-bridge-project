/**
 * Ruler Component - Vertical ruler with page markers
 */

import { useMemo } from 'react';
import { A4_HEIGHT_PX, PAGE_MARGIN_PX, CONTENT_HEIGHT_PX } from '../constants';

interface RulerProps {
  pageCount: number;
}

// Ruler configuration
const RULER_WIDTH = 32;
const INCH_PX = 96; // 1 inch = 96px
const MAJOR_TICK_INTERVAL = INCH_PX; // Major tick every inch
const MINOR_TICK_INTERVAL = INCH_PX / 4; // Minor tick every 1/4 inch

export function Ruler({ pageCount }: RulerProps) {
  // Calculate total ruler height to match paper height
  const totalHeight = pageCount * A4_HEIGHT_PX;

  // Generate tick marks
  const ticks = useMemo(() => {
    const result: { y: number; isMajor: boolean; label?: string }[] = [];
    const maxY = totalHeight;

    for (let y = 0; y <= maxY; y += MINOR_TICK_INTERVAL) {
      const isMajor = y % MAJOR_TICK_INTERVAL === 0;
      const inchNumber = y / INCH_PX;

      result.push({
        y,
        isMajor,
        label: isMajor && inchNumber > 0 ? `${inchNumber}` : undefined,
      });
    }

    return result;
  }, [totalHeight]);

  // Generate page markers at the start of each page's content area
  const pageMarkers = useMemo(() => {
    return Array.from({ length: pageCount }, (_, i) => ({
      pageNumber: i + 1,
      // Position at start of content area: margin + (page * content height)
      y: PAGE_MARGIN_PX + i * CONTENT_HEIGHT_PX,
    }));
  }, [pageCount]);

  return (
    <div
      className="relative shrink-0 bg-gray-50 border-r border-gray-200 no-print select-none"
      style={{
        width: `${RULER_WIDTH}px`,
        height: `${totalHeight}px`,
      }}
    >
      {/* Ruler background with subtle gradient */}
      <div className="absolute inset-0 bg-linear-to-r from-gray-100 to-gray-50" />

      {/* Tick marks */}
      <svg
        className="absolute inset-0"
        width={RULER_WIDTH}
        height={totalHeight}
        style={{ overflow: 'visible' }}
      >
        {ticks.map((tick, i) => (
          <g key={i}>
            {/* Tick line */}
            <line
              x1={tick.isMajor ? RULER_WIDTH - 12 : RULER_WIDTH - 6}
              y1={tick.y}
              x2={RULER_WIDTH}
              y2={tick.y}
              stroke={tick.isMajor ? '#9ca3af' : '#d1d5db'}
              strokeWidth={tick.isMajor ? 1 : 0.5}
            />
            {/* Label for major ticks */}
            {tick.label && (
              <text
                x={RULER_WIDTH - 16}
                y={tick.y + 3}
                fontSize="8"
                fill="#9ca3af"
                textAnchor="end"
                fontFamily="ui-monospace, monospace"
              >
                {tick.label}
              </text>
            )}
          </g>
        ))}

        {/* Page boundary lines - aligned with editor page breaks */}
        {Array.from({ length: pageCount - 1 }, (_, i) => {
          // Page break appears at: margin + content height per page
          const y = PAGE_MARGIN_PX + (i + 1) * CONTENT_HEIGHT_PX;
          return (
            <line
              key={`page-line-${i}`}
              x1={0}
              y1={y}
              x2={RULER_WIDTH}
              y2={y}
              stroke="#3b82f6"
              strokeWidth={1}
              strokeDasharray="4 2"
            />
          );
        })}
      </svg>

      {/* Page number markers */}
      {pageMarkers.map(({ pageNumber, y }) => (
        <div
          key={pageNumber}
          className="absolute left-0 flex items-center justify-center"
          style={{
            top: `${y}px`,
            width: `${RULER_WIDTH}px`,
            height: '24px',
          }}
        >
          <div className="bg-blue-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
            {pageNumber}
          </div>
        </div>
      ))}
    </div>
  );
}

export { RULER_WIDTH };
