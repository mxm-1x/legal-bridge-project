/**
 * PageContainer Component
 * 
 * Wraps the editor content with A4-accurate page dimensions.
 * This component provides:
 * - Exact A4 width (794px)
 * - 1-inch margins (96px padding)
 * - White background with shadow (like a printed page)
 * 
 * WHY INLINE STYLES FOR DIMENSIONS?
 * We use inline styles for critical measurements (width, padding)
 * because they come from calculated constants. This ensures the
 * editor exactly matches print dimensions — using Tailwind classes
 * like 'w-[794px]' would be less explicit and harder to trace.
 */

import { ReactNode } from 'react';
import {
  A4_WIDTH_PX,
  PAGE_MARGIN_PX,
} from '../constants';

interface PageContainerProps {
  children: ReactNode;
}

export function PageContainer({ children }: PageContainerProps) {
  return (
    <div className="flex justify-center py-8 bg-gray-100 min-h-screen">
      {/* The "page" wrapper */}
      <div
        className="bg-white shadow-lg"
        style={{
          width: `${A4_WIDTH_PX}px`,
          // Padding creates the 1-inch margins
          padding: `${PAGE_MARGIN_PX}px`,
          // Min-height ensures at least one full page is visible
          minHeight: '100vh',
          // Box-sizing ensures padding doesn't add to width
          boxSizing: 'border-box',
        }}
      >
        {children}
      </div>
    </div>
  );
}
