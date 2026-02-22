// draggableNode.js — Styled draggable node pills for the toolbar

export const DraggableNode = ({ type, label, icon = '⚡', color = 'from-slate-500 to-slate-600' }) => {
  const onDragStart = (event, nodeType) => {
    const appData = { nodeType };
    event.target.style.cursor = 'grabbing';
    event.dataTransfer.setData('application/reactflow', JSON.stringify(appData));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      className={`${type} cursor-grab active:cursor-grabbing min-w-[140px] px-4 py-3
                   backdrop-blur-md bg-slate-900/50 border border-slate-700/50 rounded-xl shadow-lg
                   flex items-center gap-3 transition-all hover:-translate-y-1 hover:border-slate-500/50 hover:shadow-indigo-500/20`}
      onDragStart={(event) => onDragStart(event, type)}
      onDragEnd={(event) => (event.target.style.cursor = 'grab')}
      draggable
    >
      <div className="flex items-center gap-2">
        <span className="text-sm group-hover:scale-110 transition-transform duration-200">
          {icon}
        </span>
        <span className="text-xs font-medium text-slate-300 group-hover:text-slate-100 transition-colors tracking-wide">
          {label}
        </span>
      </div>
    </div>
  );
};