/**
 * Editor Component
 * 
 * A single Tiptap editor instance with all formatting extensions.
 * 
 * KEY DESIGN DECISION:
 * We use ONE editor for the entire document. Pagination is handled
 * visually through overlays, NOT by splitting content into multiple
 * editors. This preserves:
 * - Continuous text selection across pages
 * - Proper undo/redo stack
 * - Consistent copy/paste behavior
 * - Document model integrity
 */

import { useRef, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import Highlight from '@tiptap/extension-highlight';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import FontFamily from '@tiptap/extension-font-family';
import Placeholder from '@tiptap/extension-placeholder';
import { useEditorHeight } from '../hooks';
import { calculatePageCount } from '../utils';
import { CONTENT_HEIGHT_PX, PAGE_GAP_PX, A4_HEIGHT_PX } from '../constants';
import { PageBreaks } from './PageBreaks';
import { Toolbar } from './Toolbar';
import { ExportPreviewPanel } from './ExportPreviewPanel';
import './Editor.css';

// Sample initial content - fits on a single A4 page
const INITIAL_CONTENT = `
<h1 style="text-align: center">Welcome to the Document Editor</h1>
<p style="text-align: center">A professional document editor with real-time pagination.</p>

<h2>Getting Started</h2>
<p>Start typing to create your document. As you add content, the editor will automatically calculate page breaks based on A4 paper dimensions.</p>

<h3>Features</h3>
<ul>
  <li>Rich text formatting (<strong>bold</strong>, <em>italic</em>, <u>underline</u>)</li>
  <li>Text alignment and headings</li>
  <li>Bullet and numbered lists</li>
  <li>Tables for structured data</li>
</ul>

<p>The preview panel on the right shows how your document will look when exported or printed.</p>
`;

export function Editor() {
  // Ref to measure the editor content container
  const editorContainerRef = useRef<HTMLDivElement>(null);
  // Ref to measure the inner content height directly (decoupled from container)
  const contentRef = useRef<HTMLDivElement>(null);
  // Ref for the scrollable canvas area
  const canvasRef = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    extensions: [
      // StarterKit includes: Paragraph, Heading, Bold, Italic, 
      // BulletList, OrderedList, ListItem, Blockquote, Code, etc.
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3], // h1, h2, h3 only
        },
      }),
      // Table extensions for structured content
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableCell,
      TableHeader,
      // Text alignment (left, center, right, justify)
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: ['left', 'center', 'right', 'justify'],
      }),
      // Additional text formatting
      Underline,
      Subscript,
      Superscript,
      // Highlight with multiple colors
      Highlight.configure({
        multicolor: true,
      }),
      // Text styling (required for color and font)
      TextStyle,
      Color,
      FontFamily,
      // Placeholder text when editor is empty
      Placeholder.configure({
        placeholder: 'Start typing your document...',
      }),
    ],
    content: INITIAL_CONTENT,
    // Accessibility: Allow editor to be focused
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg focus:outline-none max-w-none',
      },
    },
  });

  // Measure content height for pagination
  // This logs to console - check browser DevTools
  const { contentHeight } = useEditorHeight({
    containerRef: contentRef, // Measure INNER content now
    editor,
  });

  // Calculate page count based on measured height
  const pageCount = calculatePageCount(contentHeight);

  // Handle page thumbnail click - scroll to that page in the editor
  const handlePageClick = useCallback((pageIndex: number) => {
    if (!canvasRef.current) return;

    // Calculate scroll position for the target page
    // Account for the page gap between pages
    const pageTopOffset = pageIndex * (CONTENT_HEIGHT_PX + PAGE_GAP_PX);

    canvasRef.current.scrollTo({
      top: pageTopOffset,
      behavior: 'smooth'
    });
  }, []);

  return (
    <div className="flex flex-col h-screen bg-[#f3f4f6]">
      {/* Formatting Toolbar - Sticky at top */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <Toolbar editor={editor} />
      </div>

      {/* Main content area with editor and preview panel */}
      <div className="flex-1 flex overflow-hidden">
        {/* Scrollable Canvas Area */}
        <div
          ref={canvasRef}
          className="flex-1 overflow-y-auto px-4 py-8 flex justify-center cursor-default"
          onClick={() => editor?.commands.focus()}
        >
          {/* The "Paper" */}
          <div
            className="relative bg-white transition-all duration-200 ease-in-out flex-shrink-0"
            ref={editorContainerRef}
            style={{
              width: '794px', // A4 Width
              minHeight: `${pageCount * A4_HEIGHT_PX}px`, // A4 Height * Pages (Force full height)
              padding: '96px', // 1 inch margins
              borderRadius: '6px', // Rounded corners
              boxShadow: '0 0 0 1px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.08)' // Specified shadow
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Inner Content Wrapper for Measurement */}
            <div ref={contentRef}>
              {/* Editor Content - The actual editable area */}
              <EditorContent editor={editor} />
            </div>

            {/* Visual page break overlays - Render ON TOP to mask text */}
            <PageBreaks pageCount={pageCount} />
          </div>
        </div>

        {/* Export Preview Panel - Right side */}
        <ExportPreviewPanel
          pageCount={pageCount}
          onPageClick={handlePageClick}
        />
      </div>

      {/* Debug display - Keeping it but styling it more discreetly */}
      <div className="fixed bottom-4 left-4 bg-gray-900/90 text-white px-3 py-2 rounded-md text-xs font-mono shadow-xl z-50 backdrop-blur-sm transition-opacity opacity-50 hover:opacity-100">
        <div>H: {contentHeight}px</div>
        <div>P: {pageCount}</div>
      </div>
    </div>
  );
}