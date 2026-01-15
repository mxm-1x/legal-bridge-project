/**
 * Editor Component
 * 
 * A single Tiptap editor instance with real-time pagination.
 * Uses DOM-based height measurement to calculate page breaks.
 * 
 * Key Design: Single continuous editor with visual page overlays
 * (preserves selection, undo/redo, and copy/paste across pages)
 */

import { useRef, useCallback, useState, useEffect } from 'react';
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
import { calculatePageCount, PAGINATION_DEBOUNCE_MS } from '../utils';
import { CONTENT_HEIGHT_PX, A4_HEIGHT_PX } from '../constants';
import { Toolbar } from './Toolbar';
import { ExportPreviewPanel } from './ExportPreviewPanel';
import { Ruler } from './Ruler';
import './Editor.css';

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
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: ['left', 'center', 'right', 'justify'],
      }),
      Underline,
      Subscript,
      Superscript,
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      FontFamily,
      Placeholder.configure({
        placeholder: 'Start typing your document...',
      }),
    ],
    content: INITIAL_CONTENT,
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg focus:outline-none max-w-none',
      },
    },
  });

  const [pageCount, setPageCount] = useState(1);
  const [editorContent, setEditorContent] = useState('');

  // Measure content height using DOM APIs
  useEditorHeight({ containerRef: contentRef, editor });

  useEffect(() => {
    if (!editor || !editorContainerRef.current) return;

    const updateContent = () => setEditorContent(editor.getHTML());

    const updatePageCount = () => {
      if (!contentRef.current) return;
      const height = contentRef.current.scrollHeight;
      setPageCount(calculatePageCount(height));
    };

    // Debounce updates for performance
    let timeoutId: ReturnType<typeof setTimeout>;
    const handleUpdate = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        updateContent();
        updatePageCount();
      }, PAGINATION_DEBOUNCE_MS);
    };

    editor.on('update', handleUpdate);
    updateContent();
    setTimeout(updatePageCount, 100);

    return () => {
      editor.off('update', handleUpdate);
      clearTimeout(timeoutId);
    };
  }, [editor]);

  const handlePageClick = useCallback((pageIndex: number) => {
    if (!canvasRef.current) return;
    canvasRef.current.scrollTo({
      top: pageIndex * CONTENT_HEIGHT_PX,
      behavior: 'smooth'
    });
  }, []);

  return (
    <div className="flex flex-col h-screen bg-[#f3f4f6]">
      {/* Formatting Toolbar - Sticky at top, floating and transparent */}
      <div className="sticky top-0 z-50 bg-transparent pointer-events-none pt-4 no-print">
        <div className="pointer-events-auto">
          <Toolbar editor={editor} />
        </div>
      </div>

      {/* Main content area with editor and preview panel */}
      <div className="flex-1 flex overflow-hidden">
        {/* Scrollable Canvas Area */}
        <div
          ref={canvasRef}
          className="flex-1 overflow-y-auto py-8 flex justify-center cursor-default"
          onClick={() => editor?.commands.focus()}
        >
          {/* Page container with ruler */}
          <div className="flex" style={{ paddingLeft: '16px', paddingRight: '16px' }}>
            {/* Left Ruler with page markers */}
            <div className="shrink-0 mr-2 hidden md:block">
              <Ruler pageCount={pageCount} />
            </div>

            {/* The "Paper" */}
            <div
              className="relative bg-white transition-all duration-200 ease-in-out shrink-0"
              ref={editorContainerRef}
              style={{
                width: '794px', // A4 Width
                minHeight: `${pageCount * A4_HEIGHT_PX}px`, // A4 Height * Pages (Force full height)
                padding: '96px', // 1 inch margins
                borderRadius: '6px', // Rounded corners
                boxShadow: '0 0 0 1px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.08)' // Specified shadow
              }}
              onClick={() => {
                if (editor && !editor.isFocused) {
                  editor.commands.focus();
                }
              }}
            >
              {/* Inner Content Wrapper for Measurement */}
              <div ref={contentRef} className="print-content relative">
                {/* Editor Content - The actual editable area */}
                <EditorContent editor={editor} />
              </div>
            </div>
          </div>
        </div>

        {/* Export Preview Panel */}
        <ExportPreviewPanel
          pageCount={pageCount}
          content={editorContent}
          onPageClick={handlePageClick}
        />
      </div>
    </div>
  );
}