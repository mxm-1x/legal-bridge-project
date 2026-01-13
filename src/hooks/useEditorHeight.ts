/**
 * useEditorHeight Hook
 * 
 * Measures the actual rendered height of editor content using DOM APIs.
 * 
 * WHY DOM MEASUREMENT?
 * Text height cannot be calculated from character count. The same text
 * renders differently based on:
 * - Font metrics (family, size, weight)
 * - Container width (affects word wrap)
 * - Line-height settings
 * - Inline formatting (bold text may be slightly wider)
 * - Mixed content (headings, lists, tables)
 * 
 * The browser's rendering engine is the ONLY source of truth.
 * We simply ask it: "How tall is this content after you've laid it out?"
 * 
 * WHY scrollHeight?
 * - clientHeight: Only the visible portion
 * - offsetHeight: Includes borders but not overflow
 * - scrollHeight: Total content height INCLUDING overflow ✅
 */

import { useState, useEffect, type RefObject } from 'react';
import type { Editor } from '@tiptap/react';

interface UseEditorHeightOptions {
  /** Ref to the editor content container */
  containerRef: RefObject<HTMLDivElement | null>;
  /** Tiptap editor instance for subscribing to updates */
  editor: Editor | null;
}

interface UseEditorHeightResult {
  /** Current measured height in pixels */
  contentHeight: number;
}

export function useEditorHeight({
  containerRef,
  editor,
}: UseEditorHeightOptions): UseEditorHeightResult {
  const [contentHeight, setContentHeight] = useState(0);

  useEffect(() => {
    if (!containerRef.current || !editor) return;

    /**
     * Measures the current content height.
     * Uses scrollHeight to get the full content height including overflow.
     */
    const measureHeight = () => {
      if (!containerRef.current) return;
      
      const height = containerRef.current.scrollHeight;
      setContentHeight(height);
      
      // Debug logging (will be removed in production)
      console.log(`[useEditorHeight] Content height: ${height}px`);
    };

    // Measure immediately on mount
    measureHeight();

    // Subscribe to editor updates
    // 'update' fires on every content change (typing, paste, delete)
    editor.on('update', measureHeight);

    // Also measure on transaction (catches formatting changes)
    editor.on('transaction', measureHeight);

    // Cleanup subscriptions
    return () => {
      editor.off('update', measureHeight);
      editor.off('transaction', measureHeight);
    };
  }, [containerRef, editor]);

  return { contentHeight };
}
