// BaseNode.js
// Reusable node abstraction — all nodes are built from this component.

import { useState, useCallback, useMemo } from 'react';
import { Handle, Position } from 'reactflow';

// Map position strings to ReactFlow Position constants
const POSITION_MAP = {
    left: Position.Left,
    right: Position.Right,
    top: Position.Top,
    bottom: Position.Bottom,
};

/**
 * BaseNode — A config-driven reusable node component.
 *
 * @param {Object} config - Node configuration
 * @param {string} config.title - Display title (e.g., "Input", "LLM")
 * @param {string} config.icon - Emoji or icon string
 * @param {string} config.color - Tailwind gradient color class (e.g., "from-blue-500 to-blue-600")
 * @param {Array}  config.handles - Array of handle definitions
 * @param {Array}  config.fields - Array of field definitions
 * @param {Function} config.renderCustomBody - Optional custom body renderer
 */
export const BaseNode = ({ id, data, selected, config }) => {
    const {
        title = 'Node',
        icon = '⚡',
        color = 'text-slate-200',
        handles = [],
        fields = [],
        renderCustomBody,
    } = config;

    // Initialize field state from config defaults
    const initialState = useMemo(() => {
        const state = {};
        fields.forEach((field) => {
            const defaultVal =
                typeof field.defaultValue === 'function'
                    ? field.defaultValue(id, data)
                    : field.defaultValue ?? '';
            state[field.key] = data?.[field.key] ?? defaultVal;
        });
        return state;
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const [fieldValues, setFieldValues] = useState(initialState);

    const handleFieldChange = useCallback((key, value) => {
        setFieldValues((prev) => ({ ...prev, [key]: value }));
    }, []);

    // Group handles by position for even spacing
    const handlesByPosition = useMemo(() => {
        const grouped = {};
        handles.forEach((h) => {
            const pos = h.position || 'right';
            if (!grouped[pos]) grouped[pos] = [];
            grouped[pos].push(h);
        });
        return grouped;
    }, [handles]);

    // Render a single field based on its type
    const renderField = (field) => {
        const value = fieldValues[field.key] ?? '';

        switch (field.type) {
            case 'text':
                return (
                    <div key={field.key} className="mb-2">
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">
                            {field.label}
                        </label>
                        <input
                            type="text"
                            value={value}
                            onChange={(e) => handleFieldChange(field.key, e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-1.5
                         text-sm text-slate-200 placeholder-slate-500 font-mono
                         focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500
                         transition-all duration-200"
                            placeholder={field.placeholder || ''}
                        />
                    </div>
                );

            case 'number':
                return (
                    <div key={field.key} className="mb-2">
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">
                            {field.label}
                        </label>
                        <input
                            type="number"
                            value={value}
                            onChange={(e) => handleFieldChange(field.key, e.target.value)}
                            min={field.min}
                            max={field.max}
                            step={field.step}
                            className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-1.5
                         text-sm text-slate-200 placeholder-slate-500 font-mono
                         focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500
                         transition-all duration-200"
                        />
                    </div>
                );

            case 'select':
                return (
                    <div key={field.key} className="mb-2">
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">
                            {field.label}
                        </label>
                        <select
                            value={value}
                            onChange={(e) => handleFieldChange(field.key, e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-1.5
                         text-sm text-slate-200 font-mono
                         focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500
                         transition-all duration-200 appearance-none cursor-pointer"
                        >
                            {(field.options || []).map((opt) => {
                                const optValue = typeof opt === 'object' ? opt.value : opt;
                                const optLabel = typeof opt === 'object' ? opt.label : opt;
                                return (
                                    <option key={optValue} value={optValue}>
                                        {optLabel}
                                    </option>
                                );
                            })}
                        </select>
                    </div>
                );

            case 'textarea':
                return (
                    <div key={field.key} className="mb-2">
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">
                            {field.label}
                        </label>
                        <textarea
                            value={value}
                            onChange={(e) => handleFieldChange(field.key, e.target.value)}
                            rows={field.rows || 3}
                            className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-1.5
                         text-sm text-slate-200 placeholder-slate-500 resize-none font-mono
                         focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500
                         transition-all duration-200"
                            placeholder={field.placeholder || ''}
                        />
                    </div>
                );

            case 'display':
                return (
                    <div key={field.key} className="mb-2">
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                            {field.content}
                        </p>
                    </div>
                );

            default:
                return null;
        }
    };

    // Ensure adequate height/width so handles don't overlap or squash
    const maxVerticalHandles = Math.max(handlesByPosition['left']?.length || 0, handlesByPosition['right']?.length || 0);
    const calculatedMinHeight = Math.max(120, 75 + maxVerticalHandles * 36);

    const maxHorizontalHandles = Math.max(handlesByPosition['top']?.length || 0, handlesByPosition['bottom']?.length || 0);
    const calculatedMinWidth = Math.max(250, 40 + maxHorizontalHandles * 36);

    return (
        <div
            className={`base-node relative group backdrop-blur-lg bg-slate-900/60 rounded-xl shadow-2xl flex flex-col
                    transition-all duration-200 node-pop-in
                    ${selected
                    ? 'border-2 border-purple-500 shadow-[0_0_25px_rgba(168,85,247,0.25)]'
                    : 'border border-slate-700/60 hover:border-slate-600/80'}`}
            style={{
                minHeight: `${calculatedMinHeight}px`,
                minWidth: `${calculatedMinWidth}px`
            }}
        >
            {/* Header */}
            <div className="bg-black/20 px-4 py-3 flex items-center gap-2 border-b border-slate-700/50 rounded-t-xl">
                <span className="text-base">{icon}</span>
                <span className={`text-sm font-semibold tracking-wide ${color}`}>
                    {title}
                </span>
            </div>

            {/* Body */}
            <div className="px-3 py-2.5">
                {renderCustomBody
                    ? renderCustomBody({ id, data, fieldValues, handleFieldChange })
                    : fields.map((field) => renderField(field))}
            </div>

            {/* Handles */}
            {Object.entries(handlesByPosition).map(([position, posHandles]) =>
                posHandles.map((handle, index) => {
                    const total = posHandles.length;
                    const isVertical = position === 'left' || position === 'right';

                    // Spread handles perfectly within the safe zone (55px from top boundary, 20px from bottom boundary)
                    let offsetVal;
                    if (isVertical) {
                        // Vertical handles: safe zone avoids the 44px header + padding
                        offsetVal = `calc(55px + ((100% - 75px) / ${total}) * ${index + 0.5})`;
                    } else {
                        // Horizontal handles: safe zone respects left/right corners
                        offsetVal = `calc(20px + ((100% - 40px) / ${total}) * ${index + 0.5})`;
                    }

                    const style = isVertical ? { top: offsetVal } : { left: offsetVal };

                    return (
                        <div key={handle.id || `${position}-${index}`} className="group/handle">
                            <Handle
                                type={handle.type}
                                position={POSITION_MAP[position]}
                                id={`${id}-${handle.id || index}`}
                                style={style}
                                className="!w-3 !h-3 !bg-slate-800 !border-2 !border-slate-400 !rounded-full hover:!bg-indigo-400 hover:!scale-125 !transition-all !duration-150 !cursor-crosshair z-10"
                            />
                            {/* Hover tooltip for handles */}
                            <div
                                className={`absolute hidden group-hover/handle:block bg-slate-800 text-slate-200 text-[10px] px-2 py-1 rounded border border-slate-700 shadow-xl whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover/handle:opacity-100 transition-opacity duration-200`}
                                style={{
                                    ...(position === 'left' ? { left: '-8px', top: offsetVal, transform: 'translate(-100%, -50%)' } : {}),
                                    ...(position === 'right' ? { right: '-8px', top: offsetVal, transform: 'translate(100%, -50%)' } : {})
                                }}
                            >
                                {handle.label || handle.id || 'Handle'}
                                <span className="block text-[8px] text-slate-500 uppercase mt-0.5">{handle.type}</span>
                            </div>
                            {/* Handle label */}
                            {handle.label && (
                                <span
                                    className="absolute text-[9px] text-slate-400 font-medium pointer-events-none whitespace-nowrap"
                                    style={{
                                        ...(position === 'left'
                                            ? { left: '-12px', top: offsetVal, transform: 'translate(-100%, -50%)' }
                                            : position === 'right'
                                                ? { right: '-12px', top: offsetVal, transform: 'translate(100%, -50%)' }
                                                : {}),
                                    }}
                                >
                                    {handle.label}
                                </span>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
};
