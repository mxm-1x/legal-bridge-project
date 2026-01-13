/**
 * Legal Bridge Project - Document Editor with Real-Time Pagination
 * 
 * A Tiptap-based editor that provides Google Docs-style pagination
 * using DOM-based height measurement for accurate page breaks.
 */

import { Editor } from './components';

function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-xl font-semibold text-gray-800">
            Document Editor
          </h1>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="py-8">
        <div className="max-w-4xl mx-auto px-4">
          {/* Editor Container */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <Editor />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
