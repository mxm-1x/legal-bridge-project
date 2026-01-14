/**
 * ExportPreviewPanel Component
 * 
 * A collapsible right-side panel showing page-by-page preview
 * of how the document will look when exported (PDF/DOCX/Print).
 * 
 * DESIGN PRINCIPLES:
 * - Visual preview only (read-only, non-interactive)
 * - Reuses same page dimensions as editor
 * - Does NOT modify or duplicate pagination logic
 * - Minimal, secondary UI that doesn't overpower the editor
 */

import { useState, useRef } from 'react';
import { A4_WIDTH_PX, A4_HEIGHT_PX, PAGE_MARGIN_PX } from '../constants';

interface ExportPreviewPanelProps {
  /** Number of pages in the document */
  pageCount: number;
  /** Callback when a page thumbnail is clicked */
  onPageClick?: (pageIndex: number) => void;
}

// Thumbnail dimensions (maintain A4 aspect ratio)
const THUMBNAIL_WIDTH = 160;
const THUMBNAIL_HEIGHT = Math.round(THUMBNAIL_WIDTH * (A4_HEIGHT_PX / A4_WIDTH_PX)); // ~226px
const SCALE_FACTOR = THUMBNAIL_WIDTH / A4_WIDTH_PX; // ~0.2

export function ExportPreviewPanel({ 
  pageCount, 
  onPageClick 
}: ExportPreviewPanelProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Panel width for animation
  const PANEL_WIDTH = 280;

  return (
    <div
      ref={panelRef}
      className="flex-shrink-0 h-full bg-gray-50 border-l border-gray-200 flex flex-col transition-all duration-300 ease-in-out overflow-hidden"
      style={{
        width: isCollapsed ? '48px' : `${PANEL_WIDTH}px`,
      }}
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-gray-200 bg-white">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <svg 
              className="w-4 h-4 text-gray-500" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
              />
            </svg>
            <span className="text-sm font-medium text-gray-700">Export Preview</span>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
          title={isCollapsed ? 'Expand preview panel' : 'Collapse preview panel'}
          aria-label={isCollapsed ? 'Expand preview panel' : 'Collapse preview panel'}
        >
          <svg 
            className={`w-4 h-4 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M13 5l7 7-7 7M5 5l7 7-7 7" 
            />
          </svg>
        </button>
      </div>

      {/* Collapsed State - Vertical label */}
      {isCollapsed && (
        <div className="flex-1 flex items-center justify-center">
          <span 
            className="text-xs font-medium text-gray-500 whitespace-nowrap"
            style={{ 
              writingMode: 'vertical-rl', 
              textOrientation: 'mixed',
              transform: 'rotate(180deg)'
            }}
          >
            Export Preview
          </span>
        </div>
      )}

      {/* Panel Content - Page Thumbnails */}
      {!isCollapsed && (
        <div className="flex-1 overflow-y-auto p-4">
          <div className="flex flex-col gap-4">
            {Array.from({ length: pageCount }, (_, index) => (
              <PageThumbnail
                key={index}
                pageNumber={index + 1}
                pageIndex={index}
                onClick={() => onPageClick?.(index)}
              />
            ))}
          </div>
          
          {/* Footer info */}
          <div className="mt-4 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-400 text-center">
              {pageCount} {pageCount === 1 ? 'page' : 'pages'} • A4
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Individual page thumbnail component
 * Shows a scaled-down preview of a single page
 */
interface PageThumbnailProps {
  pageNumber: number;
  pageIndex: number;
  onClick?: () => void;
}

function PageThumbnail({ 
  pageNumber, 
  pageIndex, 
  onClick 
}: PageThumbnailProps) {
  const thumbnailRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        group relative w-full flex flex-col items-center gap-2
        focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2
        rounded-lg transition-all duration-200
        ${isHovered ? 'transform scale-[1.02]' : ''}
      `}
      title={`Go to page ${pageNumber}`}
      aria-label={`Page ${pageNumber} preview. Click to navigate.`}
    >
      {/* Page thumbnail container */}
      <div
        ref={thumbnailRef}
        className={`
          relative overflow-hidden bg-white rounded-sm
          transition-shadow duration-200
          ${isHovered 
            ? 'shadow-lg ring-2 ring-blue-400' 
            : 'shadow-md ring-1 ring-gray-200'
          }
        `}
        style={{
          width: `${THUMBNAIL_WIDTH}px`,
          height: `${THUMBNAIL_HEIGHT}px`,
        }}
      >
        {/* Scaled content preview using CSS clipping */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            width: `${A4_WIDTH_PX}px`,
            height: `${A4_HEIGHT_PX}px`,
            transform: `scale(${SCALE_FACTOR})`,
            transformOrigin: 'top left',
            background: 'white',
            padding: `${PAGE_MARGIN_PX}px`,
          }}
        >
          {/* Preview content placeholder with page styling */}
          <div className="w-full h-full flex flex-col">
            {/* Simulated content lines */}
            <PreviewContentLines pageIndex={pageIndex} />
          </div>
        </div>

        {/* Hover overlay */}
        {isHovered && (
          <div className="absolute inset-0 bg-blue-500/5 pointer-events-none" />
        )}
      </div>

      {/* Page number label */}
      <span 
        className={`
          text-xs font-medium transition-colors duration-200
          ${isHovered ? 'text-blue-600' : 'text-gray-500'}
        `}
      >
        Page {pageNumber}
      </span>
    </button>
  );
}

/**
 * Simulated content lines for preview
 * Shows a visual representation of content on each page
 */
function PreviewContentLines({ pageIndex }: { pageIndex: number }) {
  // Create visual representation of content
  // First page has a title, subsequent pages have continuous content
  const isFirstPage = pageIndex === 0;

  return (
    <div className="space-y-2">
      {isFirstPage && (
        <>
          {/* Title placeholder */}
          <div className="h-4 bg-gray-300 rounded w-3/4 mx-auto mt-4" />
          <div className="h-2 bg-gray-200 rounded w-1/2 mx-auto" />
          <div className="h-6" /> {/* Spacing */}
        </>
      )}
      
      {/* Content lines */}
      {Array.from({ length: isFirstPage ? 18 : 22 }, (_, i) => (
        <div key={i} className="flex flex-col gap-1.5">
          <div 
            className="h-1.5 bg-gray-200 rounded" 
            style={{ width: `${85 + Math.sin(i + pageIndex * 7) * 15}%` }}
          />
        </div>
      ))}
      
      {/* Occasional paragraph break */}
      {!isFirstPage && pageIndex % 2 === 0 && (
        <>
          <div className="h-3" />
          <div className="h-2 bg-gray-300 rounded w-2/5" />
          <div className="h-2" />
        </>
      )}
    </div>
  );
}
