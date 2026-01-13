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

import { useRef } from 'react';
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
import { PageBreaks } from './PageBreaks';
import { Toolbar } from './Toolbar';
import './Editor.css';

// Sample initial content to demonstrate the editor with pagination
const INITIAL_CONTENT = `
<h1 style="text-align: center">Welcome to the Document Editor</h1>
<p style="text-align: center">This is a <strong>Tiptap-based</strong> editor with real-time pagination and <u>full formatting support</u>.</p>

<h2>Features</h2>
<ul>
  <li>Rich text formatting (<strong>bold</strong>, <em>italic</em>, <u>underline</u>, <s>strikethrough</s>)</li>
  <li>Text alignment (left, center, right, justify)</li>
  <li>Headings and paragraphs</li>
  <li>Bullet and numbered lists</li>
  <li>Tables for structured data</li>
  <li><mark>Highlighted text</mark> and <span style="color: #dc2626">colored text</span></li>
  <li>Subscript (H<sub>2</sub>O) and Superscript (E=mc<sup>2</sup>)</li>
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

<h2>Sample Table</h2>
<p>Below is a table demonstrating structured content:</p>
<table>
  <tr>
    <th>Feature</th>
    <th>Status</th>
    <th>Notes</th>
  </tr>
  <tr>
    <td>Paragraph pagination</td>
    <td>✅ Complete</td>
    <td>Text flows naturally across pages</td>
  </tr>
  <tr>
    <td>Heading support</td>
    <td>✅ Complete</td>
    <td>H1, H2, H3 all supported</td>
  </tr>
  <tr>
    <td>Lists</td>
    <td>✅ Complete</td>
    <td>Ordered and unordered lists</td>
  </tr>
  <tr>
    <td>Tables</td>
    <td>⚠️ Limited</td>
    <td>Cannot split mid-row across pages</td>
  </tr>
  <tr>
    <td>Images</td>
    <td>❌ Not implemented</td>
    <td>Would require additional measurement</td>
  </tr>
</table>

<h2>Known Limitations</h2>
<p>This implementation has intentional scope limitations:</p>
<ul>
  <li><strong>Tables cannot split mid-row:</strong> HTML/CSS doesn't support breaking a table row across pages. Large tables may have breaks in awkward positions.</li>
  <li><strong>No orphan/widow control:</strong> We don't prevent single lines from appearing alone at page boundaries.</li>
  <li><strong>No heading protection:</strong> Headings might appear at the bottom of a page without their content. More advanced implementations would keep headings with their first paragraph.</li>
</ul>

<p>These are engineering trade-offs. Solving them would require node-level measurement instead of container-level measurement, significantly increasing complexity.</p>

<p>The page count in the debug panel will update in real-time as you edit. Page break indicators will appear and move as content changes.</p>

<h2>Long Paragraph Test</h2>
<p>The following is a deliberately long paragraph designed to test how content flows across page boundaries. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris. Integer in mauris eu nibh euismod gravida. Duis ac tellus et risus vulputate vehicula. Donec lobortis risus a elit. Etiam tempor. Ut ullamcorper, ligula eu tempor congue, eros est euismod turpis, id tincidunt sapien risus a quam. Maecenas fermentum consequat mi. Donec fermentum. Pellentesque malesuada nulla a mi. Duis sapien sem, aliquet sed, vulputate eget, feugiat feugiat, tortor. Mauris non felis. Cras sed felis a lectus pellentesque egestas.</p>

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
    containerRef: editorContainerRef,
    editor,
  });

  // Calculate page count based on measured height
  const pageCount = calculatePageCount(contentHeight);

  return (
    <div className="flex flex-col min-h-screen bg-[#f3f4f6]">
      {/* Formatting Toolbar - Sticky at top */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <Toolbar editor={editor} />
      </div>

      {/* Scrollable Canvas Area */}
      <div className="flex-1 overflow-y-auto px-4 py-8 flex justify-center cursor-default" onClick={() => editor?.commands.focus()}>
        {/* The "Paper" */}
        <div
          className="relative bg-white transition-all duration-200 ease-in-out"
          ref={editorContainerRef}
          style={{
            width: '794px', // A4 Width
            minHeight: '1123px', // A4 Height
            padding: '96px', // 1 inch margins
            borderRadius: '6px', // Rounded corners
            boxShadow: '0 0 0 1px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.08)' // Specified shadow
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Visual page break overlays */}
          <PageBreaks pageCount={pageCount} />

          {/* Editor Content - The actual editable area */}
          <EditorContent editor={editor} />
        </div>

        {/* Debug display - Keeping it but styling it more discreetly */}
        <div className="fixed bottom-4 right-4 bg-gray-900/90 text-white px-3 py-2 rounded-md text-xs font-mono shadow-xl z-50 backdrop-blur-sm transition-opacity opacity-50 hover:opacity-100">
          <div>H: {contentHeight}px</div>
          <div>P: {pageCount}</div>
        </div>
      </div>
    </div>
  );
}