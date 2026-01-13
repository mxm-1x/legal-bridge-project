/**
 * Editor Component
 * 
 * A single Tiptap editor instance with essential formatting extensions.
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

import { useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { useEditorHeight } from '../hooks';
import { calculatePageCount } from '../utils';
import { CONTENT_HEIGHT_PX } from '../constants';
import './Editor.css';

// Sample initial content to demonstrate the editor
const INITIAL_CONTENT = `
<h1>Welcome to the Document Editor</h1>
<p>This is a <strong>Tiptap-based</strong> editor with real-time pagination. Start typing to see it in action!</p>

<h2>Features</h2>
<ul>
  <li>Rich text formatting (bold, italic)</li>
  <li>Headings and paragraphs</li>
  <li>Bullet and numbered lists</li>
  <li>Tables for structured data</li>
</ul>

<h2>How Pagination Works</h2>
<p>Unlike traditional editors that insert page break nodes, this editor uses <em>DOM-based measurement</em>. We measure the actual rendered height of the content and overlay visual page boundaries. This means:</p>

<ol>
  <li>The document model stays clean (no page break nodes)</li>
  <li>Content reflows naturally when you edit</li>
  <li>What you see matches what you'll print</li>
</ol>

<p>Try adding more content below to see page breaks appear dynamically!</p>
`;

export function Editor() {
  // Ref to measure the editor content container
  const editorContainerRef = useRef<HTMLDivElement>(null);
  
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
    ],
    content: INITIAL_CONTENT,
    // Accessibility: Allow editor to be focused
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg focus:outline-none',
      },
    },
  });

  // Measure content height for pagination
  // This logs to console - check browser DevTools
  const { contentHeight } = useEditorHeight({
    containerRef: editorContainerRef,
    editor,
  });

  // Calculate page count based on measured height
  const pageCount = calculatePageCount(contentHeight);

  return (
    <div className="editor-wrapper" ref={editorContainerRef}>
      {/* Editor Content - The actual editable area */}
      <EditorContent editor={editor} />
      
      {/* Debug display - shows pagination calculations */}
      <div className="fixed bottom-4 right-4 bg-black text-white px-4 py-3 rounded-lg text-sm font-mono shadow-lg space-y-1">
        <div>Content Height: {contentHeight}px</div>
        <div>Page Height: {CONTENT_HEIGHT_PX}px</div>
        <div className="border-t border-gray-600 pt-1 mt-1">
          <strong>Pages: {pageCount}</strong>
        </div>
      </div>
    </div>
  );
}