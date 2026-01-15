/**
 * useEditorHeight Hook
 * 
 * Measures rendered content height using DOM APIs (scrollHeight).
 * Uses debouncing to optimize performance during rapid typing.
 */

import { useState, useEffect, useCallback, useRef, type RefObject } from 'react';
import type { Editor } from '@tiptap/react';
import { debounce, PAGINATION_DEBOUNCE_MS } from '../utils';

interface UseEditorHeightOptions {
  containerRef: RefObject<HTMLDivElement | null>;
  editor: Editor | null;
  debounceMs?: number;
}

interface UseEditorHeightResult {
  contentHeight: number;
  measureNow: () => void;
}

export function useEditorHeight({
  containerRef,
  editor,
  debounceMs = PAGINATION_DEBOUNCE_MS,
}: UseEditorHeightOptions): UseEditorHeightResult {
  const [contentHeight, setContentHeight] = useState(0);
  const measureHeightRef = useRef<() => void>(() => { });

  const measureHeight = useCallback(() => {
    if (!containerRef.current) return;
    const height = containerRef.current.scrollHeight;
    setContentHeight(prev => prev !== height ? height : prev);
  }, [containerRef]);

  useEffect(() => {
    measureHeightRef.current = measureHeight;
  }, [measureHeight]);

  useEffect(() => {
    if (!containerRef.current || !editor) return;

    const debouncedMeasure = debounce(() => {
      measureHeightRef.current();
    }, debounceMs);

    measureHeight();
    editor.on('update', debouncedMeasure);
    editor.on('transaction', debouncedMeasure);

    return () => {
      editor.off('update', debouncedMeasure);
      editor.off('transaction', debouncedMeasure);
    };
  }, [containerRef, editor, debounceMs, measureHeight]);

  return { contentHeight, measureNow: measureHeight };
}
