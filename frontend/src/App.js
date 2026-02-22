// App.js — Root component with Toaster

import { PipelineToolbar } from './toolbar';
import { PipelineUI } from './ui';
import { SubmitButton } from './submit';
import { Toaster, toast } from 'sonner';
import { useStore } from './store';

function App() {
  const clearPipeline = useStore(state => state.clearPipeline);

  const handleClear = () => {
    clearPipeline();
    toast.info('Canvas cleared');
  };

  return (
    <div className="h-screen flex bg-slate-950 overflow-hidden font-sans">
      <Toaster
        position="bottom-right"
        toastOptions={{
          className: '!bg-slate-800 !text-white !border-slate-700',
        }}
        richColors
        closeButton
      />
      <PipelineToolbar />
      <div className="flex-1 relative flex flex-col h-screen">
        {/* Glassmorphic Top Navigation */}
        <div className="absolute top-4 right-6 left-6 z-20 flex justify-between items-center pointer-events-none">
          <div></div> {/* Empty left side, can put breadcrumbs here later */}
          <div className="pointer-events-auto backdrop-blur-md bg-slate-900/60 border border-slate-700/50 p-1.5 rounded-lg shadow-xl flex gap-2 items-center">
            <button
              onClick={handleClear}
              className="px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-md text-sm font-medium transition-colors"
            >
              Clear
            </button>
            <div className="w-px h-6 bg-slate-700/50"></div>
            <SubmitButton />
          </div>
        </div>

        {/* Main Canvas */}
        <PipelineUI />
      </div>
    </div>
  );
}

export default App;
