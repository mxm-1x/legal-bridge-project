/**
 * ExportPreviewPanel Component
 * 
 * Collapsible panel showing page-by-page preview.
 * Uses clipping technique: renders full content, clips to show one page at a time.
 */

import { useState, useMemo } from 'react';
import { A4_WIDTH_PX, A4_HEIGHT_PX, PAGE_MARGIN_PX, CONTENT_HEIGHT_PX } from '../constants';
import './Editor.css';

interface ExportPreviewPanelProps {
  pageCount: number;
  content?: string;
  onPageClick?: (pageIndex: number) => void;
}

// Thumbnail dimensions - maintain A4 aspect ratio
const THUMBNAIL_WIDTH = 156;
const SCALE_FACTOR = THUMBNAIL_WIDTH / A4_WIDTH_PX;
const THUMBNAIL_HEIGHT = Math.round(A4_HEIGHT_PX * SCALE_FACTOR);

export function ExportPreviewPanel({
  pageCount,
  content,
  onPageClick
}: ExportPreviewPanelProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const PANEL_WIDTH = 240;

  // Memoize pages array to avoid recreation on every render
  const pages = useMemo(() =>
    Array.from({ length: Math.max(1, pageCount) }, (_, i) => i),
    [pageCount]
  );

  return (
    <div
      className="shrink-0 h-full bg-gray-50 border-l border-gray-200 flex flex-col transition-all duration-300 ease-in-out overflow-hidden no-print"
      style={{
        width: isCollapsed ? '48px' : `${PANEL_WIDTH}px`,
      }}
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-gray-200 bg-white">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="text-sm font-medium text-gray-700">Preview</span>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
          title={isCollapsed ? 'Expand panel' : 'Collapse panel'}
        >
          <svg className={`w-4 h-4 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Collapsed State */}
      {isCollapsed && (
        <div className="flex-1 flex flex-col items-center justify-center gap-2">
          <span className="text-sm font-bold text-gray-600">{pageCount}</span>
          <span
            className="text-xs font-medium text-gray-500 whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', transform: 'rotate(180deg)' }}
          >
            {pageCount === 1 ? 'Page' : 'Pages'}
          </span>
        </div>
      )}

      {/* Expanded Content - Page List */}
      {!isCollapsed && (
        <div className="flex-1 overflow-y-auto p-4 bg-gray-100/50 flex flex-col items-center gap-4">
          {pages.map((index) => (
            <div
              key={index}
              className="flex flex-col gap-1.5 group cursor-pointer"
              onClick={() => onPageClick?.(index)}
            >
              {/* Thumbnail container */}
              <div
                className="bg-white shadow-md ring-1 ring-gray-200 transition-all hover:ring-blue-400 hover:shadow-lg relative overflow-hidden rounded"
                style={{
                  width: `${THUMBNAIL_WIDTH}px`,
                  height: `${THUMBNAIL_HEIGHT}px`,
                }}
              >
                {/* Scaled page content */}
                <div
                  style={{
                    transform: `scale(${SCALE_FACTOR})`,
                    transformOrigin: 'top left',
                    width: `${A4_WIDTH_PX}px`,
                    height: `${A4_HEIGHT_PX}px`,
                    overflow: 'hidden',
                    position: 'relative',
                    backgroundColor: 'white',
                  }}
                >
                  {/* Fixed margin container */}
                  <div
                    style={{
                      padding: `${PAGE_MARGIN_PX}px`,
                      height: `${CONTENT_HEIGHT_PX}px`,
                      overflow: 'hidden',
                    }}
                  >
                    {/* Content with translation to show correct page */}
                    <div
                      style={{
                        transform: `translateY(-${index * CONTENT_HEIGHT_PX}px)`,
                      }}
                    >
                      {content ? (
                        <div
                          className="prose prose-sm max-w-none"
                          style={{
                            pointerEvents: 'none',
                            userSelect: 'none',
                          }}
                          dangerouslySetInnerHTML={{ __html: content }}
                        />
                      ) : (
                        <div className="text-gray-300 text-sm">Empty page</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/10 transition-colors pointer-events-none" />
              </div>

              {/* Page label */}
              <span className="text-xs text-gray-500 text-center font-medium group-hover:text-blue-600 transition-colors">
                Page {index + 1}
              </span>
            </div>
          ))}

          {/* Footer info */}
          <div className="mt-2 pt-3 border-t border-gray-200 text-xs text-gray-400 text-center w-full">
            <div className="font-medium text-gray-600">
              {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
            </div>
            <div className="mt-0.5">A4 • 210 × 297 mm</div>
          </div>
        </div>
      )}
    </div>
  );
}
