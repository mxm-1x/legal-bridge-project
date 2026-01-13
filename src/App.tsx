/**
 * Legal Bridge Project - Document Editor with Real-Time Pagination
 * 
 * A Tiptap-based editor that provides Google Docs-style pagination
 * using DOM-based height measurement for accurate page breaks.
 */

import { Editor, PageContainer } from './components';

function App() {
  return (
    <div className="min-h-screen bg-gray-200">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <h1 className="text-xl font-semibold text-gray-800">
            Document Editor
          </h1>
        </div>
      </header>

      {/* Document Area - Scrollable */}
      <main>
        <PageContainer>
          <Editor />
        </PageContainer>
      </main>
    </div>
  );
}

export default App;
