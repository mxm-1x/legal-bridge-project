/**
 * Legal Bridge Project - Document Editor with Real-Time Pagination
 * 
 * A Tiptap-based editor that provides Google Docs-style pagination
 * using DOM-based height measurement for accurate page breaks.
 */

import { Editor } from './components';

function App() {
  return (
    <div className="min-h-screen bg-[#f3f4f6]">
      {/* Header - Styled to match Google Docs / standard app header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded text-white flex items-center justify-center font-bold">
            D
          </div>
          <div>
            <h1 className="text-sm font-medium text-gray-900 leading-tight">
              Untitled Document
            </h1>
            <div className="text-xs text-gray-500 flex gap-2">
              <span>File</span>
              <span>Edit</span>
              <span>View</span>
              <span>Help</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Editor Area */}
      <main>
        {/* Editor component now handles its own layout, but we need to ensure the toolbar sticks BELOW the header if header is sticky */}
        {/* Actually, Editor has sticky toolbar. If App header is sticky, Editor toolbar needs 'top-something'. */}
        {/* For simplicity, I will let the Editor handle the main page and Toolbar. 
            If I make App header sticky, I need to know its height. 
            Let's make App header non-sticky or part of the flow, but the user requested Toolbar sticky. 
            Google Docs: Header is sticky? No, usually just Toolbar. 
            Let's make App header static (scrolls away) or fixed?
            Design Goal: 'Toolbar Style... Fixed / sticky at top'.
            I'll make the App header sticky too, but I need to coordinate.
            Or simpler: Remove App header stickiness, only Toolbar sticky.
        */}
        <Editor />
      </main>
    </div>
  );
}

export default App;
