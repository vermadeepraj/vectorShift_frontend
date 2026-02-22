// textNode.js — Refactored with BaseNode + Part 3: auto-resize & variable handles

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Handle, Position } from 'reactflow';

/**
 * TextNode — Special node with:
 * 1. Auto-resizing width/height based on text content
 * 2. Dynamic left-side handles for {{ variable }} patterns
 */
export const TextNode = ({ id, data, selected }) => {
  const [currText, setCurrText] = useState(data?.text || '{{input}}');
  const textareaRef = useRef(null);
  const measureRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 220, height: 'auto' });

  // Extract valid JS variable names from {{ variableName }} patterns
  const variables = useMemo(() => {
    const regex = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;
    const vars = [];
    let match;
    while ((match = regex.exec(currText)) !== null) {
      if (!vars.includes(match[1])) {
        vars.push(match[1]);
      }
    }
    return vars;
  }, [currText]);

  // Auto-resize based on text content
  useEffect(() => {
    if (textareaRef.current) {
      // Reset height to auto to get the correct scrollHeight
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${scrollHeight}px`;

      // Calculate width based on content
      if (measureRef.current) {
        measureRef.current.textContent = currText;
        const measuredWidth = measureRef.current.scrollWidth + 40;
        const newWidth = Math.max(220, Math.min(400, measuredWidth));
        setDimensions({ width: newWidth, height: 'auto' });
      }
    }
  }, [currText]);

  const handleTextChange = useCallback((e) => {
    setCurrText(e.target.value);
  }, []);

  // Ensure the node physically expands so large numbers of variables don't overlap handles
  const maxVerticalHandles = Math.max(variables.length, 1);
  const calculatedMinHeight = Math.max(140, 75 + maxVerticalHandles * 36);

  return (
    <div
      className={`base-node relative group backdrop-blur-lg bg-slate-900/60 rounded-xl shadow-2xl flex flex-col
                  transition-all duration-200 node-pop-in
                  ${selected
          ? 'border-2 border-purple-500 shadow-[0_0_25px_rgba(168,85,247,0.25)]'
          : 'border border-slate-700/60 hover:border-slate-600/80'}`}
      style={{
        minWidth: `${Math.max(250, dimensions.width)}px`,
        minHeight: `${calculatedMinHeight}px`
      }}
    >
      {/* Header */}
      <div className="bg-black/20 px-4 py-3 flex items-center gap-2 border-b border-slate-700/50 rounded-t-xl">
        <span className="text-base">📝</span>
        <span className="text-sm font-semibold text-amber-500 tracking-wide uppercase">
          Text
        </span>
      </div>

      {/* Body */}
      <div className="px-3 py-2.5">
        <label className="block text-[11px] font-medium text-slate-400 mb-1">
          Text Content
        </label>
        <textarea
          ref={textareaRef}
          value={currText}
          onChange={handleTextChange}
          className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-2
                     text-sm text-slate-200 placeholder-slate-500 resize-none font-mono
                     focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500
                     transition-all duration-200 overflow-hidden leading-relaxed"
          placeholder="Enter text... use {{ variable }} for dynamic handles"
          rows={1}
          style={{ minHeight: '38px' }}
        />
        {/* Hidden measure element for width calculation */}
        <span
          ref={measureRef}
          className="invisible absolute whitespace-pre text-xs"
          aria-hidden="true"
        />
        {/* Variable chips preview */}
        {variables.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {variables.map((v) => (
              <span
                key={v}
                className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px]
                           bg-amber-500/10 text-amber-400 border border-amber-500/20"
              >
                {`{{ ${v} }}`}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Dynamic left-side handles for variables */}
      {variables.map((variable, index) => {
        const total = variables.length;
        // Spread evenly in vertical safe zone
        const topVal = `calc(55px + ((100% - 75px) / ${total}) * ${index + 0.5})`;

        return (
          <div key={variable} className="group/handle">
            <Handle
              type="target"
              position={Position.Left}
              id={`${id}-${variable}`}
              style={{ top: topVal }}
              className="!w-3 !h-3 !bg-slate-800 !border-2 !border-slate-400 !rounded-full hover:!bg-indigo-400 hover:!scale-125 !transition-all !duration-150 !cursor-crosshair z-10"
            />
            {/* Tooltip */}
            <div
              className="absolute hidden group-hover/handle:block bg-slate-800 text-slate-200 text-[10px] px-2 py-1 rounded border border-slate-700 shadow-xl whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover/handle:opacity-100 transition-opacity duration-200"
              style={{ left: '-8px', top: topVal, transform: 'translate(-100%, -50%)' }}
            >
              {variable}
              <span className="block text-[8px] text-slate-500 uppercase mt-0.5">TARGET</span>
            </div>
            {/* Inline Label */}
            <span
              className="absolute text-[9px] text-slate-400 font-medium pointer-events-none whitespace-nowrap"
              style={{ left: '-12px', top: topVal, transform: 'translate(-100%, -50%)' }}
            >
              {variable}
            </span>
          </div>
        );
      })}

      {/* Static right-side output handle */}
      <div className="group/handle">
        <Handle
          type="source"
          position={Position.Right}
          id={`${id}-output`}
          style={{ top: `calc(55px + ((100% - 75px) / 2))` }}
          className="!w-3 !h-3 !bg-slate-800 !border-2 !border-slate-400 !rounded-full hover:!bg-indigo-400 hover:!scale-125 !transition-all !duration-150 !cursor-crosshair z-10"
        />
        <div
          className="absolute hidden group-hover/handle:block bg-slate-800 text-slate-200 text-[10px] px-2 py-1 rounded border border-slate-700 shadow-xl whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover/handle:opacity-100 transition-opacity duration-200"
          style={{ right: '-8px', top: `calc(55px + ((100% - 75px) / 2))`, transform: 'translate(100%, -50%)' }}
        >
          Output
          <span className="block text-[8px] text-slate-500 uppercase mt-0.5">SOURCE</span>
        </div>
      </div>
    </div>
  );
};
