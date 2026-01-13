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
import { PageBreaks } from './PageBreaks';
import './Editor.css';

// Sample initial content to demonstrate the editor with pagination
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

<h2>Technical Architecture</h2>
<p>The pagination system is built on several key concepts that work together to create an accurate, real-time page display:</p>

<h3>1. CSS Pixel Standards</h3>
<p>The W3C defines CSS such that 1 inch equals exactly 96 CSS pixels. This is a logical unit, not a physical measurement. When browsers render to screen, they use device pixel ratios to make content look sharp. When printing, they convert CSS pixels back to physical inches using the same 96:1 ratio.</p>

<h3>2. A4 Page Dimensions</h3>
<p>An A4 page is 8.27 × 11.69 inches (ISO 216 standard). In CSS pixels at 96 DPI, this becomes 794 × 1123 pixels. With 1-inch margins on all sides, the content area is 602 × 931 pixels.</p>

<h3>3. DOM Height Measurement</h3>
<p>We cannot calculate text height from character counts. The same 100 characters could span 2 lines or 20 lines depending on:</p>
<ul>
  <li>Font family and size</li>
  <li>Line-height settings</li>
  <li>Container width</li>
  <li>Word wrapping behavior</li>
  <li>Inline formatting like <strong>bold</strong> or <em>italic</em></li>
</ul>
<p>The browser's rendering engine is the only source of truth. We use <code>scrollHeight</code> to measure the actual rendered height after layout.</p>

<h3>4. Visual Overlay Approach</h3>
<p>Page breaks are rendered as absolutely positioned overlays. They do NOT modify the document model or affect text flow. This is crucial because:</p>
<ul>
  <li>Inserting elements would change the DOM height, creating an infinite recalculation loop</li>
  <li>The document structure remains clean and serializable</li>
  <li>Text selection works continuously across pages</li>
  <li>Copy/paste operates on the actual content</li>
</ul>

<h2>Testing Pagination</h2>
<p>Try the following to see pagination in action:</p>
<ol>
  <li>Add more text below this line</li>
  <li>Paste a large block of text</li>
  <li>Delete paragraphs and watch pages reflow</li>
  <li>Insert a table with multiple rows</li>
</ol>

<p>The page count in the debug panel will update in real-time as you edit. Page break indicators will appear and move as content changes.</p>

<p>This approach mirrors how professional document editors like Google Docs and Microsoft Word handle pagination — as a layout concern separate from document structure.</p>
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
    <div className="editor-wrapper relative" ref={editorContainerRef}>
      {/* Editor Content - The actual editable area */}
      <EditorContent editor={editor} />
      
      {/* Visual page break overlays */}
      <PageBreaks pageCount={pageCount} />
      
      {/* Debug display - shows pagination calculations */}
      <div className="fixed bottom-4 right-4 bg-black text-white px-4 py-3 rounded-lg text-sm font-mono shadow-lg space-y-1 z-50">
        <div>Content Height: {contentHeight}px</div>
        <div>Page Height: {CONTENT_HEIGHT_PX}px</div>
        <div className="border-t border-gray-600 pt-1 mt-1">
          <strong>Pages: {pageCount}</strong>
        </div>
      </div>
    </div>
  );
}