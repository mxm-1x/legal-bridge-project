/**
 * PageContainer Component
 * Wraps content with A4-accurate page dimensions.
 */

import type { ReactNode } from 'react';
import { A4_WIDTH_PX } from '../constants';

interface PageContainerProps {
  children: ReactNode;
}

export function PageContainer({ children }: PageContainerProps) {
  return (
    <div className="flex flex-col items-center bg-gray-100 min-h-screen">
      <div
        className="bg-white shadow-lg my-8"
        style={{
          width: `${A4_WIDTH_PX}px`,
          minHeight: '100vh',
          boxSizing: 'border-box',
        }}
      >
        {children}
      </div>
    </div>
  );
}
