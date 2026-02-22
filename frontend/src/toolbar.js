// toolbar.js — Styled toolbar with all 9 node types

import { useState, useMemo } from 'react';
import { DraggableNode } from './draggableNode';

const NODES = [
    { type: "customInput", label: "Input", icon: "📥", color: "from-blue-500 to-blue-600" },
    { type: "llm", label: "LLM", icon: "🤖", color: "from-purple-500 to-purple-600" },
    { type: "customOutput", label: "Output", icon: "📤", color: "from-green-500 to-green-600" },
    { type: "text", label: "Text", icon: "📝", color: "from-amber-500 to-orange-500" },
    { type: "api", label: "API", icon: "🌐", color: "from-cyan-500 to-teal-500" },
    { type: "filter", label: "Filter", icon: "🔍", color: "from-indigo-500 to-violet-500" },
    { type: "timer", label: "Timer", icon: "⏱️", color: "from-emerald-500 to-emerald-600" },
    { type: "notification", label: "Notify", icon: "🔔", color: "from-pink-500 to-rose-500" },
    { type: "conditional", label: "If/Else", icon: "🔀", color: "from-amber-500 to-amber-600" },
];

export const PipelineToolbar = () => {
    const [search, setSearch] = useState("");

    const filteredNodes = useMemo(() => {
        if (!search) return NODES;
        return NODES.filter(node => node.label.toLowerCase().includes(search.toLowerCase()));
    }, [search]);

    return (
        <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full shadow-2xl z-10 shrink-0">
            {/* Logo / Title */}
            <div className="px-5 py-5 border-b border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                        <span className="text-white text-base font-bold">V</span>
                    </div>
                    <h1 className="text-base font-semibold text-slate-200 tracking-wide">
                        Workflow
                    </h1>
                </div>
            </div>

            {/* Search Bar */}
            <div className="px-4 py-4 border-b border-slate-800">
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs">🔍</span>
                    <input
                        type="text"
                        placeholder="Search nodes..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-md py-2 pl-8 pr-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-shadow"
                    />
                </div>
            </div>

            {/* Node Palette */}
            <div className="p-4 flex-1 overflow-y-auto">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-3 block">
                    Blocks
                </span>
                <div className="flex flex-col gap-2">
                    {filteredNodes.length > 0 ? (
                        filteredNodes.map(node => (
                            <DraggableNode key={node.type} {...node} />
                        ))
                    ) : (
                        <div className="text-slate-500 text-sm py-4 text-center">No nodes found</div>
                    )}
                </div>
            </div>
        </div>
    );
};
