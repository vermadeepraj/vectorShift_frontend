// submit.js — Part 4: Backend Integration

import { useStore } from './store';
import { shallow } from 'zustand/shallow';
import { toast } from 'sonner';

const selector = (state) => ({
    nodes: state.nodes,
    edges: state.edges,
});

export const SubmitButton = () => {
    const { nodes, edges } = useStore(selector, shallow);

    const handleSubmit = async () => {
        // Validate there's something to submit
        if (nodes.length === 0) {
            toast.error('No nodes in the pipeline', {
                description: 'Drag some nodes onto the canvas first.',
            });
            return;
        }

        try {
            toast.loading('Analyzing pipeline...', { id: 'pipeline-submit' });

            const response = await fetch('http://localhost:8000/pipelines/parse', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ nodes, edges }),
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();

            // Show success toast with pipeline analysis results
            toast.success('Pipeline Analysis Complete', {
                id: 'pipeline-submit',
                duration: 6000,
                description: (
                    <div className="mt-1 space-y-1">
                        <div className="flex items-center justify-between">
                            <span className="text-slate-400">Nodes:</span>
                            <span className="font-mono font-semibold text-blue-400">{data.num_nodes}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-400">Edges:</span>
                            <span className="font-mono font-semibold text-purple-400">{data.num_edges}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-400">Is DAG:</span>
                            <span className={`font-mono font-semibold ${data.is_dag ? 'text-emerald-400' : 'text-red-400'}`}>
                                {data.is_dag ? '✓ Yes' : '✗ No'}
                            </span>
                        </div>
                    </div>
                ),
            });
        } catch (error) {
            toast.error('Failed to analyze pipeline', {
                id: 'pipeline-submit',
                description: error.message || 'Could not connect to the backend server.',
            });
        }
    };


    return (
        <button
            onClick={handleSubmit}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 hover:from-indigo-400 to-purple-600 hover:to-purple-500 
                       text-white text-sm font-semibold rounded-md shadow-lg shadow-indigo-500/20 
                       transition-all hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0"
        >
            <span className="text-lg leading-none">✨</span>
            <span>Execute Pipeline</span>
        </button>
    );
};
